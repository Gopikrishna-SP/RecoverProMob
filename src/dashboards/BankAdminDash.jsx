import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  TextInput,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAuth } from '../context/AuthContext';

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
  container: { flex: 1, backgroundColor: '#f8fafc' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, paddingBottom: 32 },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#0f172a' },

  // Metrics Grid
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
  metric: { flex: 1, minWidth: '48%', backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  metricLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', marginBottom: 8 },
  metricValue: { fontSize: 14, fontWeight: '700', color: '#0f172a' },

  // Pending Card
  pendingCard: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#fecaca', padding: 16, marginBottom: 20 },
  pendingHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  pendingTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  pendingAmount: { fontSize: 16, fontWeight: '700', color: '#dc2626' },
  pendingInfo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: '#fef3c7', borderRadius: 8 },
  pendingText: { fontSize: 12, color: '#0f172a', fontWeight: '500' },
  openButton: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  openButtonText: { fontSize: 14, fontWeight: '600', color: '#fff' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, height: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },

  // List
  listContainer: { padding: 12 },
  collectionItem: { backgroundColor: '#f8fafc', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', padding: 12, marginBottom: 12 },
  itemInfo: { marginBottom: 10 },
  loanNumber: { fontSize: 13, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  itemDetails: { gap: 4 },
  detailText: { fontSize: 11, color: '#64748b' },
  amountBox: { marginBottom: 10, paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#f0fdf4', borderRadius: 6 },
  amount: { fontSize: 14, fontWeight: '700', color: '#16a34a', textAlign: 'center' },

  // Buttons
  actionButtons: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 6, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
  approveBtn: { backgroundColor: '#2563eb' },
  rejectBtn: { backgroundColor: '#fee2e2', borderWidth: 1, borderColor: '#fecaca' },
  btnText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  // Rejection Input
  reasonInputSection: { gap: 8 },
  reasonInput: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 8, fontSize: 12, minHeight: 60 },
  submitBtn: { paddingVertical: 10, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  submitBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },

  // Empty State
  emptyContainer: { justifyContent: 'center', alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#64748b', marginTop: 12 },
});