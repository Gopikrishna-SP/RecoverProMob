import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
  Share,
  PixelRatio,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { visitLogService } from '../context/Api';
import { useAuth } from '../context/AuthContext';
import VisitDetailModal from './VisitDetailModal';

let XLSX = null;
try {
  XLSX = require('xlsx');
} catch (e) {
  console.warn('XLSX library not available - Excel export disabled');
}

let FileSystem = null;
let Sharing = null;
try {
  FileSystem = require('expo-file-system/legacy');
  Sharing = require('expo-sharing');
} catch (e) {
  console.warn('Expo file system not available');
}

const ALL_COLUMNS = [
  'id', 'allocationId', 'loanNumber', 'segment', 'product', 'state', 'branch', 'location',
  'customerName', 'posInCr', 'emi', 'bkt', 'disp', 'contactability', 'residenceStatus',
  'classificationCode', 'officeStatus', 'reasonForDefault', 'projection', 'customerProfile',
  'visitDate', 'amount', 'ptpDate', 'fieldUpdateFeedback', 'visitImagePath', 'latitude',
  'longitude', 'gpsAccuracy', 'gpsCapturedAt', 'gpsAddress',
  'collectionStatus', 'approvedBy', 'approvedAt', 'rejectionReason',
  'userId', 'createdBy', 'createdDate'
];

const COLUMN_HEADERS = {
  id: 'ID',
  allocationId: 'Allocation ID',
  loanNumber: 'Loan #',
  segment: 'Segment',
  product: 'Product',
  state: 'State',
  branch: 'Branch',
  location: 'Location',
  customerName: 'Customer',
  posInCr: 'POS (Cr)',
  emi: 'EMI',
  bkt: 'Bucket',
  visitDate: 'Visit Date',
  disp: 'Disposition',
  contactability: 'Contactability',
  residenceStatus: 'Residence',
  classificationCode: 'Classification',
  officeStatus: 'Office Status',
  reasonForDefault: 'Default Reason',
  projection: 'Projection',
  customerProfile: 'Profile',
  amount: 'Amount',
  ptpDate: 'PTP Date',
  fieldUpdateFeedback: 'Feedback',
  visitImagePath: 'Image Path',
  latitude: 'Latitude',
  longitude: 'Longitude',
  gpsAccuracy: 'GPS Accuracy',
  gpsCapturedAt: 'GPS Captured',
  gpsAddress: 'GPS Address',
  collectionStatus: 'Collection',
  approvedBy: 'Approved By',
  approvedAt: 'Approved At',
  rejectionReason: 'Rejection',
  userId: 'User ID',
  createdBy: 'Created By',
  createdDate: 'Created Date'
};

const DATE_COLUMNS = ['visitDate', 'ptpDate', 'gpsCapturedAt', 'approvedAt', 'depositedAt', 'submittedAt', 'createdDate'];
const NUMERIC_COLUMNS = ['id', 'allocationId', 'userId', 'latitude', 'longitude', 'gpsAccuracy', 'posInCr', 'emi', 'amount'];

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BASE_WIDTH = 375;

const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(scale(size)));
const spacing = (multiplier) => normalize(8 * multiplier);

const COLUMN_WIDTH = normalize(120);
const ACTION_WIDTH = normalize(60);
const ROW_HEIGHT = normalize(52);

const calculateItemsPerPage = () => {
  const TABLE_HEADER_HEIGHT = normalize(52);
  const ROW_HEIGHT = normalize(52);
  const PAGINATION_HEIGHT = normalize(60);
  const CONTROLS_HEIGHT = normalize(200);
  const SAFE_AREA_PADDING = spacing(4);

  const availableHeight = SCREEN_HEIGHT - TABLE_HEADER_HEIGHT - PAGINATION_HEIGHT - CONTROLS_HEIGHT - SAFE_AREA_PADDING;
  const itemsPerPage = Math.max(3, Math.floor(availableHeight / ROW_HEIGHT));

  return itemsPerPage;
};

const hasRole = (userRoles, roleToCheck) => {
  if (!userRoles) return false;
  const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];
  const normalizedRoleToCheck = roleToCheck.toUpperCase();
  return rolesArray.some(role => {
    const normalizedRole = role.toUpperCase().replace('ROLE_', '');
    return normalizedRole === normalizedRoleToCheck;
  });
};

