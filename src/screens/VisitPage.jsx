import React, { useEffect, useMemo, useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { visitLogService } from '../context/Api';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  safeArea: { flex: 1 },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingHorizontal: 0,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: { borderBottomColor: '#2563eb' },
  tabButtonText: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  tabButtonTextActive: { color: '#2563eb' },
  contentContainer: { flex: 1, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'column' },
  topControls: { paddingHorizontal: 0, gap: 12 },
  controls: { paddingHorizontal: 0, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center' },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 10 },
  searchInput: { flex: 1, paddingVertical: 10, paddingLeft: 8, color: '#334155', fontSize: 13 },
  exportButton: { paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 6 },
  exportButtonText: { fontSize: 11, fontWeight: '600', color: '#64748b' },
  statsBar: { paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  statText: { fontSize: 12, color: '#64748b' },
  statValue: { fontWeight: '600', color: '#0f172a' },
  tableWrapper: { flex: 0, backgroundColor: '#ffffff', marginHorizontal: 16, marginVertical: 12, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: '#e5e7eb', height: 370 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f8fafc', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#cbd5e1' },
  headerCell: { width: 95, fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0, paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'center' },
  tableRow: { flexDirection: 'row', paddingVertical: 0, paddingHorizontal: 0, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', height: 52 },
  tableCell: { width: 95, fontSize: 11, color: '#334155', paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'flex-start' },
  tableCellCurrency: { color: '#059669', fontWeight: '500' },
  tableCellDate: { color: '#2563eb' },
  badge: { paddingVertical: 2, paddingHorizontal: 6, borderRadius: 4, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 9, fontWeight: '600' },
  badgePaid: { backgroundColor: 'rgba(16, 185, 129, 0.2)' },
  badgePaidText: { color: '#059669' },
  badgeRtp: { backgroundColor: 'rgba(251, 146, 60, 0.2)' },
  badgeRtpText: { color: '#d97706' },
  badgeNcSkip: { backgroundColor: 'rgba(239, 68, 68, 0.2)' },
  badgeNcSkipText: { color: '#dc2626' },
  actionCell: { flexDirection: 'row', gap: 4, justifyContent: 'center', width: 60, paddingHorizontal: 3, height: 52, alignItems: 'center' },
  actionButton: { padding: 4, borderRadius: 4 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 14, fontWeight: '600', color: '#64748b', marginBottom: 4 },
  emptyDesc: { fontSize: 12, color: '#94a3b8', textAlign: 'center' },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 10, gap: 4, borderTopWidth: 1, borderTopColor: '#e5e7eb', flexWrap: 'wrap' },
  pageButton: { paddingVertical: 6, paddingHorizontal: 8, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 4, minWidth: 32, alignItems: 'center', justifyContent: 'center' },
  pageButtonActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
  pageButtonText: { fontSize: 10, color: '#64748b' },
  pageButtonTextActive: { color: '#ffffff', fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorMessage: { backgroundColor: 'rgba(220, 38, 38, 0.1)', borderColor: '#dc2626', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  errorText: { color: '#dc2626', fontSize: 12, flex: 1 },
  refreshButton: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2563eb', borderRadius: 50, width: 56, height: 56, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
});

// Helper function to decode JWT and extract roles
const decodeJWT = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

const VisitPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [userRole, setUserRole] = useState(null);
  const itemsPerPage = 10;

  // Function to fetch data
  const fetchDataByRole = async () => {
    try {
      setLoading(true);
      
      // Get token from AsyncStorage
      const token = await AsyncStorage.getItem('authToken');
      
      if (!token) {
        setError('No authentication token found');
        setLoading(false);
        return;
      }

      // Decode JWT to get roles
      const decodedToken = decodeJWT(token);
      console.log('Decoded Token:', decodedToken);

      let role = null;
      
      // Try to get role from decoded token
      if (decodedToken && decodedToken.roles) {
        // If roles is an array, get the first role
        if (Array.isArray(decodedToken.roles)) {
          role = decodedToken.roles[0];
        } else {
          role = decodedToken.roles;
        }
      }

      // Fallback: Try to get from AsyncStorage
      if (!role) {
        const storedRole = await AsyncStorage.getItem('userRole');
        role = storedRole;
      }

      console.log('Extracted Role:', role);
      setUserRole(role);
      
      // Determine which endpoint to fetch based on role
      const isFieldOfficer = role === 'ROLE_FO' || role === 'FO' || role === 'FIELD_OFFICER';
      
      console.log('Is Field Officer:', isFieldOfficer);

      let response;
      if (isFieldOfficer) {
        // ✅ Use visitLogService for FO
        response = await visitLogService.getMyVisits();
      } else {
        // ✅ Use visitLogService for all visits
        response = await visitLogService.getAllVisitLogs();
      }

      const result = response.data;
      setData(Array.isArray(result) ? result : []);
      setError('');
      console.log('Data loaded:', result.length, 'records');
    } catch (err) {
      setError(`Error: ${err.message}`);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on mount
  useEffect(() => {
    fetchDataByRole();
  }, []);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    const search = searchTerm.toLowerCase();
    return data.filter(item =>
      (item.loanNumber?.toLowerCase().includes(search)) ||
      (item.customerName?.toLowerCase().includes(search)) ||
      (item.location?.toLowerCase().includes(search)) ||
      (item.createdBy?.toLowerCase().includes(search)) ||
      (item.segment?.toLowerCase().includes(search)) ||
      (item.product?.toLowerCase().includes(search)) ||
      (item.state?.toLowerCase().includes(search)) ||
      (item.branch?.toLowerCase().includes(search)) ||
      (item.disp?.toLowerCase().includes(search)) ||
      (item.visitStatus?.toLowerCase().includes(search)) ||
      (item.collectionStatus?.toLowerCase().includes(search))
    );
  }, [searchTerm, data]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIdx, startIdx + itemsPerPage);

  const handleExport = () => Alert.alert('Export', 'CSV export feature available in next version', [{ text: 'OK' }]);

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

  // All columns to display
  const ALL_COLUMNS = [
    'loanNumber', 'segment', 'product', 'state', 'branch', 'location', 'customerName',
    'posInCr', 'emi', 'bkt',
    'visitDate', 'disp', 'contactability', 'residenceStatus', 'classificationCode',
    'officeStatus', 'reasonForDefault', 'projection', 'customerProfile',
    'amount', 'ptpDate', 'fieldUpdateFeedback',
    'latitude', 'longitude', 'gpsAccuracy', 'gpsAltitude', 'gpsCapturedAt', 'gpsAddress', 'distanceFromExpectedLocation',
    'collectionStatus', 'approvedBy', 'approvedAt', 'depositedAt', 'rejectionReason',
    'visitStatus', 'submittedAt', 'createdBy', 'createdDate'
  ];

  // Column headers mapping
  const COLUMN_HEADERS = {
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
    latitude: 'Latitude',
    longitude: 'Longitude',
    gpsAccuracy: 'GPS Accuracy',
    gpsAltitude: 'GPS Altitude',
    gpsCapturedAt: 'GPS Captured',
    gpsAddress: 'GPS Address',
    distanceFromExpectedLocation: 'Distance',
    collectionStatus: 'Collection',
    approvedBy: 'Approved By',
    approvedAt: 'Approved At',
    depositedAt: 'Deposited At',
    rejectionReason: 'Rejection',
    visitStatus: 'Visit Status',
    submittedAt: 'Submitted At',
    createdBy: 'Created By',
    createdDate: 'Created Date'
  };

  const renderTableHeader = () => {
    return (
      <View style={styles.tableHeader}>
        {ALL_COLUMNS.map((col, idx) => (
          <Text key={idx} style={styles.headerCell}>
            {COLUMN_HEADERS[col] || col}
          </Text>
        ))}
        <Text style={[styles.headerCell, { width: 60 }]}>Actions</Text>
      </View>
    );
  };

  const renderTableRow = ({ item, index }) => (
    <View key={index} style={styles.tableRow}>
      {ALL_COLUMNS.map((col, idx) => {
        let cellValue = item[col] ?? '-';
        let cellStyle = styles.tableCell;

        // Date columns
        if (['visitDate', 'ptpDate', 'gpsCapturedAt', 'approvedAt', 'depositedAt', 'submittedAt', 'createdDate'].includes(col)) {
          cellValue = cellValue !== '-' ? new Date(cellValue).toLocaleString() : '-';
          cellStyle = [styles.tableCell, styles.tableCellDate];
        }

        // Badge for disposition
        if (col === 'disp') {
          return (
            <View key={idx} style={{ width: 95, paddingHorizontal: 4, paddingVertical: 8, height: 52, justifyContent: 'center', alignItems: 'center' }}>
              <View style={getBadgeStyle(item[col])}>
                <Text style={getBadgeTextStyle(item[col])} numberOfLines={1}>
                  {item[col] ?? '-'}
                </Text>
              </View>
            </View>
          );
        }
        
        // Numeric columns with 2 decimal places
        if (['latitude', 'longitude', 'gpsAccuracy', 'gpsAltitude', 'distanceFromExpectedLocation', 'posInCr', 'emi', 'amount'].includes(col)) {
          cellValue = typeof item[col] === 'number' ? item[col].toFixed(2) : item[col] ?? '-';
          cellStyle = [styles.tableCell, styles.tableCellCurrency];
        }

        return (
          <Text key={idx} style={cellStyle} numberOfLines={2}>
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

  const tabTitle = userRole === 'ROLE_FO' || userRole === 'FO' || userRole === 'FIELD_OFFICER' 
    ? 'My Visits' 
    : 'All Visits';

  return (
    <SafeAreaView style={styles.container}>
      {/* Page Title */}
      <View style={{ backgroundColor: '#ffffff', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
        <Text style={{ fontSize: 18, fontWeight: '700', color: '#0f172a' }}>{tabTitle}</Text>
        {/* Debug info - remove in production */}
        <Text style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>Role: {userRole || 'Loading...'}</Text>
      </View>

      {/* Main Content */}
      <View style={styles.contentContainer}>
        {/* Error Message */}
        {error ? (
          <View style={styles.errorMessage}>
            <Icon name="alert-circle" size={16} color="#dc2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Top Controls - Search & Export */}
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
              disabled={paginatedData.length === 0}
            >
              <Icon name="download" size={14} color="#64748b" />
              <Text style={styles.exportButtonText}>Export</Text>
            </TouchableOpacity>
          </View>

          {/* Statistics Bar */}
          <View style={styles.statsBar}>
            <Text style={styles.statText}>
              Total: <Text style={styles.statValue}>{filteredData.length}</Text>
            </Text>
            <Text style={styles.statText}>
              Page: <Text style={styles.statValue}>{currentPage}</Text> of{' '}
              <Text style={styles.statValue}>{totalPages || 1}</Text>
            </Text>
            <Text style={styles.statText}>
              Loaded: <Text style={styles.statValue}>{data.length}</Text>
            </Text>
          </View>
        </View>

        {/* Table Container */}
        <View style={styles.tableWrapper}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
            </View>
          ) : paginatedData.length > 0 ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'column' }}>
                  {renderTableHeader()}
                  <FlatList
                    data={paginatedData}
                    keyExtractor={(item, idx) => item.id?.toString() || idx.toString()}
                    renderItem={renderTableRow}
                    scrollEnabled={false}
                  />
                </View>
              </ScrollView>
              {totalPages > 1 && (
                <View style={styles.pagination}>
                  <TouchableOpacity
                    style={[styles.pageButton, currentPage === 1 && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    <Text style={[styles.pageButtonText, currentPage === 1 && styles.pageButtonTextActive]}>
                      First
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pageButton, currentPage === 1 && styles.pageButtonActive]}
                    onPress={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <Text style={[styles.pageButtonText, currentPage === 1 && styles.pageButtonTextActive]}>
                      Prev
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.pageButtonText}>
                    {currentPage} / {totalPages}
                  </Text>
                  <TouchableOpacity
                    style={[styles.pageButton, currentPage === totalPages && styles.pageButtonActive]}
                    onPress={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    <Text style={[styles.pageButtonText, currentPage === totalPages && styles.pageButtonTextActive]}>
                      Next
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pageButton, currentPage === totalPages && styles.pageButtonActive]}
                    onPress={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <Text style={[styles.pageButtonText, currentPage === totalPages && styles.pageButtonTextActive]}>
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

      {/* Refresh Button */}
      <TouchableOpacity 
        onPress={fetchDataByRole}
        style={styles.refreshButton}
      >
        <Icon name="refresh" size={24} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default VisitPage;