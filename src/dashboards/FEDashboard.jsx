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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';
import StartVisit from '../screens/StartVisit';

export default function FEDashboard() {
  const { apiClient } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard'); // 'dashboard' | 'visit'
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [stats, setStats] = useState({
    totalCases: 0,
    completedVisits: 0,
    pendingCases: 0,
    inProgress: 0,
  });
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [apiClient]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch stats
      try {
        const statsRes = await apiClient.get('/fe/dashboard/stats');
        setStats(statsRes.data || stats);
      } catch (err) {
        console.warn('Stats error:', err.message);
      }

      // Fetch cases
      try {
        const casesRes = await apiClient.get('/fe/dashboard/cases');
        setCases(Array.isArray(casesRes.data) ? casesRes.data : []);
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

  // If on visit screen, show StartVisit component
  if (currentPage === 'visit' && selectedAllocation) {
    return <StartVisit allocation={selectedAllocation} onBack={handleBackToDashboard} />;
  }

  const StatCard = ({ label, value, icon, color }) => (
    <View style={[styles.statCard, { backgroundColor: color + '15' }]}>
      <View style={styles.statCardTop}>
        <View>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
      </View>
      <View style={[styles.statIconBox, { backgroundColor: color }]}>
        <Icon name={icon} size={28} color="#fff" />
      </View>
    </View>
  );

  const CaseCard = ({ item }) => (
    <View style={styles.caseCard}>
      {/* Case Header */}
      <View style={styles.caseHeader}>
        <View style={styles.caseTitle}>
          <Text style={styles.caseName}>{item.borrowerName || 'N/A'}</Text>
          <Text style={styles.caseId}>
            Case ID: {item.caseId || 'N/A'} | Loan: {item.loanNumber || 'N/A'}
          </Text>
        </View>
        <View style={[styles.statusBadge, getStatusBadgeStyle(item.status)]}>
          <Text style={[styles.statusText, { color: getStatusBadgeStyle(item.status).color }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>

      {/* Case Details Grid */}
      <View style={styles.caseDetails}>
        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="file-document" size={16} color="#2563eb" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Loan Amount</Text>
            <Text style={styles.detailValue}>{item.loanAmount || '₹0'}</Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="phone" size={16} color="#2563eb" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Contact</Text>
            <Text style={styles.detailValue}>{item.phone || 'N/A'}</Text>
          </View>
        </View>

        <View style={styles.detailItem}>
          <View style={styles.detailIcon}>
            <Icon name="map-marker" size={16} color="#2563eb" />
          </View>
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{item.location || 'N/A'}</Text>
          </View>
        </View>
      </View>

      {/* Address */}
      <View style={styles.addressBox}>
        <Icon name="map-marker" size={16} color="#2563eb" />
        <Text style={styles.addressText}>{item.address || 'No address'}</Text>
      </View>

      {/* Actions */}
      <View style={styles.caseActions}>
        <TouchableOpacity style={styles.actionPrimary} onPress={() => handleStartVisit(item)}>
          <Icon name="play-circle" size={14} color="#fff" />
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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Here's what's happening</Text>
          <Text style={styles.headerSubtitle}>
            Manage assigned cases, schedule and track field visits, and access location details.
          </Text>
        </View>

        {/* Error */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={handleRefresh} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Grid - 2x2 */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Total Cases"
                value={stats.totalCases || 0}
                icon="file-document"
                color="#3b82f6"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Completed Visits"
                value={stats.completedVisits || 0}
                icon="check-circle"
                color="#10b981"
              />
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Pending Cases"
                value={stats.pendingCases || 0}
                icon="clock-outline"
                color="#f97316"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="In Progress"
                value={stats.inProgress || 0}
                icon="navigation"
                color="#a855f7"
              />
            </View>
          </View>
        </View>

        {/* Section Title */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assigned Cases</Text>
          <Text style={styles.sectionSubtitle}>Review and manage your assigned cases</Text>

          {/* Cases List */}
          {cases && cases.length > 0 ? (
            <FlatList
              data={cases}
              keyExtractor={(item) => item.caseId?.toString() || Math.random().toString()}
              renderItem={({ item }) => <CaseCard item={item} />}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No cases assigned yet.</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
  header: {
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
    marginBottom: 8,
  },
  retryBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  retryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    marginBottom: 40,
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCardWrapper: {
    flex: 1,
    minHeight: 120,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    justifyContent: 'space-between',
  },
  statCardTop: {
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
  },
  statIconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 16,
  },
  caseCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  caseTitle: {
    flex: 1,
  },
  caseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },
  caseId: {
    fontSize: 12,
    color: '#64748b',
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  caseDetails: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
  },
  addressBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    gap: 12,
  },
  addressText: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
    lineHeight: 20,
  },
  caseActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionPrimary: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  actionSecondary: {
    flex: 1,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingVertical: 40,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
});