const isAdmin = (userRoles) => {
  return hasRole(userRoles, 'BANK_ADMIN') || hasRole(userRoles, 'VENDOR_ADMIN');
};

const isFO = (userRoles) => {
  return hasRole(userRoles, 'FO');
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: spacing(2),
    paddingTop: spacing(2),
    paddingBottom: spacing(2.5),
  },

  topControls: {
    marginBottom: spacing(2.5),
    rowGap: spacing(2),
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing(1.5),
  },

  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.08)',
    borderRadius: normalize(24),
    paddingHorizontal: spacing(1.75),
    minHeight: normalize(48),
  },

  searchInput: {
    flex: 1,
    marginLeft: spacing(1),
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#0f172a',
  },

  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing(1),
  },

  button: {
    minHeight: normalize(48),
    minWidth: normalize(48),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    borderRadius: normalize(18),
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(2),
  },

  statText: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#64748b',
  },

  statValue: {
    fontWeight: '700',
    color: '#0f172a',
  },

  tableWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(16),
    overflow: 'hidden',
    borderWidth: normalize(0.5),
    borderColor: 'rgba(15,23,42,0.08)',
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.08)',
  },

  headerCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(1.5),
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#475569',
  },

  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: normalize(0.5),
    borderBottomColor: 'rgba(15,23,42,0.04)',
    backgroundColor: '#FFFFFF',
  },

  tableCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(1),
    height: ROW_HEIGHT,
    justifyContent: 'center',
  },

  tableCellDate: {
    fontSize: normalize(11),
  },

  loanNumberCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    paddingVertical: spacing(1),
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  loanNumberCellActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
  },

  loanNumberText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#2563eb',
  },

  hoverIndicator: {
    width: '100%',
    height: normalize(2),
    backgroundColor: '#2563eb',
    marginTop: spacing(0.5),
  },

  viewImageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(0.75),
    backgroundColor: '#059669',
    borderRadius: normalize(6),
    justifyContent: 'center',
  },

  viewImageButtonText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#ffffff',
  },

  actionCell: {
    width: ACTION_WIDTH,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButton: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(6),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
  },

  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing(1),
    paddingVertical: spacing(2),
    borderTopWidth: normalize(0.5),
    borderTopColor: 'rgba(15,23,42,0.08)',
  },

  pageButton: {
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(0.75),
    borderRadius: normalize(8),
    backgroundColor: '#f1f5f9',
  },

  pageButtonActive: {
    backgroundColor: '#e0e7ff',
  },

  pageButtonText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#64748b',
  },

  pageButtonTextActive: {
    color: '#2563eb',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#9ca3af',
  },

  errorMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: normalize(8),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    marginBottom: spacing(2),
    columnGap: spacing(1),
  },

  errorText: {
    fontSize: normalize(12),
    fontWeight: '500',
    color: '#dc2626',
    flex: 1,
  },

  roleIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    borderRadius: normalize(8),
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(1),
    marginBottom: spacing(1.5),
    columnGap: spacing(1),
  },

  roleText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#2563eb',
  },
});

