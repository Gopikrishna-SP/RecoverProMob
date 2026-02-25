import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  TextInput,
  FlatList,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('screen');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

export default function BankAdminDash() {
  const { apiClient } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Dashboard Stats
  const [stats, setStats] = useState({
    totalCaseValue: 0,
    totalCollection: 0,
    todayCollections: 0,
    yesterdayCollection: 0,
    pendingForApproval: 0,
  });

  // Unapproved Collections
  const [unapprovedCollections, setUnapprovedCollections] = useState([]);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reasonInputId, setReasonInputId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [apiClient]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard stats
      const statsRes = await apiClient.get('/bank/dashboard/stats');
      setStats(statsRes.data || stats);

      // Fetch unapproved collections
      const collectionsRes = await apiClient.get('/bank/dashboard/collections/pending');
      setUnapprovedCollections(Array.isArray(collectionsRes.data) ? collectionsRes.data : []);
      
      setLoading(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to load dashboard');
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return '₹0.00';
    return `₹${parseFloat(value).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // 🔥 APPROVE COLLECTION
  const handleApprove = async (id) => {
    try {
      setApprovingId(id);
      const res = await apiClient.post(`/bank/dashboard/collections/${id}/approve`);

      if (res.data?.success) {
        Alert.alert('Success', 'Collection approved');
        fetchData();
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to approve');
    } finally {
      setApprovingId(null);
    }
  };

  // 🔥 REJECT COLLECTION
  const handleReject = async (id) => {
    if (!rejectReason.trim()) {
      Alert.alert('Error', 'Please enter rejection reason');
      return;
    }

    try {
      setRejectingId(id);
      const res = await apiClient.post(`/bank/dashboard/collections/${id}/reject`, {
        reason: rejectReason,
      });

      if (res.data?.success) {
        Alert.alert('Success', 'Collection rejected');
        setReasonInputId(null);
        setRejectReason('');
        fetchData();
      }
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to reject');
    } finally {
      setRejectingId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Bank Dashboard</Text>
          <Icon name="bank" size={28} color="#2563eb" />
        </View>

        {/* Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>CASE VALUE</Text>
            <Text style={styles.metricValue}>{formatCurrency(stats.totalCaseValue)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>TODAY</Text>
            <Text style={[styles.metricValue, { color: '#16a34a' }]}>
              {formatCurrency(stats.todayCollections)}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>TOTAL</Text>
            <Text style={[styles.metricValue, { color: '#2563eb' }]}>
              {formatCurrency(stats.totalCollection)}
            </Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>YESTERDAY</Text>
            <Text style={styles.metricValue}>{formatCurrency(stats.yesterdayCollection)}</Text>
          </View>
        </View>

        {/* Pending For Approval Card */}
        <View style={styles.pendingCard}>
          <View style={styles.pendingHeader}>
            <Text style={styles.pendingTitle}>PENDING FOR APPROVAL</Text>
            <Text style={styles.pendingAmount}>{formatCurrency(stats.pendingForApproval)}</Text>
          </View>

          <View style={styles.pendingInfo}>
            <Icon name="alert-circle" size={18} color="#dc2626" />
            <Text style={styles.pendingText}>
              {unapprovedCollections.length} collection(s) awaiting approval
            </Text>
          </View>

          <TouchableOpacity
            style={styles.openButton}
            onPress={() => setShowModal(true)}
          >
            <Icon name="check-circle-outline" size={16} color="#fff" />
            <Text style={styles.openButtonText}>View & Approve</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* MODAL: Unapproved Collections */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Unapproved Collections ({unapprovedCollections.length})
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Icon name="close" size={24} color="#0f172a" />
              </TouchableOpacity>
            </View>

            {/* Collections List */}
            <FlatList
              data={unapprovedCollections}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.collectionItem}>
                  
                  {/* Collection Info */}
                  <View style={styles.itemInfo}>
                    <Text style={styles.loanNumber}>{item.loanNumber}</Text>
                    <View style={styles.itemDetails}>
                      <Text style={styles.detailText}>
                        <Text style={{ fontWeight: '600' }}>Officer: </Text>
                        {item.createdBy}
                      </Text>
                      <Text style={styles.detailText}>
                        <Text style={{ fontWeight: '600' }}>Date: </Text>
                        {item.visitDate}
                      </Text>
                    </View>
                  </View>

                  {/* Amount */}
                  <View style={styles.amountBox}>
                    <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
                  </View>

                  {/* Approval/Rejection Section */}
                  {reasonInputId === item.id ? (
                    // Rejection reason input
                    <View style={styles.reasonInputSection}>
                      <TextInput
                        style={styles.reasonInput}
                        placeholder="Rejection reason..."
                        value={rejectReason}
                        onChangeText={setRejectReason}
                        multiline
                      />
                      <TouchableOpacity
                        style={[styles.submitBtn, { backgroundColor: '#dc2626' }]}
                        onPress={() => handleReject(item.id)}
                        disabled={rejectingId === item.id}
                      >
                        {rejectingId === item.id ? (
                          <ActivityIndicator color="#fff" size="small" />
                        ) : (
                          <Text style={styles.submitBtnText}>Reject</Text>
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.submitBtn, { backgroundColor: '#64748b' }]}
                        onPress={() => {
                          setReasonInputId(null);
                          setRejectReason('');
                        }}
                      >
                        <Text style={styles.submitBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    // Approve/Reject buttons
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.btn, styles.approveBtn]}
                        onPress={() => handleApprove(item.id)}
                        disabled={approvingId === item.id}
                      >
                        {approvingId === item.id ? (
                          <ActivityIndicator color="#fff" size="small" />
                        ) : (
                          <>
                            <Icon name="check-circle" size={14} color="#fff" />
                            <Text style={styles.btnText}>Approve</Text>
                          </>
                        )}
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.btn, styles.rejectBtn]}
                        onPress={() => setReasonInputId(item.id)}
                      >
                        <Icon name="close-circle" size={14} color="#dc2626" />
                        <Text style={[styles.btnText, { color: '#dc2626' }]}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Icon name="check-circle" size={48} color="#16a34a" />
                  <Text style={styles.emptyText}>All collections approved!</Text>
                </View>
              }
              scrollEnabled={true}
              style={styles.listContainer}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
  },

  content: {
    paddingHorizontal: normalize(20),
    paddingTop: normalize(20),
    paddingBottom: normalize(40),
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: normalize(28),
  },

  headerTitle: {
    fontSize: normalize(26),
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: 0.3,
  },

  /* ================= METRICS GRID ================= */

  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: normalize(28),
    gap: normalize(16),
  },

  metric: {
    flexGrow: 1,
    flexBasis: '47%',
    backgroundColor: '#ffffff',
    borderRadius: normalize(18),
    padding: normalize(18),

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 4,
  },

  metricLabel: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    marginBottom: normalize(10),
    letterSpacing: 1,
  },

  metricValue: {
    fontSize: normalize(18),
    fontWeight: '800',
    color: '#0f172a',
  },

  /* ================= PENDING CARD ================= */

  pendingCard: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(22),
    padding: normalize(22),

    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 18,
    elevation: 6,
  },

  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: normalize(16),
  },

  pendingTitle: {
    fontSize: normalize(14),
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: 0.8,
  },

  pendingAmount: {
    fontSize: normalize(20),
    fontWeight: '800',
    color: '#dc2626',
  },

  pendingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: normalize(10),
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(14),
    backgroundColor: '#fef2f2',
    borderRadius: normalize(14),
    marginBottom: normalize(20),
  },

  pendingText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#7f1d1d',
  },

  openButton: {
    backgroundColor: '#2563eb',
    borderRadius: normalize(14),
    paddingVertical: normalize(14),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: normalize(8),

    shadowColor: '#2563eb',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 5,
  },

  openButtonText: {
    fontSize: normalize(15),
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ================= MODAL ================= */

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.6)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: normalize(28),
    borderTopRightRadius: normalize(28),
    height: '92%',
    paddingTop: normalize(10),
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: normalize(22),
    paddingVertical: normalize(18),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },

  modalTitle: {
    fontSize: normalize(18),
    fontWeight: '800',
    color: '#0f172a',
  },

  /* ================= LIST ================= */

  listContainer: {
    paddingHorizontal: normalize(20),
    paddingTop: normalize(20),
  },

  collectionItem: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(20),
    padding: normalize(18),
    marginBottom: normalize(18),

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },

  itemInfo: {
    marginBottom: normalize(14),
  },

  loanNumber: {
    fontSize: normalize(15),
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: normalize(6),
  },

  itemDetails: {
    gap: normalize(6),
  },

  detailText: {
    fontSize: normalize(12),
    fontWeight: '500',
    color: '#64748b',
  },

  amountBox: {
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(12),
    backgroundColor: '#ecfdf5',
    borderRadius: normalize(12),
    marginBottom: normalize(16),
  },

  amount: {
    fontSize: normalize(15),
    fontWeight: '800',
    color: '#16a34a',
    textAlign: 'center',
  },

  /* ================= ACTION BUTTONS ================= */

  actionButtons: {
    flexDirection: 'row',
    gap: normalize(12),
  },

  btn: {
    flex: 1,
    paddingVertical: normalize(12),
    borderRadius: normalize(14),
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: normalize(6),
  },

  approveBtn: {
    backgroundColor: '#2563eb',
  },

  rejectBtn: {
    backgroundColor: '#fff1f2',
    borderWidth: 1,
    borderColor: '#fecdd3',
  },

  btnText: {
    fontSize: normalize(13),
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ================= REJECTION INPUT ================= */

  reasonInputSection: {
    gap: normalize(12),
  },

  reasonInput: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: normalize(14),
    paddingHorizontal: normalize(14),
    paddingVertical: normalize(12),
    fontSize: normalize(13),
    minHeight: normalize(80),
    textAlignVertical: 'top',
  },

  submitBtn: {
    paddingVertical: normalize(12),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
  },

  submitBtnText: {
    fontSize: normalize(13),
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ================= EMPTY STATE ================= */

  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: normalize(80),
  },

  emptyText: {
    fontSize: normalize(15),
    fontWeight: '600',
    color: '#64748b',
    marginTop: normalize(16),
  },
});
