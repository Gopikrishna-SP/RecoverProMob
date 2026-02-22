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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { visitLogService } from '../context/Api';
import { useAuth } from '../context/AuthContext';
import VisitDetailModal from './VisitDetailModal';

// Try to load XLSX library for Excel export
let XLSX = null;
try {
  XLSX = require('xlsx');
} catch (e) {
  console.warn('XLSX library not available - Excel export disabled');
}

// Try to load file system for native
let FileSystem = null;
let Sharing = null;
try {
  FileSystem = require('expo-file-system/legacy');
  Sharing = require('expo-sharing');
} catch (e) {
  console.warn('Expo file system not available');
}

// ============================================================================
// CONSTANTS
// ============================================================================
const ITEMS_PER_PAGE = 10;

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

// ============================================================================
// STYLES
// ============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f9',
  },

  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },

  topControls: {
    gap: 16,
    marginBottom: 16,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#0f172a',
  },

  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  exportButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },

  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },

  statText: {
    fontSize: 13,
    color: '#64748b',
  },

  statValue: {
    fontWeight: '700',
    color: '#111827',
  },

  tableWrapper: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 6,
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },

  headerCell: {
    width: 110,
    paddingVertical: 14,
    paddingHorizontal: 8,
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    minHeight: 56,
    alignItems: 'center',
  },

  tableCell: {
    width: 110,
    paddingHorizontal: 8,
    paddingVertical: 12,
    fontSize: 13,
    color: '#1e293b',
  },

  tableCellCurrency: {
    color: '#059669',
    fontWeight: '600',
  },

  tableCellDate: {
    color: '#4f46e5',
  },

  // Loan number interactive cell styles
  loanNumberCell: {
    width: 110,
    paddingHorizontal: 8,
    paddingVertical: 12,
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
  },

  loanNumberCellActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    borderRadius: 4,
  },

  hoverIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2563eb',
  },

  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  badgePaid: {
    backgroundColor: 'rgba(16,185,129,0.12)',
  },

  badgePaidText: {
    color: '#059669',
  },

  badgeRtp: {
    backgroundColor: 'rgba(245,158,11,0.15)',
  },

  badgeRtpText: {
    color: '#d97706',
  },

  badgeNcSkip: {
    backgroundColor: 'rgba(239,68,68,0.12)',
  },

  badgeNcSkipText: {
    color: '#dc2626',
  },

  actionCell: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f9ff',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 8,
  },

  pageButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },

  pageButtonActive: {
    backgroundColor: '#4f46e5',
  },

  pageButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },

  pageButtonTextActive: {
    color: '#ffffff',
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },

  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '500',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  errorMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#991b1b',
    fontWeight: '500',
  },

  refreshButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
});

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const formatCellValue = (value, columnName) => {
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
      return Math.round(value).toString();
    }
    return String(value);
  }

  return String(value);
};

const getBadgeStyle = (disp) => {
  if (disp === 'PAID') return [styles.badge, styles.badgePaid];
  if (disp === 'RTP') return [styles.badge, styles.badgeRtp];
  if (disp === 'NC_SKIP') return [styles.badge, styles.badgeNcSkip];
  return styles.badge;
};

const getBadgeTextStyle = (disp) => {
  if (disp === 'PAID') return [styles.badgeText, styles.badgePaidText];
  if (disp === 'RTP') return [styles.badgeText, styles.badgeRtpText];
  if (disp === 'NC_SKIP') return [styles.badgeText, styles.badgeNcSkipText];
  return styles.badgeText;
};

/**
 * Convert data to Excel workbook and export
 */
