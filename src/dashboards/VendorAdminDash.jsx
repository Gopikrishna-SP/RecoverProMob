import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { vendorService } from '../context/Api';

export default function VendorAdminDash() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [officers, setOfficers] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Use vendorService instead of direct axios
      try {
        const statsRes = await vendorService.getDashboardStats();
        setStats(statsRes.data || {});
      } catch (err) {
        console.warn('Stats error:', err.message);
        setStats({});
      }

      // ✅ Use vendorService instead of direct axios
      try {
        const officersRes = await vendorService.getAllFieldOfficers();
        if (Array.isArray(officersRes.data)) {
          setOfficers(officersRes.data);
        } else if (officersRes.data && typeof officersRes.data === 'object') {
          // If response is an object with array inside, extract it
          setOfficers(Object.values(officersRes.data).flat());
        } else {
          setOfficers([]);
        }
      } catch (err) {
        console.warn('Officers error:', err.message);
        setOfficers([]);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
      setLoading(false);
      console.error('Fetch error:', err.message);
    }
  };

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
          <Text style={styles.headerSubtitle}>Oversee field officers and allocations</Text>
        </View>

        {/* Error Message */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchDashboardData} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Grid - 2x2 */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Visits Pending Today"
                value={stats?.visitsPendingToday || 0}
                icon="clock-outline"
                color="#f97316"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Collections Today"
                value={`₹${stats?.collectionsToday || 0}`}
                icon="account-multiple"
                color="#10b981"
              />
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Visits Completed Today"
                value={stats?.visitsCompletedToday || 0}
                icon="check-circle"
                color="#2563eb"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Total Active Cases"
                value={stats?.totalActiveCases || 0}
                icon="briefcase"
                color="#a855f7"
              />
            </View>
          </View>
        </View>

        {/* Field Officers Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Field Officers</Text>
          <Text style={styles.sectionSubtitle}>Officer performance and pending overview</Text>

          {officers.length > 0 ? (
            <View style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { flex: 2 }]}>NAME</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>PENDING</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>ACTION</Text>
              </View>

              <FlatList
                data={officers}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                scrollEnabled={false}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.tableRow,
                      index < officers.length - 1 && styles.tableRowBorder,
                    ]}
                  >
                    <Text style={[styles.tableCell, { flex: 2 }]}>
                      {item.firstName && item.lastName
                        ? `${item.firstName} ${item.lastName}`
                        : item.name || 'N/A'}
                    </Text>
                    <Text style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                      {item.pendingCount || item.pending || 0}
                    </Text>
                    <TouchableOpacity style={[styles.tableCell, { flex: 1, alignItems: 'flex-end' }]}>
                      <View style={styles.viewBtn}>
                        <Icon name="eye" size={14} color="#2563eb" />
                        <Text style={styles.viewBtnText}>View</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No field officers found</Text>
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
  tableCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tableHeaderCell: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  tableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  tableCell: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  viewBtnText: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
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