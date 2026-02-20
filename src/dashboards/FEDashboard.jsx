import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Alert,
  TextInput,
  Image,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import StartVisit from '../screens/StartVisit';

export default function FEDashboard() {
  const { apiClient } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [stats, setStats] = useState({
    totalCases: 0,
    completedVisits: 0,
  });
  const [cases, setCases] = useState([]);
  const [filteredCases, setFilteredCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, [apiClient]);

  useEffect(() => {
    handleSearch(searchQuery);
  }, [searchQuery, cases]);

  const fetchDashboardData = async () => {
    const casesRes = await apiClient.get('/fe/dashboard/cases');
    console.log("DASHBOARD CASES RESPONSE:", casesRes.data);

    try {
      setLoading(true);
      setError(null);

      try {
        const statsRes = await apiClient.get('/fe/dashboard/stats');
        setStats(statsRes.data || stats);
      } catch (err) {
        console.warn('Stats error:', err.message);
      }

      try {
        const casesRes = await apiClient.get('/fe/dashboard/cases');
        const caseData = Array.isArray(casesRes.data) ? casesRes.data : [];
        setCases(caseData);
        setFilteredCases(caseData);
      } catch (err) {
        console.warn('Cases error:', err.message);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
      setLoading(false);
      console.error('Fetch error:', err.message);
    }
  };

  const handleSearch = (query) => {
    const lower = query.toLowerCase();
    const filtered = cases.filter((item) => {
      return (
        item.borrowerName?.toLowerCase().includes(lower) ||
        item.caseId?.toLowerCase().includes(lower) ||
        item.loanNumber?.toLowerCase().includes(lower) ||
        item.phone?.toLowerCase().includes(lower)
      );
    });
    setFilteredCases(filtered);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const handleStartVisit = (allocation) => {
    setSelectedAllocation(allocation);
    setCurrentPage('visit');
  };

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard');
    setSelectedAllocation(null);
    fetchDashboardData();
  };

  const getStatusBadgeStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'visited':
      case 'completed':
        return { backgroundColor: '#d1fae5', color: '#059669' };
      case 'promise_to_pay':
      case 'inprogress':
        return { backgroundColor: '#dbeafe', color: '#2563eb' };
      case 'assigned':
      case 'pending':
        return { backgroundColor: '#fef3c7', color: '#d97706' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#6b7280' };
    }
  };

  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'visited':
        return 'Visited';
      case 'completed':
        return 'Completed';
      case 'promise_to_pay':
        return 'Promise to Pay';
      case 'inprogress':
        return 'In Progress';
      case 'assigned':
        return 'Assigned';
      case 'pending':
        return 'Pending';
      default:
        return status || 'Unknown';
    }
  };

  if (currentPage === 'visit' && selectedAllocation) {
    return <StartVisit allocation={selectedAllocation} onBack={handleBackToDashboard} />;
  }

  const StatCard = ({ label, value, icon, color, image }) => (
    <View style={styles.statCardContainer}>
      {image ? (
        <Image source={image} style={styles.statCardImage} />
      ) : null}
      <View style={[styles.statCard, { backgroundColor: color + '15' }]}>
        <View style={styles.statCardTop}>
          <View>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
          </View>
        </View>
        {!image && (
          <View style={[styles.statIconBox, { backgroundColor: color }]}>
            <Icon name={icon} size={28} color="#fff" />
          </View>
        )}
      </View>
    </View>
  );

  const CaseCard = ({ item }) => (
    <View style={styles.caseCard}>
      <View style={styles.caseHeader}>
        <View style={styles.caseTitle}>
          <Text style={styles.caseName}>{item.borrowerName || 'N/A'}</Text>
          <Text style={styles.caseId}>
            Case ID: {item.caseId || 'N/A'} | Loan: {item.loanNumber || 'N/A'}
          </Text>
        </View>
        {(() => {
          const statusStyle = getStatusBadgeStyle(item.status);
          return (
            <View style={[styles.statusBadge, statusStyle]}>
              <Text style={[styles.statusText, { color: statusStyle.color }]}>
                {getStatusLabel(item.status)}
              </Text>
            </View>
          );
        })()}
      </View>

      <View style={styles.caseDetails}>
        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="file-document" size={16} color="#00A550" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Loan Amount</Text>
            <Text style={styles.detailValue}>{item.loanAmount || '₹0'}</Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="phone" size={16} color="#00A550" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Contact</Text>
            <Text style={styles.detailValue}>{item.phone || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="map-marker" size={16} color="#00A550" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{item.location || 'N/A'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.addressBox}>
        <Icon name="map-marker" size={16} color="#00A550" />
        <Text style={styles.addressText}>{item.address || 'No address'}</Text>
      </View>

      <View style={styles.caseActions}>
        <TouchableOpacity
          style={styles.actionPrimary}
          activeOpacity={0.8}
          onPress={() => handleStartVisit(item)}
        >
          <Icon name="play-circle" size={14} color="#fff" padding={4} />
          <Text style={styles.actionText}>Start Visit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={handleRefresh} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Total Cases"
                value={stats.totalCases || 0}
                image={require('../../assets/images/fe-dash-card-1.png')}
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Completed Visits"
                value={stats.completedVisits || 0}
                image={require('../../assets/images/fe-dash-card-2.png')}
              />
            </View>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Icon name="magnify" size={20} color="#94a3b8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name, case ID, loan or phone"
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
            editable={true}
            selectTextOnFocus={false}
            selectionColor="#00A550"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.section}>
          {filteredCases.length > 0 ? (
            <Text style={styles.sectionSubtitle}>
              {filteredCases.length} {filteredCases.length === 1 ? 'case' : 'cases'} to visit
            </Text>
          ) : null}

          {filteredCases.length > 0 ? (
            <FlatList
              data={filteredCases}
              keyExtractor={(item, index) => item.id?.toString() || index.toString()}
              renderItem={({ item }) => <CaseCard item={item} />}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyCard}>
              <Icon name="briefcase-search" size={48} color="#cbd5e1" />
              <Text style={styles.emptyText}>No cases available</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eef2f7',
  },

  loadingText: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 8,
    fontWeight: '500',
  },

  container: {
    flex: 1,
    backgroundColor: '#eef2f7',
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },

  statsContainer: {
    marginBottom: 18,
    backgroundColor: '#eef2f7',
  },

  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  statCardWrapper: {
    flex: 1,
  },

  statCardContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingVertical: 16,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },

  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 4,
    flexShrink: 1,             // allow shrinking if needed
    flexWrap: 'wrap',          // allow wrapping
    includeFontPadding: false, // better vertical alignment
    textAlign: 'left',
  },

  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0f172a',
    flexShrink: 1,             // allow shrinking
    flexWrap: 'wrap',          // allow wrapping
    textAlign: 'left',
  },

  // Optional: Prevent breaking words
  statCard: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    overflow: 'hidden',

  },



  statCardTop: {
    marginBottom: 0,
  },

  statCardImage: {
    width: '50%',
    height: '150%',
    resizeMode: 'cover',
  },



  statIconBox: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#dbe2ea',
    marginBottom: 14,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },

  caseCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },

  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  caseTitle: {
    flex: 1,
  },

  caseName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },

  caseId: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },

  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  caseDetails: {
    marginBottom: 12,
  },

  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },

  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },

  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
  },

  addressBox: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    marginBottom: 12,
  },

  addressText: {
    fontSize: 12,
    color: '#475569',
    flex: 1,
    lineHeight: 16,
    fontWeight: '500',
  },

  caseActions: {
    flexDirection: 'row',
  },

  actionPrimary: {
    flex: 1,
    backgroundColor: '#00A550',
    paddingVertical: 12,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00A550',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  actionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.5,
    marginLeft: 6,
  },

  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingVertical: 36,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },

  emptyText: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
    marginTop: 8,
  },

  errorBox: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },

  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '500',
  },

  retryBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },

  retryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  section: {
    marginBottom: 20,
  },

  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 12,
  },
});