const exportToExcel = async (records, fileName) => {
  try {
    if (!XLSX) {
      throw new Error('XLSX library not available. Install: npm install xlsx');
    }

    if (!Array.isArray(records) || records.length === 0) {
      throw new Error('No data to export');
    }

    // Prepare data for Excel
    const excelData = records.map(record => {
      const row = {};
      ALL_COLUMNS.forEach(col => {
        let value = record?.[col] ?? '';

        // Format dates
        if (DATE_COLUMNS.includes(col)) {
          value = value ? new Date(value).toLocaleString() : '';
        }
        // Format numbers
        else if (NUMERIC_COLUMNS.includes(col)) {
          value = typeof value === 'number' ? Math.round(value) : value;
        }

        row[COLUMN_HEADERS[col] || col] = value;
      });
      return row;
    });

    // Create workbook and sheet
    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Visit Logs');

    // Set column widths
    const colWidths = ALL_COLUMNS.map(() => 15);
    ws['!cols'] = colWidths;

    // Write to file
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' });

    // Convert binary string to base64
    let binaryString = '';
    for (let i = 0; i < wbout.length; i++) {
      binaryString += String.fromCharCode(wbout.charCodeAt(i) & 0xff);
    }
    const base64 = btoa(binaryString);

    // For native app - save to file system
    if (FileSystem && Sharing && (Platform.OS === 'ios' || Platform.OS === 'android')) {
      try {
        // Get the document directory
        const docDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
        
        if (!docDir) {
          throw new Error('No writable directory available');
        }

        const filePath = `${docDir}${fileName}`;
        
        await FileSystem.writeAsStringAsync(filePath, base64, {
          encoding: 'base64',
        });
        
        // Share the file
        await Sharing.shareAsync(filePath, {
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          dialogTitle: 'Export Visit Logs',
        });
        
        return true;
      } catch (fsError) {
        console.error('File system error:', fsError);
        throw fsError;
      }
    }

    // For web - trigger download
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const blob = new Blob([binaryString], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Excel export error:', error);
    throw error;
  }
};

/**
 * Convert to CSV as fallback
 */
const convertToCSV = (records) => {
  if (!Array.isArray(records) || records.length === 0) {
    return '';
  }

  try {
    const headers = ALL_COLUMNS
      .map(col => `"${COLUMN_HEADERS[col] || col}"`)
      .join(',');

    const rows = records.map(record => {
      if (!record || typeof record !== 'object') {
        return '';
      }

      return ALL_COLUMNS
        .map(col => {
          let value = record?.[col] ?? '';

          if (DATE_COLUMNS.includes(col)) {
            value = value ? new Date(value).toLocaleString() : '';
          } else if (NUMERIC_COLUMNS.includes(col)) {
            value = typeof value === 'number' ? Math.round(value) : value;
          }

          const escaped = String(value).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',');
    });

    return [headers, ...rows].join('\n');
  } catch (error) {
    console.error('CSV conversion error:', error);
    throw new Error(`Failed to convert data to CSV: ${error.message}`);
  }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const VisitPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Detail modal state
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedCaseData, setSelectedCaseData] = useState(null);
  const longPressTimersRef = useRef({});
  const [activeLoanNumber, setActiveLoanNumber] = useState(null);

  useEffect(() => {
    fetchDataByRole();
  }, []);

  const fetchDataByRole = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      if (!visitLogService) {
        throw new Error('visitLogService is not available');
      }

      // Determine which API to call based on user role
      const userRole = user?.role || user?.roles?.[0];
      console.log('📋 User role detected:', userRole, 'Full user object:', user);
      
      // For now, use getMyVisits for all roles (getAll endpoint has permission issues)
      const apiMethod = visitLogService.getMyVisits;
      const methodName = 'getMyVisits';

      console.log(`📌 Calling API method: ${methodName}`);

      if (typeof apiMethod !== 'function') {
        throw new Error(`${methodName} is not a function`);
      }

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
        console.warn('Unexpected response format:', response);
        visitLogs = [];
      }

      if (!Array.isArray(visitLogs)) {
        throw new Error('Response data is not an array');
      }

      setData(visitLogs);
      setCurrentPage(1);
    } catch (err) {
      const errorMessage = err?.message || 'Failed to fetch visit logs';
      setError(errorMessage);
      console.error('Fetch error:', err);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredData = useMemo(() => {
    if (!Array.isArray(data)) {
      return [];
    }
    if (!searchTerm) {
      return data;
    }

    try {
      const lowerSearchTerm = searchTerm.toLowerCase();
      return data.filter(item => {
        if (!item || typeof item !== 'object') return false;

        return Object.values(item).some(val => {
          if (val === null || val === undefined) return false;
          return String(val).toLowerCase().includes(lowerSearchTerm);
        });
      });
    } catch (error) {
      console.error('Filter error:', error);
      return data;
    }
  }, [data, searchTerm]);

  const totalPages = Math.max(1, Math.ceil((filteredData?.length || 0) / ITEMS_PER_PAGE));
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedData = useMemo(() => {
    if (!Array.isArray(filteredData)) {
      return [];
    }

    const start = (validCurrentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;

    return filteredData.slice(start, end);
  }, [filteredData, validCurrentPage]);

  const handleExport = useCallback(async () => {
    // Prevent concurrent exports
    if (exporting) {
      return;
    }

    try {
      setExporting(true);

      if (!Array.isArray(filteredData) || filteredData.length === 0) {
        Alert.alert('No Data', 'There are no records to export');
        return;
      }

      const fileName = `visit_logs_${new Date().getTime()}.xlsx`;

      // Try Excel export first
      try {
        await exportToExcel(filteredData, fileName);
        Alert.alert(
          'Success',
          `${filteredData.length} records exported to Excel successfully`,
          [{ text: 'OK' }]
        );
        return;
      } catch (excelError) {
        console.warn('Excel export failed, trying CSV:', excelError);
      }

      // Fallback to CSV + Share
      const csvContent = convertToCSV(filteredData);

      if (!csvContent || csvContent.trim().length === 0) {
        throw new Error('Failed to generate export content');
      }

      const csvFileName = `visit_logs_${new Date().getTime()}.csv`;

      try {
        await Share.share({
          message: csvContent,
          title: csvFileName,
          dialogTitle: 'Export Visit Logs',
        });
        
        Alert.alert(
          'Success',
          `${filteredData.length} records exported (CSV format)`,
          [{ text: 'OK' }]
        );
      } catch (shareError) {
        if (shareError.code !== 'ERR_CANCELLED') {
          throw shareError;
        }
      }
    } catch (err) {
      const errorMessage = err?.message || 'Unknown error during export';
      console.error('Export error:', err);
      Alert.alert('Export Failed', errorMessage, [{ text: 'OK' }]);
    } finally {
      setExporting(false);
    }
  }, [filteredData, exporting]);

  // ============================================================================
  // LOAN NUMBER LONG PRESS HANDLERS
  // ============================================================================

  const handleLoanNumberPressIn = (caseItem) => {
    const loanNumber = caseItem.loanNumber;
    setActiveLoanNumber(loanNumber);

    // Clear any existing timer for this loan number
    if (longPressTimersRef.current[loanNumber]) {
      clearTimeout(longPressTimersRef.current[loanNumber]);
    }

    // Set 2-second timer
    longPressTimersRef.current[loanNumber] = setTimeout(() => {
      console.log('🔍 Long press detected on loan number:', loanNumber);
      setSelectedCaseData(caseItem);
      setDetailModalVisible(true);
      setActiveLoanNumber(null);
    }, 300);
  };

  const handleLoanNumberPressOut = (loanNumber) => {
    // Cancel the timer if user releases before 2 seconds
    if (longPressTimersRef.current[loanNumber]) {
      clearTimeout(longPressTimersRef.current[loanNumber]);
      delete longPressTimersRef.current[loanNumber];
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
        <Text style={[styles.headerCell, { width: 60 }]}>Actions</Text>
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
          let cellStyle = styles.tableCell;

          // Special handling for loan number - make it interactive
          if (col === 'loanNumber') {
            return (
              <TouchableOpacity
                key={`cell-${idx}`}
                style={[
                  styles.loanNumberCell,
                  activeLoanNumber === item.loanNumber && styles.loanNumberCellActive,
                ]}
                onPressIn={() => handleLoanNumberPressIn(item)}
                onPressOut={() => handleLoanNumberPressOut(item.loanNumber)}
                activeOpacity={0.7}
              >
                <Text numberOfLines={2}>{cellValue}</Text>
                {activeLoanNumber === item.loanNumber && (
                  <View style={styles.hoverIndicator} />
                )}
              </TouchableOpacity>
            );
          }

          if (col === 'disp') {
            return (
              <View
                key={`cell-${idx}`}
                style={{ width: 95, paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'center' }}
              >
                <View style={getBadgeStyle(item?.[col])}>
                  <Text style={getBadgeTextStyle(item?.[col])} numberOfLines={1}>
                    {item?.[col] || '-'}
                  </Text>
                </View>
              </View>
            );
          }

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
        <View style={[styles.actionCell, { width: 60 }]}>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="eye" size={12} color="#2563eb" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [activeLoanNumber]);

  return (
    <SafeAreaView style={styles.container}>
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
            <TouchableOpacity
              style={styles.exportButton}
              onPress={handleExport}
              disabled={loading || exporting}
            >
              <Icon name="download" size={14} color="#64748b" />
              <Text style={styles.exportButtonText}>Export</Text>
            </TouchableOpacity>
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

      {/* Loan Number Detail Modal */}
      <VisitDetailModal
        visible={detailModalVisible}
        data={selectedCaseData}
        onClose={() => {
          setDetailModalVisible(false);
          setSelectedCaseData(null);
        }}
      />

      <TouchableOpacity
        onPress={fetchDataByRole}
        style={styles.refreshButton}
        disabled={loading}
      >
        <Icon name="refresh" size={18} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default VisitPage;