export default function VisitPage() {
  const { apiClient, user } = useAuth();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedCaseData, setSelectedCaseData] = useState(null);
  const longPressTimersRef = useRef({});
  const [activeLoanNumber, setActiveLoanNumber] = useState(null);

  const itemsPerPage = useMemo(() => calculateItemsPerPage(), []);

  const userRoles = user?.roles || [];
  const userIsFO = isFO(userRoles);

  const displayedFilteredData = useMemo(() => {
    if (!filteredData || !Array.isArray(filteredData)) return [];
    
    return filteredData.filter(item =>
      (item?.loanNumber?.toString().toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item?.customerName?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item?.segment?.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item?.product?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [filteredData, searchTerm]);

  const totalPages = Math.ceil(displayedFilteredData.length / itemsPerPage) || 1;
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedData = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    return displayedFilteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [displayedFilteredData, validCurrentPage, itemsPerPage]);

  // ✅ FIXED: Proper role-based API calls
  // FO users → getMyVisits() | All other roles → use apiClient.get('/visit-logs?page=0&size=100')
  const fetchDataByRole = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching visits for user:', user?.email);
      console.log('👤 User roles:', user?.roles);
      
      if (!apiClient) {
        throw new Error('apiClient is not available');
      }

      let visitLogs = [];

      // ✅ FO: ROLE_FO - fetch ONLY their own visits
      if (userIsFO) {
        console.log('👤 FO user detected (ROLE_FO) - calling getMyVisits()');
        const response = await visitLogService.getMyVisits();
        
        if (Array.isArray(response)) {
          visitLogs = response;
        } else if (response?.data && Array.isArray(response.data)) {
          visitLogs = response.data;
        }
      }
      // ✅ ALL OTHER ROLES: BANK_ADMIN, VENDOR_ADMIN, etc. - fetch ALL visits
      else {
        console.log('📍 Non-FO user detected - calling GET /visit-logs?page=0&size=100');
        // ✅ FIX: Use apiClient directly to call correct endpoint
        const response = await apiClient.get('/visit-logs?page=0&size=100');
        
        if (Array.isArray(response.data)) {
          visitLogs = response.data;
        } else if (response.data?.content && Array.isArray(response.data.content)) {
          visitLogs = response.data.content;
        }
      }

      if (!Array.isArray(visitLogs)) {
        console.warn('⚠️ Response is not an array:', visitLogs);
        throw new Error('Invalid response format from API');
      }

      setData(visitLogs);
      setFilteredData(visitLogs);
      setCurrentPage(1);
      
      console.log(`✅ Successfully loaded ${visitLogs.length} visits`);

    } catch (err) {
      console.error('❌ Detailed error:', {
        message: err?.message,
        status: err?.response?.status,
        statusText: err?.response?.statusText,
        data: err?.response?.data,
      });

      const errorMsg = err?.response?.data?.message 
        || err?.message 
        || 'Failed to fetch visit logs';
      
      setError(errorMsg);
      setData([]);
      setFilteredData([]);

    } finally {
      setLoading(false);
    }
  }, [user, apiClient, userIsFO]);

  // Fetch data when component mounts or user changes
  useEffect(() => {
    if (user && apiClient) {
      fetchDataByRole();
    } else {
      console.log('⚠️ User or apiClient not ready');
    }
  }, [user, fetchDataByRole, apiClient]);

  const handleExport = async () => {
    if (!XLSX || !FileSystem || !Sharing) {
      Alert.alert('Export', 'Export functionality is not available on this platform');
      return;
    }

    setExporting(true);
    try {
      const exportData = displayedFilteredData.map(item => ({
        'Loan #': item.loanNumber,
        'Customer': item.customerName,
        'Segment': item.segment,
        'Product': item.product,
        'Disposition': item.disp,
        'Visit Date': formatDate(item.visitDate),
        'Amount': item.amount,
        'EMI': item.emi,
        'Created By': item.createdBy,
        'Created Date': formatDate(item.createdDate),
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Visits');
      
      const fileName = `visit-logs-${new Date().toISOString().split('T')[0]}.xlsx`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      const wbout = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' });
      await FileSystem.writeAsStringAsync(fileUri, wbout, { encoding: FileSystem.EncodingType.Base64 });
      
      await Sharing.shareAsync(fileUri);
    } catch (err) {
      console.error('❌ Export error:', err);
      Alert.alert('Export Failed', 'Could not export data');
    } finally {
      setExporting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return String(dateString);
    }
  };

  const formatCellValue = useCallback((value, columnName) => {
    if (value === null || value === undefined) return '-';

    if (DATE_COLUMNS.includes(columnName)) {
      return formatDate(value);
    }

    if (NUMERIC_COLUMNS.includes(columnName)) {
      if (typeof value === 'number') return Math.round(value).toString();
      return String(value);
    }

    return String(value);
  }, []);

  const getBadgeStyle = (disp) => {
    const badgeStyles = {
      PAID: { backgroundColor: '#ecfdf5', borderWidth: normalize(1), borderColor: '#059669' },
      RTP: { backgroundColor: '#fef3c7', borderWidth: normalize(1), borderColor: '#d97706' },
      NC_SKIP: { backgroundColor: '#fee2e2', borderWidth: normalize(1), borderColor: '#dc2626' },
    };
    return [
      {
        paddingVertical: spacing(0.5),
        paddingHorizontal: spacing(1),
        borderRadius: normalize(6),
        justifyContent: 'center',
        alignItems: 'center',
      },
      badgeStyles[disp] || { backgroundColor: '#eff6ff', borderWidth: normalize(1), borderColor: '#2563eb' }
    ];
  };

  const getBadgeTextStyle = (disp) => {
    const textColors = {
      PAID: { color: '#059669' },
      RTP: { color: '#d97706' },
      NC_SKIP: { color: '#dc2626' },
    };
    return [
      {
        fontSize: normalize(11),
        fontWeight: '700',
        textTransform: 'uppercase',
      },
      textColors[disp] || { color: '#0284c7' }
    ];
  };

  const handleLoanNumberPressIn = (item, rowIndex) => {
    longPressTimersRef.current[rowIndex] = setTimeout(() => {
      Share.share({
        message: `Loan: ${item.loanNumber}\nCustomer: ${item.customerName}\nAmount: ${item.amount}`,
        title: 'Visit Details',
      });
    }, 500);
  };

  const handleLoanNumberPressOut = (rowIndex) => {
    if (longPressTimersRef.current[rowIndex]) {
      clearTimeout(longPressTimersRef.current[rowIndex]);
      delete longPressTimersRef.current[rowIndex];
    }
    setActiveLoanNumber(null);
  };

  const renderTableHeader = useCallback(() => {
    return (
      <View style={styles.tableHeader}>
        {ALL_COLUMNS.map((col, idx) => (
          <Text key={`header-${idx}`} style={styles.headerCell} numberOfLines={1}>
            {COLUMN_HEADERS[col] || col}
          </Text>
        ))}
        <Text style={[styles.headerCell, { width: ACTION_WIDTH }]}>Actions</Text>
      </View>
    );
  }, []);

  const renderTableRow = useCallback(({ item, index }) => {
    if (!item || typeof item !== 'object') {
      return null;
    }

    return (
      <View key={`row-${index}`} style={styles.tableRow}>
        {ALL_COLUMNS.map((col, idx) => {
          const cellValue = formatCellValue(item?.[col], col);

          if (col === 'loanNumber') {
            return (
              <TouchableOpacity
                key={`cell-${idx}`}
                style={[
                  styles.loanNumberCell,
                  activeLoanNumber === index && styles.loanNumberCellActive,
                ]}
                onPress={() => {
                  setSelectedCaseData(item);
                  setDetailModalVisible(true);
                }}
                onPressIn={() => handleLoanNumberPressIn(item, index)}
                onPressOut={() => handleLoanNumberPressOut(index)}
                activeOpacity={0.7}
              >
                <Text style={styles.loanNumberText} numberOfLines={2}>{cellValue}</Text>
                {activeLoanNumber === index && (
                  <View style={styles.hoverIndicator} />
                )}
              </TouchableOpacity>
            );
          }

          if (col === 'visitImagePath') {
            return (
              <View
                key={`cell-${idx}`}
                style={{
                  width: COLUMN_WIDTH,
                  paddingHorizontal: spacing(1),
                  paddingVertical: spacing(1),
                  height: ROW_HEIGHT,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                {item?.[col] ? (
                  <TouchableOpacity
                    style={styles.viewImageButton}
                    onPress={() => {
                      setSelectedCaseData(item);
                      setDetailModalVisible(true);
                    }}
                  >
                    <Icon name="image-check" size={normalize(14)} color="#ffffff" />
                    <Text style={styles.viewImageButtonText}>View</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.tableCell}>-</Text>
                )}
              </View>
            );
          }

          if (col === 'disp') {
            return (
              <View
                key={`cell-${idx}`}
                style={{
                  width: COLUMN_WIDTH,
                  paddingHorizontal: spacing(1),
                  paddingVertical: spacing(1),
                  height: ROW_HEIGHT,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View style={getBadgeStyle(item?.[col])}>
                  <Text style={getBadgeTextStyle(item?.[col])} numberOfLines={1}>
                    {item?.[col] || '-'}
                  </Text>
                </View>
              </View>
            );
          }

          let cellStyle = styles.tableCell;
          if (DATE_COLUMNS.includes(col)) {
            cellStyle = [styles.tableCell, styles.tableCellDate];
          }

          return (
            <Text key={`cell-${idx}`} style={cellStyle} numberOfLines={2}>
              {cellValue}
            </Text>
          );
        })}
        <View style={styles.actionCell}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => {
              setSelectedCaseData(item);
              setDetailModalVisible(true);
            }}
          >
            <Icon name="eye" size={12} color="#2563eb" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [activeLoanNumber, formatCellValue, getBadgeStyle, getBadgeTextStyle]);

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        {/* Role Indicator */}
        <View style={styles.roleIndicator}>
          <Icon 
            name={userIsFO ? 'briefcase' : 'shield-account'} 
            size={14} 
            color="#2563eb" 
          />
          <Text style={styles.roleText}>
            {userIsFO 
              ? 'Field Officer - Viewing your visits' 
              : 'Admin - Viewing all visits'}
          </Text>
        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorMessage}>
            <Icon name="alert-circle" size={16} color="#dc2626" />
            <Text style={styles.errorText}>{error || 'Unknown error'}</Text>
          </View>
        ) : null}

        <View style={styles.topControls}>
          <View style={styles.controls}>
            <View style={styles.searchBox}>
              <Icon name="magnify" size={16} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search visits..."
                placeholderTextColor="#cbd5e1"
                value={searchTerm}
                onChangeText={(text) => {
                  setSearchTerm(text);
                  setCurrentPage(1);
                }}
              />
            </View>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={styles.button}
                onPress={handleExport}
                disabled={loading || exporting}
              >
                <Icon name="download" size={20} color="#64748b" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.button}
                onPress={fetchDataByRole}
                disabled={loading}
              >
                <Icon name="refresh" size={20} color="#64748b" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsBar}>
            <Text style={styles.statText}>
              Total: <Text style={styles.statValue}>{displayedFilteredData?.length || 0}</Text>
            </Text>
            <Text style={styles.statText}>
              Page: <Text style={styles.statValue}>{validCurrentPage}</Text> of{' '}
              <Text style={styles.statValue}>{totalPages}</Text>
            </Text>
            <Text style={styles.statText}>
              Loaded: <Text style={styles.statValue}>{data?.length || 0}</Text>
            </Text>
          </View>
        </View>

        <View style={styles.tableWrapper}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
            </View>
          ) : paginatedData && paginatedData.length > 0 ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'column' }}>
                  {renderTableHeader()}
                  <FlatList
                    data={paginatedData}
                    keyExtractor={(item, idx) => {
                      if (item?.id) return String(item.id);
                      return `row-${idx}`;
                    }}
                    renderItem={renderTableRow}
                    scrollEnabled={false}
                  />
                </View>
              </ScrollView>

              {totalPages > 1 && (
                <View style={styles.pagination}>
                  <TouchableOpacity
                    style={[styles.pageButton, validCurrentPage === 1 && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(1)}
                    disabled={validCurrentPage === 1}
                  >
                    <Text style={[styles.pageButtonText, validCurrentPage === 1 && styles.pageButtonTextActive]}>
                      First
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.pageButton, validCurrentPage === 1 && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(Math.max(1, validCurrentPage - 1))}
                    disabled={validCurrentPage === 1}
                  >
                    <Text style={[styles.pageButtonText, validCurrentPage === 1 && styles.pageButtonTextActive]}>
                      Prev
                    </Text>
                  </TouchableOpacity>

                  <Text style={styles.pageButtonText}>
                    {validCurrentPage} / {totalPages}
                  </Text>

                  <TouchableOpacity
                    style={[styles.pageButton, validCurrentPage === totalPages && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(Math.min(totalPages, validCurrentPage + 1))}
                    disabled={validCurrentPage === totalPages}
                  >
                    <Text style={[styles.pageButtonText, validCurrentPage === totalPages && styles.pageButtonTextActive]}>
                      Next
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.pageButton, validCurrentPage === totalPages && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(totalPages)}
                    disabled={validCurrentPage === totalPages}
                  >
                    <Text style={[styles.pageButtonText, validCurrentPage === totalPages && styles.pageButtonTextActive]}>
                      Last
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No visits found</Text>
            </View>
          )}
        </View>
      </View>

      <VisitDetailModal
        visible={detailModalVisible}
        data={selectedCaseData}
        onClose={() => {
          setDetailModalVisible(false);
          setSelectedCaseData(null);
        }}
      />
    </View>
  );
}