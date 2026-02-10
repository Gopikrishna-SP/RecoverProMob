import { useEffect } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

export default function CaseDetailsPage({ loanNumber, onBack, isVendor = false }) {
  const { apiClient } = useAuth();

  useEffect(() => {
    fetchCaseDetails();
  }, [loanNumber]);

  const fetchCaseDetails = async () => {
    setLoading(true);
    setError(null);
    setCaseDetails(null);

    try {
      const apiUrl = isVendor
        ? '/vendor/dashboard/my-cases'
        : '/fe/dashboard/cases';

      const response = await apiClient.get(apiUrl);

      if (response?.data) {
        const data = Array.isArray(response.data) ? response.data : [];
        const filteredCase = data.find(item => item.loanNumber === loanNumber);

        if (filteredCase) {
          setCaseDetails(filteredCase);
        } else {
          setError('Case details not found.');
        }
      } else {
        setError('Failed to load case details.');
      }
    } catch (err) {
      setError('Error fetching case details. Please try again.');
      console.error('Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCaseDetails();
    setRefreshing(false);
  };

  const getDetailIcon = (key) => {
    const keyLower = key.toLowerCase();
    if (keyLower.includes('loan')) return 'file-document';
    if (keyLower.includes('phone') || keyLower.includes('contact')) return 'phone';
    if (keyLower.includes('address') || keyLower.includes('location')) return 'map-marker';
    if (keyLower.includes('date')) return 'calendar';
    if (keyLower.includes('status')) return 'check-circle';
    if (keyLower.includes('amount') || keyLower.includes('collection')) return 'currency-inr';
    if (keyLower.includes('name') || keyLower.includes('borrower')) return 'account';
    if (keyLower.includes('email')) return 'email';
    return 'information';
  };

  const formatLabel = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const formatValue = (value) => {
    if (!value) return 'N/A';
    if (typeof value === 'number') {
      // Check if it looks like a currency amount
      if (value > 100) {
        return `₹${value.toLocaleString('en-IN')}`;
      }
    }
    return String(value);
  };

  const getCategoryColor = (key) => {
    const keyLower = key.toLowerCase();
    if (keyLower.includes('loan')) return '#3b82f6';
    if (keyLower.includes('phone') || keyLower.includes('contact')) return '#2563eb';
    if (keyLower.includes('address') || keyLower.includes('location')) return '#10b981';
    if (keyLower.includes('date')) return '#f97316';
    if (keyLower.includes('status')) return '#8b5cf6';
    return '#64748b';
  };

  const renderDetailField = (key, value) => {
    const icon = getDetailIcon(key);
    const label = formatLabel(key);
    const displayValue = formatValue(value);
    const color = getCategoryColor(key);

    return (
      <View key={key} style={styles.detailField}>
        <View style={[styles.detailIcon, { backgroundColor: color + '20' }]}>
          <Icon name={icon} size={20} color={color} />
        </View>
        <View style={styles.detailContent}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue}>{displayValue}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Case Details</Text>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Icon name="chevron-left" size={24} color="#64748b" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          !loading && refreshing === false
            ? {
                refreshing,
                onRefresh: handleRefresh,
                tintColor: '#2563eb',
              }
            : undefined
        }
      >
        <View style={styles.content}>
          {/* Loan Info Card */}
          <View style={styles.loanInfoCard}>
            <Text style={styles.loanInfoLabel}>Loan Number</Text>
            <Text style={styles.loanInfoValue}>{loanNumber}</Text>
            <View style={styles.loanInfoBadge}>
              <Icon name="check-circle" size={14} color="#fff" />
              <Text style={styles.loanInfoBadgeText}>Active</Text>
            </View>
          </View>

          {/* Error Message */}
          {error && (
            <View style={styles.errorBox}>
              <Icon name="alert-circle" size={20} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={handleRefresh} style={styles.retryButton}>
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Loading State */}
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loadingText}>Loading case details...</Text>
            </View>
          ) : caseDetails ? (
            <>
              {/* Details Grid */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>All Details</Text>
                <View style={styles.detailsGrid}>
                  {Object.entries(caseDetails)
                    .filter(([key]) => key !== 'id' && key !== 'caseId')
                    .map(([key, value]) => renderDetailField(key, value))}
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionSection}>
                <TouchableOpacity style={styles.actionButtonPrimary} onPress={handleRefresh}>
                  <Icon name="refresh" size={18} color="#fff" />
                  <Text style={styles.actionButtonText}>Refresh</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButtonSecondary} onPress={onBack}>
                  <Icon name="arrow-left" size={18} color="#2563eb" />
                  <Text style={[styles.actionButtonText, { color: '#2563eb' }]}>Back</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Icon name="inbox-outline" size={48} color="#cbd5e1" />
              <Text style={styles.emptyStateText}>No case details available.</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },

  /* Loan Info Card */
  loanInfoCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 24,
    marginBottom: 32,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loanInfoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  loanInfoValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2563eb',
    marginBottom: 12,
  },
  loanInfoBadge: {
    backgroundColor: '#10b981',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  loanInfoBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },

  /* Error Box */
  errorBox: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  retryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  /* Loading State */
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },

  /* Section */
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },

  /* Details Grid */
  detailsGrid: {
    gap: 12,
  },
  detailField: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  detailContent: {
    flex: 1,
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
    lineHeight: 20,
  },

  /* Empty State */
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyStateText: {
    marginTop: 12,
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },

  /* Action Section */
  actionSection: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  actionButtonPrimary: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionButtonSecondary: {
    flex: 1,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
});