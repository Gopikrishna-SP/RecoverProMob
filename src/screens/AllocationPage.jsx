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

export default function AllocationPage({ navigation }) {
  const { apiClient } = useAuth();
  const [allocations, setAllocations] = useState([]);
  const [filteredAllocations, setFilteredAllocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAllocations();
  }, [apiClient]);

  useEffect(() => {
    filterAllocations();
  }, [searchTerm, allocations]);

  const fetchAllocations = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('/allocations');
      console.log('Allocations response:', response.data);

      const data = (response.data || []).map((item, index) => ({
        id: item.id?.toString() || `alloc-${index}`,
        loanNumber: item.loanNumber || 'N/A',
        borrowerName: item.borrowerName || item.customerName || 'N/A',
        amount: item.amount || 0,
        status: item.status || 'PENDING',
        vendor: item.vendor || item.allocationData?.vendor,
        date: item.allocationData?.date || item.date,
      }));

      setAllocations(data);
      setFilteredAllocations(data);
    } catch (err) {
      console.error('Error fetching allocations:', err);

      let errorMsg = 'Failed to load allocations';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);

      // Mock data for demo
      setAllocations([
        {
          id: '1',
          loanNumber: 'LOAN-001',
          borrowerName: 'John Doe',
          amount: 50000,
          status: 'ACTIVE',
        },
        {
          id: '2',
          loanNumber: 'LOAN-002',
          borrowerName: 'Jane Smith',
          amount: 75000,
          status: 'PENDING',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllocations();
    setRefreshing(false);
  };

  const filterAllocations = () => {
    if (!searchTerm) {
      setFilteredAllocations(allocations);
      return;
    }

    const search = searchTerm.toLowerCase();
    const filtered = allocations.filter(
      (item) =>
        item.loanNumber.toLowerCase().includes(search) ||
        item.borrowerName.toLowerCase().includes(search) ||
        (item.vendor && item.vendor.toLowerCase().includes(search))
    );
    setFilteredAllocations(filtered);
  };

  const getStatusColor = (status) => {
    const upperStatus = status?.toUpperCase() || '';
    switch (upperStatus) {
      case 'ACTIVE':
        return '#10b981';
      case 'PENDING':
        return '#f59e0b';
      case 'REJECTED':
        return '#ef4444';
      case 'COMPLETED':
        return '#8b5cf6';
      default:
        return '#64748b';
    }
  };

  const AllocationCard = ({ allocation }) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardInfo}>
          <Text style={styles.loanNumber}>{allocation.loanNumber}</Text>
          <Text style={styles.borrower}>{allocation.borrowerName}</Text>
          {allocation.vendor && (
            <Text style={styles.vendor}>{allocation.vendor}</Text>
          )}
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(allocation.status) + '20' },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(allocation.status) }]}>
            {allocation.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.amount}>â‚¹{allocation.amount?.toLocaleString('en-IN')}</Text>
        {allocation.date && (
          <Text style={styles.date}>{allocation.date}</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading Allocations...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Allocations</Text>
        <Text style={styles.subtitle}>View and manage loan allocations</Text>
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
          placeholder="Search loan, borrower, vendor..."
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
          Total: <Text style={styles.statsBold}>{filteredAllocations.length}</Text>
        </Text>
      </View>

      {/* Allocations List */}
      <FlatList
        data={filteredAllocations}
        renderItem={({ item }) => <AllocationCard allocation={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Icon name="file-document-outline" size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No allocations found</Text>
            <Text style={styles.emptySubtext}>
              {searchTerm ? 'Try adjusting your search' : 'No data available'}
            </Text>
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
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  loanNumber: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  borrower: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 2,
  },
  vendor: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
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
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  amount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
  },
  date: {
    fontSize: 11,
    color: '#94a3b8',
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