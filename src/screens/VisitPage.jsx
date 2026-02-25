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

// Items per page will be calculated dynamically - see state initialization below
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

// Calculate dynamic items per page based on screen height
const calculateItemsPerPage = () => {
  const TABLE_HEADER_HEIGHT = normalize(52);
  const ROW_HEIGHT = normalize(52);
  const PAGINATION_HEIGHT = normalize(60);
  const CONTROLS_HEIGHT = normalize(200); // Search, stats bar, etc
  const SAFE_AREA_PADDING = spacing(4); // Top and bottom padding

  const availableHeight = SCREEN_HEIGHT - TABLE_HEADER_HEIGHT - PAGINATION_HEIGHT - CONTROLS_HEIGHT - SAFE_AREA_PADDING;
  const itemsPerPage = Math.max(3, Math.floor(availableHeight / ROW_HEIGHT));

  return itemsPerPage;
};

/**
 * 🔧 UTILITY FUNCTION: Check if user has a specific role
 * Handles both 'FO' and 'ROLE_FO' formats
 */
const hasRole = (userRoles, roleToCheck) => {
  if (!userRoles) return false;
  
  const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];
  const normalizedRoleToCheck = roleToCheck.toUpperCase();
  
  return rolesArray.some(role => {
    const normalizedRole = role.toUpperCase().replace('ROLE_', '');
    return normalizedRole === normalizedRoleToCheck;
  });
};

/**
 * 🔧 UTILITY FUNCTION: Check if user is admin
 */
const isAdmin = (userRoles) => {
  return hasRole(userRoles, 'BANK_ADMIN') || hasRole(userRoles, 'VENDOR_ADMIN');
};

/**
 * 🔧 UTILITY FUNCTION: Get user's primary role
 */
const getUserPrimaryRole = (userRoles) => {
  if (!userRoles) return 'UNKNOWN';
  
  const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];
  if (rolesArray.length === 0) return 'UNKNOWN';
  
  const role = rolesArray[0].toUpperCase().replace('ROLE_', '');
  return role;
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

  /* =========================
     TOP CONTROLS
  ========================== */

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

  buttonText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#334155',
  },

  /* =========================
     STATS BAR
  ========================== */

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

  /* =========================
     TABLE WRAPPER
  ========================== */

  tableWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(22),
    overflow: 'hidden',

  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.06)',
    minHeight: ROW_HEIGHT,
    alignItems: 'center',
  },

  headerCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    fontSize: normalize(11),
    fontWeight: '700',
    letterSpacing: 0.3,
    color: '#1e293b',
    textAlign: 'center',
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: ROW_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: normalize(1),
    borderBottomColor: 'rgba(15,23,42,0.04)',
  },

  tableCell: {
    width: COLUMN_WIDTH,
    paddingHorizontal: spacing(1),
    fontSize: normalize(11),
    fontWeight: '500',
    color: '#475569',
    textAlign: 'center',
  },

  tableCellDate: {
    color: '#7c3aed',
  },

  tableCellCurrency: {
    color: '#0891b2',
    fontWeight: '600',
  },

  /* =========================
     LOAN CELL (Interactive)
  ========================== */

  loanNumberCell: {
    width: COLUMN_WIDTH,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },

  loanNumberCellActive: {
    backgroundColor: 'rgba(37,99,235,0.08)',
  },

  loanNumberText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#2563eb',
    textAlign: 'center',
  },

  hoverIndicator: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: normalize(3),
    backgroundColor: '#2563eb',
  },

  /* =========================
     ACTION CELL
  ========================== */

  actionCell: {
    width: ACTION_WIDTH,
    height: ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButton: {
    minHeight: normalize(40),
    minWidth: normalize(40),
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* =========================
     PAGINATION
  ========================== */

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingVertical: spacing(1.75),
    paddingHorizontal: spacing(2),
    borderTopWidth: normalize(1),
    borderTopColor: 'rgba(15,23,42,0.06)',
    columnGap: spacing(1),
    rowGap: spacing(1),
  },

  pageButton: {
    minHeight: normalize(40),
    paddingHorizontal: spacing(1.75),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: normalize(10),
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.08)',
  },

  pageButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },

  pageButtonText: {
    fontSize: normalize(11),
    fontWeight: '500',
    color: '#64748b',
  },

  pageButtonTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  /* =========================
     STATES
  ========================== */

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
    fontSize: normalize(15),
    fontWeight: '500',
    color: '#94a3b8',
  },

  errorMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderLeftWidth: normalize(4),
    borderLeftColor: '#DC2626',
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    borderRadius: normalize(12),
    marginBottom: spacing(2),
  },

  errorText: {
    flex: 1,
    marginLeft: spacing(1),
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#991b1b',
  },

  refreshButton: {
    position: 'absolute',
    bottom: spacing(3),
    right: spacing(3),
    width: normalize(56),
    height: normalize(56),
    borderRadius: normalize(28),
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(10) },
    shadowOpacity: 0.2,
    shadowRadius: normalize(20),
    elevation: 10,
  },

  roleBadge: {
    paddingHorizontal: spacing(1.25),
    paddingVertical: spacing(0.5),
    backgroundColor: 'rgba(37,99,235,0.12)',
    borderRadius: normalize(8),
    alignSelf: 'flex-start',
  },

  roleBadgeText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#1d4ed8',
  },
});

const VisitPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedCaseData, setSelectedCaseData] = useState(null);
  const [activeLoanNumber, setActiveLoanNumber] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(calculateItemsPerPage());

  const longPressTimersRef = useRef({});

  // Listen to dimension changes and update items per page dynamically
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => {
      const newItemsPerPage = calculateItemsPerPage();
      setItemsPerPage(newItemsPerPage);
      setCurrentPage(1); // Reset to first page when items per page changes
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const validCurrentPage = Math.min(currentPage, totalPages || 1);

  useEffect(() => {
    fetchDataByRole();
  }, [user]);

  useEffect(() => {
    filterData();
  }, [searchTerm, data]);

  /**
   * 🎯 FIXED: Proper role-based API endpoint selection
   * - FO users: /my-visits (personal visits only)
   * - BANK_ADMIN, VENDOR_ADMIN: /allocation/get-all (all visits)
   */
  const fetchDataByRole = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      if (!visitLogService) {
        throw new Error('visitLogService is not available');
      }

      // Extract user roles (handle both single role and array of roles)
      const userRoles = user?.roles || user?.role;
      
      console.log('👤 User object:', user);
      console.log('👤 User roles:', userRoles);
      console.log('👤 User role type:', typeof userRoles);

      if (!userRoles) {
        throw new Error('User roles not available');
      }

      // Determine which API method to use based on user role
      let apiMethod;
      let methodName;
      let endpoint;

      // Check for FO role
      if (hasRole(userRoles, 'FO')) {
        apiMethod = visitLogService.getMyVisits;
        methodName = 'getMyVisits';
        endpoint = '/my-visits';
        console.log(`\n✅ 👤 FO User detected - User: ${user?.fullName || user?.username}`);
        console.log(`📍 Endpoint: GET ${endpoint}`);
        console.log(`📝 Fetching personal visits only\n`);
      }
      // Check for admin roles
      else if (isAdmin(userRoles)) {
        apiMethod = visitLogService.getAllVisitLogs;
        methodName = 'getAllVisitLogs';
        endpoint = '/allocation/get-all';
        const primaryRole = getUserPrimaryRole(userRoles);
        console.log(`\n✅ 👨‍💼 Admin User detected - Role: ${primaryRole}, User: ${user?.fullName || user?.username}`);
        console.log(`📍 Endpoint: GET ${endpoint}`);
        console.log(`📝 Fetching all visits\n`);
      }
      // Unknown role - default to getMyVisits for safety
      else {
        const primaryRole = getUserPrimaryRole(userRoles);
        console.warn(`\n⚠️ Unknown role: ${primaryRole} - defaulting to personal visits\n`);
        apiMethod = visitLogService.getMyVisits;
        methodName = 'getMyVisits';
        endpoint = '/my-visits';
      }

      if (typeof apiMethod !== 'function') {
        throw new Error(`${methodName} is not a function in visitLogService`);
      }

      console.log(`🔄 Calling API method: ${methodName}`);
      const response = await apiMethod();

      if (!response) {
        throw new Error('No response from API');
      }

      let visitLogs = [];
      if (Array.isArray(response)) {
        visitLogs = response;
      } else if (response?.data && Array.isArray(response?.data)) {
        visitLogs = response?.data;
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        visitLogs = [];
      }

      if (!Array.isArray(visitLogs)) {
        throw new Error('Response data is not an array');
      }

      setData(visitLogs);
      setCurrentPage(1);
      console.log(`✅ Successfully fetched ${visitLogs.length} visit logs`);
    } catch (err) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Failed to fetch visit logs';
      setError(errorMessage);
      
      console.error('❌ Fetch error:', err);
      console.error('Error details:', {
        message: err?.message,
        status: err?.response?.status,
        statusText: err?.response?.statusText,
        data: err?.response?.data,
      });

      // Show more detailed error for debugging
      if (err?.response?.status === 403) {
        console.error('❌ 403 Forbidden: User does not have permission to access this endpoint');
      } else if (err?.response?.status === 401) {
        console.error('❌ 401 Unauthorized: Please log in again');
      } else if (err?.response?.status === 500) {
        console.error('❌ 500 Server Error: Backend error occurred');
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  const filterData = () => {
    if (!searchTerm.trim()) {
      setFilteredData(data);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = data.filter(item => {
      return Object.values(item).some(value =>
        value?.toString().toLowerCase().includes(term)
      );
    });
    setFilteredData(filtered);
    setCurrentPage(1);
  };

  const formatCellValue = (value, columnKey) => {
    if (!value && value !== 0) return '-';

    if (DATE_COLUMNS.includes(columnKey)) {
      try {
        return new Date(value).toLocaleDateString();
      } catch {
        return value;
      }
    }

    if (NUMERIC_COLUMNS.includes(columnKey)) {
      if (typeof value === 'number') {
        return value.toLocaleString('en-IN', { maximumFractionDigits: 2 });
      }
      return value;
    }

    return String(value).substring(0, 50);
  };

  const getBadgeStyle = (disposition) => {
    const badgeStyles = {
      'CONTD': { backgroundColor: '#fef3c7', borderRadius: 6 },
      'PROMISE': { backgroundColor: '#d1fae5', borderRadius: 6 },
      'PAID': { backgroundColor: '#cffafe', borderRadius: 6 },
      'RESCHEDULED': { backgroundColor: '#f3e8ff', borderRadius: 6 },
      'PAID_PARTIAL': { backgroundColor: '#fed7aa', borderRadius: 6 },
    };
    return badgeStyles[disposition] || { backgroundColor: '#e5e7eb', borderRadius: 6 };
  };

  const getBadgeTextStyle = (disposition) => {
    const textStyles = {
      'CONTD': { color: '#92400e', fontSize: normalize(10), fontWeight: '600' },
      'PROMISE': { color: '#065f46', fontSize: normalize(10), fontWeight: '600' },
      'PAID': { color: '#0c4a6e', fontSize: normalize(10), fontWeight: '600' },
      'RESCHEDULED': { color: '#581c87', fontSize: normalize(10), fontWeight: '600' },
      'PAID_PARTIAL': { color: '#9a3412', fontSize: normalize(10), fontWeight: '600' },
    };
    return textStyles[disposition] || { color: '#374151', fontSize: normalize(10), fontWeight: '600' };
  };

  const handleExport = async () => {
    if (!XLSX || !FileSystem) {
      Alert.alert('Export not available', 'Excel export is not available on this device');
      return;
    }

    setExporting(true);
    try {
      const ws = XLSX.utils.json_to_sheet(filteredData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Visits');
      const wbout = XLSX.write(wb, { type: 'binary', bookType: 'xlsx' });

      const filePath = FileSystem.documentDirectory + `visits_${Date.now()}.xlsx`;
      await FileSystem.writeAsStringAsync(filePath, wbout, { encoding: 'binary' });

      if (Sharing) {
        await Sharing.shareAsync(filePath);
      }
    } catch (err) {
      Alert.alert('Export Failed', err.message);
    } finally {
      setExporting(false);
    }
  };

  const handleLoanNumberPressIn = (item, rowIndex) => {
    setActiveLoanNumber(rowIndex); // Store index instead of loan number

    longPressTimersRef.current[rowIndex] = setTimeout(() => {
      setSelectedCaseData(item);
      setDetailModalVisible(true);
      delete longPressTimersRef.current[rowIndex];
    }, 300);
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

          if (NUMERIC_COLUMNS.includes(col)) {
            cellStyle = [styles.tableCell, styles.tableCellCurrency];
          }

          return (
            <Text key={`cell-${idx}`} style={cellStyle} numberOfLines={2}>
              {cellValue}
            </Text>
          );
        })}
        <View style={styles.actionCell}>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="eye" size={12} color="#2563eb" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [activeLoanNumber]);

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