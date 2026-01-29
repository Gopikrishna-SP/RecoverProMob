import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

export default function VisitLogPage({ navigation }) {
  const { apiClient } = useAuth();
  const [visitLogs, setVisitLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVisitLogs();
  }, [apiClient]);

  useEffect(() => {
    filterVisitLogs();
  }, [searchTerm, visitLogs]);

  const fetchVisitLogs = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('/visit-logs/allocation/get-all');
      console.log('Visit logs response:', response.data);

      const data = (response.data || []).map((item, index) => ({
        id: item.id?.toString() || `visit-${index}`,
        loanNumber: item.loanNumber || 'N/A',
        customerName: item.customerName || 'Unknown',
        location: item.location || 'N/A',
        visitDate: item.visitDate || new Date().toLocaleDateString('en-IN'),
        status: (item.status || 'pending').toLowerCase(),
        amount: item.amount ? `â‚¹${item.amount.toLocaleString('en-IN')}` : 'â‚¹0',
        disp: item.disp,
      }));

      setVisitLogs(data);
      setFilteredLogs(data);
    } catch (err) {
      console.error('Error fetching visit logs:', err);

      let errorMsg = 'Failed to load visit logs';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);

      // Mock data
      setVisitLogs([
        {
          id: '1',
          loanNumber: 'LOAN-001',
          customerName: 'John Doe',
          location: '123 Main St, City',
          visitDate: new Date().toLocaleDateString('en-IN'),
          status: 'completed',
          amount: 'â‚¹50000',
          disp: 'PAID',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVisitLogs();
    setRefreshing(false);
  };

  const filterVisitLogs = () => {
    if (!searchTerm) {
      setFilteredLogs(visitLogs);
      return;
    }

    const search = searchTerm.toLowerCase();
    const filtered = visitLogs.filter(
      (item) =>
        item.loanNumber.toLowerCase().includes(search) ||
        item.customerName.toLowerCase().includes(search) ||
        item.location.toLowerCase().includes(search)
    );
    setFilteredLogs(filtered);
  };

  const getStatusColor = (status) => {
    return status === 'completed' ? '#10b981' : '#f59e0b';
  };

  const VisitCard = ({ log }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Icon name="map-marker" size={16} color="#2563eb" />
          <View style={styles.headerText}>
            <Text style={styles.loanNumber}>{log.loanNumber}</Text>
            <Text style={styles.customerName}>{log.customerName}</Text>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(log.status) + '20' },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(log.status) }]}>
            {log.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Icon name="map" size={14} color="#64748b" />
          <Text style={styles.infoText}>{log.location}</Text>
        </View>
        <View style={styles.infoRow}>
          <Icon name="calendar" size={14} color="#64748b" />
          <Text style={styles.infoText}>{log.visitDate}</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.amount}>{log.amount}</Text>
        <Icon name="chevron-right" size={20} color="#cbd5e1" />
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading Visit Logs...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Visit Log</Text>
        <Text style={styles.subtitle}>Track all customer visits</Text>
      </View>

      {/* Error Alert */}
      {error && (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={18} color="#dc2626" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="magnify" size={18} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search loan, customer, location..."
          placeholderTextColor="#cbd5e1"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
        {searchTerm ? (
          <TouchableOpacity onPress={() => setSearchTerm('')}>
            <Icon name="close" size={18} color="#94a3b8" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Total: <Text style={styles.statsBold}>{filteredLogs.length}</Text> visits
        </Text>
      </View>

      {/* Visit Logs List */}
      <FlatList
        data={filteredLogs}
        renderItem={({ item }) => <VisitCard log={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="clipboard-list-outline" size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No visits found</Text>
            <Text style={styles.emptySubtext}>Try adjusting your search</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748b',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  errorContainer: {
    margin: 16,
    padding: 12,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fca5a5',
    gap: 10,
  },
  errorText: {
    color: '#dc2626',
    marginLeft: 8,
    flex: 1,
    fontSize: 13,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    fontSize: 13,
    color: '#334155',
  },
  statsBar: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  statsText: {
    fontSize: 13,
    color: '#64748b',
  },
  statsBold: {
    fontWeight: '600',
    color: '#0f172a',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 10,
  },
  headerText: {
    flex: 1,
  },
  loanNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 2,
  },
  customerName: {
    fontSize: 12,
    color: '#64748b',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#64748b',
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#f8fafc',
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 4,
  },
});