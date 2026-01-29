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
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

export default function MyVisitPage({ navigation }) {
  const { apiClient } = useAuth();
  const [visits, setVisits] = useState([]);
  const [filteredVisits, setFilteredVisits] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMyVisits();
  }, [apiClient]);

  useEffect(() => {
    filterVisits();
  }, [searchTerm, visits]);

  const fetchMyVisits = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('/visit-logs/my-visits');
      console.log('My visits response:', response.data);

      const data = (response.data || []).map((item, index) => ({
        id: item.id?.toString() || `visit-${index}`,
        loanNumber: item.loanNumber || 'N/A',
        customerName: item.customerName || 'Unknown',
        visitDate: item.visitDate || new Date().toLocaleDateString('en-IN'),
        status: (item.status || 'pending').toLowerCase(),
        disp: item.disp || 'PENDING',
        amount: item.amount ? `â‚¹${item.amount.toLocaleString('en-IN')}` : 'â‚¹0',
      }));

      setVisits(data);
      setFilteredVisits(data);
    } catch (err) {
      console.error('Error fetching visits:', err);

      let errorMsg = 'Failed to load your visits';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);

      // Mock data
      setVisits([
        {
          id: '1',
          loanNumber: 'LOAN-001',
          customerName: 'John Doe',
          visitDate: new Date().toLocaleDateString('en-IN'),
          status: 'completed',
          disp: 'PAID',
          amount: 'â‚¹50000',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyVisits();
    setRefreshing(false);
  };

  const filterVisits = () => {
    if (!searchTerm) {
      setFilteredVisits(visits);
      return;
    }

    const search = searchTerm.toLowerCase();
    const filtered = visits.filter(
      (item) =>
        item.loanNumber.toLowerCase().includes(search) ||
        item.customerName.toLowerCase().includes(search)
    );
    setFilteredVisits(filtered);
  };

  const getDispColor = (disp) => {
    const upperDisp = disp?.toUpperCase() || '';
    switch (upperDisp) {
      case 'PAID':
        return '#10b981';
      case 'RTP':
      case 'PROMISE_TO_PAY':
        return '#f59e0b';
      case 'NC_SKIP':
      case 'NO_CONTACT':
        return '#ef4444';
      case 'PENDING':
      default:
        return '#64748b';
    }
  };

  const VisitCard = ({ visit }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.headerInfo}>
          <Text style={styles.loanNumber}>{visit.loanNumber}</Text>
          <Text style={styles.customerName}>{visit.customerName}</Text>
        </View>
        <View
          style={[
            styles.dispBadge,
            { backgroundColor: getDispColor(visit.disp) + '20' },
          ]}
        >
          <Text style={[styles.dispText, { color: getDispColor(visit.disp) }]}>
            {visit.disp.length > 12 ? visit.disp.substring(0, 10) + '...' : visit.disp}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.metaItem}>
          <Icon name="calendar-outline" size={14} color="#64748b" />
          <Text style={styles.metaText}>{visit.visitDate}</Text>
        </View>
        <View style={styles.metaItem}>
          <Icon name="currency-inr" size={14} color="#059669" />
          <Text style={[styles.metaText, { color: '#059669', fontWeight: '700' }]}>
            {visit.amount}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View
          style={[
            styles.statusIndicator,
            {
              backgroundColor: visit.status === 'completed' ? '#10b981' : '#f59e0b',
            },
          ]}
        />
        <Text style={styles.statusLabel}>
          {visit.status === 'completed' ? 'Completed' : 'Pending'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading My Visits...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Visits</Text>
        <Text style={styles.subtitle}>Track your field visits and activities</Text>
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
          placeholder="Search loan number or customer..."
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
          Total Visits: <Text style={styles.statsBold}>{filteredVisits.length}</Text>
        </Text>
      </View>

      {/* Visits List */}
      <FlatList
        data={filteredVisits}
        renderItem={({ item }) => <VisitCard visit={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="calendar-blank" size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No visits recorded</Text>
            <Text style={styles.emptySubtext}>Start recording field visits</Text>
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
  headerInfo: {
    flex: 1,
  },
  loanNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 12,
    color: '#64748b',
  },
  dispBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dispText: {
    fontSize: 10,
    fontWeight: '700',
  },
  cardContent: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#64748b',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#f8fafc',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 8,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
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