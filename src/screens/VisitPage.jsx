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
    fontSize: normalize(13),
    color: '#1e293b',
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
    backgroundColor: '#FFFFFF',
  },

  loanNumberCellActive: {
    backgroundColor: '#eff6ff',
  },

  loanNumberText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#2563eb',
  },

  hoverIndicator: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: '#2563eb',
  },

  actionCell: {
    width: ACTION_WIDTH,
    paddingHorizontal: spacing(1),
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    columnGap: spacing(1),
  },

  actionButton: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(1.5),
    borderTopWidth: normalize(0.5),
    borderTopColor: 'rgba(15,23,42,0.08)',
    columnGap: spacing(1),
  },

  pageButton: {
    paddingHorizontal: spacing(1.75),
    paddingVertical: spacing(1),
    borderRadius: normalize(8),
    backgroundColor: '#FFFFFF',
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.1)',
  },

  pageButtonActive: {
    backgroundColor: '#dbeafe',
    borderColor: '#2563eb',
  },

  pageButtonText: {
    fontSize: normalize(12),
    fontWeight: '500',
    color: '#475569',
  },

  pageButtonTextActive: {
    color: '#2563eb',
    fontWeight: '600',
  },

  errorMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderRadius: normalize(12),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(2),
    marginBottom: spacing(2),
    columnGap: spacing(1),
  },

  errorText: {
    flex: 1,
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#7f1d1d',
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  emptyText: {
    fontSize: normalize(16),
    fontWeight: '500',
    color: '#94a3b8',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const VisitPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedCaseData, setSelectedCaseData] = useState(null);
  const [activeLoanNumber, setActiveLoanNumber] = useState(null);
  const longPressTimersRef = useRef({});

  const itemsPerPage = useMemo(() => calculateItemsPerPage(), []);

  const validCurrentPage = Math.max(1, Math.min(currentPage, Math.ceil(filteredData?.length / itemsPerPage) || 1));
  const totalPages = Math.ceil(filteredData?.length / itemsPerPage) || 1;

  const paginatedData = useMemo(() => {
    const startIndex = (validCurrentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredData?.slice(startIndex, endIndex) || [];
  }, [validCurrentPage, itemsPerPage, filteredData]);

  // ✅ FIXED: Proper role-based API calls
  // FO users → getMyVisits() | All other roles → getAllVisitLogs()
  const fetchDataByRole = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Fetching visits for user:', user?.email);
      console.log('👤 User roles:', user?.roles);
      
      if (!visitLogService) {
        throw new Error('visitLogService is not available');
      }

      let visitLogs = [];

      // ✅ FO: ROLE_FO - fetch ONLY their own visits
      if (isFO(user?.roles)) {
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
        console.log('📍 Non-FO user detected - calling getAllVisitLogs()');
        const response = await visitLogService.getAllVisitLogs({ page: 0, size: 1000 });
        
        if (Array.isArray(response)) {
          visitLogs = response;
        } else if (response?.data && Array.isArray(response.data)) {
          visitLogs = response.data;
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
  }, [user]);

  // Fetch data when component mounts or user changes
  useEffect(() => {
    if (user && visitLogService) {
      fetchDataByRole();
    } else {
      console.warn('⚠️ user or visitLogService not available');
    }
  }, [user, fetchDataByRole]);

  // Filter data when search term or data changes
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredData(data);
    } else {
      const lowercaseSearch = searchTerm.toLowerCase();
      const filtered = data?.filter((item) => {
        return (
          item?.loanNumber?.toLowerCase().includes(lowercaseSearch) ||
          item?.customerName?.toLowerCase().includes(lowercaseSearch) ||
          item?.segment?.toLowerCase().includes(lowercaseSearch) ||
          item?.branch?.toLowerCase().includes(lowercaseSearch)
        );
      });
      setFilteredData(filtered || []);
    }
    setCurrentPage(1);
  }, [searchTerm, data]);

  const formatCellValue = useCallback((value, columnName) => {
    if (value === null || value === undefined) return '-';

    if (DATE_COLUMNS.includes(columnName)) {
      if (!value) return '-';
      try {
        return new Date(value).toLocaleString();
      } catch (e) {
        console.error(`Date formatting error for ${columnName}:`, e);
        return String(value);
      }
    }

    if (NUMERIC_COLUMNS.includes(columnName)) {
      if (typeof value === 'number') {
        if (columnName === 'amount') {
          return `₹${value.toFixed(2)}`;
        }
        return Math.round(value).toString();
      }
      return String(value);
    }

    return String(value);
  }, []);

  const getBadgeStyle = useCallback((disp) => {
    const badgeStyles = {
      PAID: { backgroundColor: '#ecfdf5', borderRadius: normalize(8), paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.75) },
      RTP: { backgroundColor: '#fef3c7', borderRadius: normalize(8), paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.75) },
      NC_SKIP: { backgroundColor: '#fee2e2', borderRadius: normalize(8), paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.75) },
    };
    return badgeStyles[disp] || { backgroundColor: '#eff6ff', borderRadius: normalize(8), paddingHorizontal: spacing(1.5), paddingVertical: spacing(0.75) };
  }, []);

  const getBadgeTextStyle = useCallback((disp) => {
    const textStyles = {
      PAID: { color: '#059669', fontSize: normalize(11), fontWeight: '600' },
      RTP: { color: '#d97706', fontSize: normalize(11), fontWeight: '600' },
      NC_SKIP: { color: '#dc2626', fontSize: normalize(11), fontWeight: '600' },
    };
    return textStyles[disp] || { color: '#0284c7', fontSize: normalize(11), fontWeight: '600' };
  }, []);

  const handleExport = useCallback(async () => {
    if (!XLSX || !FileSystem || !Sharing) {
      Alert.alert('Export', 'Export functionality is not available on this device');
      return;
    }

    setExporting(true);
    try {
      const ws = XLSX.utils.json_to_sheet(filteredData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'VisitLogs');

      const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
      const uri = `${FileSystem.documentDirectory}VisitLogs_${Date.now()}.xlsx`;

      await FileSystem.writeAsStringAsync(uri, wbout, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(uri, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Share Visit Logs',
      });
    } catch (err) {
      console.error('Export error:', err);
      Alert.alert('Export Failed', err.message || 'Failed to export data');
    } finally {
      setExporting(false);
    }
  }, [filteredData]);

  const handleLoanNumberPressIn = (item, rowIndex) => {
    longPressTimersRef.current[rowIndex] = setTimeout(() => {
      setSelectedCaseData(item);
      setDetailModalVisible(true);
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
              Total: <Text style={styles.statValue}>{filteredData?.length || 0}</Text>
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
};

export default VisitPage;