import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Clipboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { allocationService, caseAssignService } from '../context/Api';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  safeArea: { flex: 1 },
  header: { paddingHorizontal: 16, paddingVertical: 20, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  headerSubtitle: { fontSize: 13, color: '#64748b' },
  contentContainer: { flexGrow: 1 },
  panelsContainer: { marginBottom: 24, paddingHorizontal: 16, paddingTop: 16 },
  panel: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 16, marginBottom: 16 },
  panelTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a', marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  panelTitleText: { fontSize: 14, fontWeight: '600', color: '#0f172a', flex: 1 },
  panelCount: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingHorizontal: 10, marginBottom: 12, height: 40 },
  searchInput: { flex: 1, paddingVertical: 8, paddingLeft: 8, color: '#334155', fontSize: 13 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f8fafc', paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 2, borderBottomColor: '#cbd5e1', gap: 8 },
  tableHeaderCell: { flex: 1, fontSize: 11, fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', gap: 8, minHeight: 52 },
  tableRowSelected: { backgroundColor: '#eff6ff' },
  tableCell: { flex: 1, fontSize: 11, color: '#334155' },
  copyableCell: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2 },
  copyableText: { fontSize: 11, color: '#334155', fontFamily: 'monospace', fontWeight: '600' },
  casesTableContainer: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, overflow: 'hidden', marginBottom: 12, height: 350 },
  badge: { backgroundColor: '#eff6ff', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 12, minWidth: 28, alignItems: 'center', marginLeft: 8 },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#2563eb' },
  assignBtn: { backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12, opacity: 1 },
  assignBtnDisabled: { opacity: 0.5 },
  assignBtnText: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { fontSize: 13, color: '#94a3b8', fontWeight: '600', marginBottom: 2 },
  emptyDesc: { fontSize: 12, color: '#94a3b8' },
  assignmentPanel: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 16, marginBottom: 16, marginHorizontal: 16 },
  userCard: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, marginBottom: 12 },
  userHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  userName: { fontSize: 14, fontWeight: '600', color: '#0f172a' },
  userRole: { fontSize: 11, color: '#64748b', marginTop: 2 },
  casesList: { gap: 8 },
  assignmentItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 8, backgroundColor: '#ffffff', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb' },
  assignmentInfo: { flex: 1 },
  assignmentName: { fontSize: 12, fontWeight: '500', color: '#0f172a' },
  assignmentId: { fontSize: 11, color: '#64748b', marginTop: 2, fontFamily: 'monospace', fontWeight: '600' },
  removeBtn: { padding: 6, marginLeft: 8 },
  actionButtons: { flexDirection: 'row', gap: 12, marginTop: 16, paddingHorizontal: 16 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  btnPrimary: { backgroundColor: '#3b82f6' },
  btnPrimaryText: { fontSize: 13, fontWeight: '600', color: '#ffffff' },
  btnSecondary: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb' },
  btnSecondaryText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  statBar: { paddingHorizontal: 16, paddingVertical: 12, marginBottom: 80, marginHorizontal: 16, marginTop: 12, backgroundColor: '#ffffff', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', flexDirection: 'row', justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 11, color: '#64748b' },
  statValue: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginTop: 2 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalContent: { backgroundColor: '#ffffff', borderRadius: 12, padding: 24, maxWidth: 400, width: '100%' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a', marginBottom: 16 },
  modalMessage: { fontSize: 14, color: '#334155', marginBottom: 24, lineHeight: 20 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  successMessage: { backgroundColor: '#d1fae5', borderColor: '#6ee7b7', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginHorizontal: 16, marginTop: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
  successText: { color: '#059669', fontSize: 12, fontWeight: '500' },
  refreshButton: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2563eb', borderRadius: 50, width: 56, height: 56, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  scrollableTableContent: { flexGrow: 1 },
});

export default function CaseAssignPage() {
  const [unassignedCases, setUnassignedCases] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [caseSearch, setCaseSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [assignments, setAssignments] = useState({});
  const [loading, setLoading] = useState(false);
  const [casesLoading, setCasesLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [showApiModal, setShowApiModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchUnassignedCases(), fetchUsers()]);
  };

  /**
   * Fetch ONLY unassigned allocations from backend
   * Try multiple endpoint options:
   * 1. GET /api/allocations (then filter on frontend)
   * 2. GET /api/allocations/unassigned 
   * 3. GET /api/allocations?status=UNASSIGNED
   */
  const fetchUnassignedCases = async () => {
    setCasesLoading(true);
    try {
      // ✅ Use allocationService instead of direct fetch
      const response = await allocationService.getAll();
      const data = response.data;
      console.log('✅ Total allocations fetched:', data.length);

      // Filter unassigned cases on frontend
      // Unassigned means: fieldExecutiveId is null OR status is UNASSIGNED
      const unassigned = data.filter(item => 
        !item.fieldExecutiveId || 
        item.status === 'UNASSIGNED' ||
        item.status === 'ACTIVE'
      );

      console.log('✅ Filtered unassigned cases:', unassigned.length);

      // Map API response to frontend format
      const formatted = unassigned.map(item => ({
        id: item.id,
        name: item.allocationData?.['CUSTOMER NAME'] || 'Unknown',
        loanNumber: item.loanNumber || 'N/A'
      }));

      setUnassignedCases(formatted);
      console.log('✅ Total unassigned cases displayed:', formatted.length);
    } catch (error) {
      console.error('❌ Error fetching unassigned cases:', error);
      Alert.alert('Error Loading Cases', error.message);
      setUnassignedCases([]);
    } finally {
      setCasesLoading(false);
    }
  };

  /**
   * Fetch all users/team members from backend
   * API Endpoint: GET /api/users
   * Returns all registered users
   */
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      // ✅ Use caseAssignService instead of direct fetch
      const response = await caseAssignService.getAllUsers();
      const data = response.data;
      console.log('✅ Users fetched:', data.length);
      setUsers(data);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      Alert.alert('Error Loading Users', error.message);
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  // Filter already assigned cases
  const assignedCaseIds = new Set(Object.values(assignments).flat().map(c => c.id));
  const filteredCases = unassignedCases
    .filter(c => !assignedCaseIds.has(c.id))
    .filter(c =>
      c.name.toLowerCase().includes(caseSearch.toLowerCase()) ||
      c.loanNumber?.toLowerCase().includes(caseSearch.toLowerCase())
    );

  // Filter users by search
  const filteredUsers = users.filter(u =>
    (u.fullName || u.name || '').toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(userSearch.toLowerCase())
  );

  const assignCase = () => {
    if (!selectedCase || !selectedUser) {
      Alert.alert('Validation Error', 'Please select both a case and a user');
      return;
    }

    const caseExists = assignments[selectedUser.id]?.some(c => c.id === selectedCase.id);
    if (caseExists) {
      Alert.alert('Duplicate', 'This case is already assigned to this user');
      return;
    }

    setAssignments(prev => ({
      ...prev,
      [selectedUser.id]: [...(prev[selectedUser.id] || []), selectedCase]
    }));
    setSelectedCase(null);
    console.log(`✅ Case ${selectedCase.id} staged for user ${selectedUser.id}`);
  };

  const removeAssignment = (userId, caseId) => {
    setAssignments(prev => ({
      ...prev,
      [userId]: prev[userId].filter(c => c.id !== caseId)
    }));
    console.log(`✅ Removed case ${caseId} from user ${userId}`);
  };

  const totalAssigned = Object.values(assignments).flat().length;
  const usersWithCases = Object.keys(assignments).filter(id => assignments[id]?.length > 0).length;

  const handleSubmit = () => {
    if (totalAssigned === 0) {
      Alert.alert('No Assignments', 'Please assign at least one case before submitting');
      return;
    }
    console.log(`📋 Submitting ${totalAssigned} assignments for ${usersWithCases} users`);
    setShowApiModal(true);
  };

  const handleClear = () => {
    setAssignments({});
    setSelectedCase(null);
    console.log('🔄 Cleared all assignments');
  };

  /**
   * Submit assignments to backend
   * API Endpoint: POST /api/manager/assign?userId={userId}
   * Body: List<Long> allocationIds
   * 
   * Backend will set:
   * - fieldExecutiveId = userId
   * - status = "ASSIGNED"
   * - assignedAt = timestamp
   */
  const confirmSubmit = async () => {
    setLoading(true);
    try {
      console.log('🚀 Starting batch assignment process...');
      let successCount = 0;
      let failedCount = 0;
      const failedUsers = [];

      // Submit assignments for each user
      for (const [userId, cases] of Object.entries(assignments)) {
        const allocationIds = cases.map(c => c.id);

        try {
          console.log(`📤 Assigning ${allocationIds.length} cases to user ${userId}...`);

          // ✅ Use caseAssignService instead of direct fetch
          const response = await caseAssignService.assignCase(userId);

          console.log(`✅ Success for user ${userId}:`, response.data?.message);
          successCount += allocationIds.length;
        } catch (error) {
          console.error(`❌ Failed to assign to user ${userId}:`, error.message);
          failedCount += allocationIds.length;
          failedUsers.push(userId);
        }
      }

      // Show result
      if (failedCount === 0) {
        setSuccessMessage(`✅ Successfully assigned ${successCount} case(s)!`);
        setTimeout(() => setSuccessMessage(''), 3000);
        Alert.alert(
          'Success',
          `All ${successCount} case(s) have been assigned successfully!`
        );
        console.log(`🎉 All assignments completed: ${successCount} cases`);
      } else {
        setSuccessMessage(`⚠️ Partial success: ${successCount} assigned, ${failedCount} failed`);
        setTimeout(() => setSuccessMessage(''), 3000);
        Alert.alert(
          'Partial Success',
          `Assigned: ${successCount} cases\nFailed: ${failedCount} cases`
        );
        console.warn(`⚠️ Partial completion: ${successCount} succeeded, ${failedCount} failed`);
      }

      // Clear staging
      setAssignments({});
      setSelectedCase(null);
      setShowApiModal(false);

      // Refresh unassigned cases list
      await fetchUnassignedCases();
    } catch (error) {
      console.error('❌ Critical error during submission:', error);
      Alert.alert('Submission Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (loanNumber) => {
    Clipboard.setString(loanNumber);
    if (Platform.OS === 'android') {
      ToastAndroid.show('✓ Loan # copied!', ToastAndroid.SHORT);
    } else {
      Alert.alert('Copied', `${loanNumber} copied to clipboard`);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Message */}
        {successMessage ? (
          <View style={styles.successMessage}>
            <Icon name="check-circle" size={16} color="#059669" />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        <View style={styles.panelsContainer}>
          {/* Available Cases Panel */}
          <View style={styles.panel}>
            <View style={styles.panelTitle}>
              <Icon name="file-document" size={16} color="#0f172a" />
              <Text style={styles.panelTitleText}>Unassigned Cases</Text>
              <Text style={styles.panelCount}>({filteredCases.length})</Text>
            </View>
            <View style={styles.searchBox}>
              <Icon name="magnify" size={16} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or loan #"
                placeholderTextColor="#cbd5e1"
                value={caseSearch}
                onChangeText={setCaseSearch}
              />
            </View>
            <View style={styles.casesTableContainer}>
              {casesLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#2563eb" />
                </View>
              ) : filteredCases.length > 0 ? (
                <>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Customer Name</Text>
                    <Text style={[styles.tableHeaderCell, { flex: 1.2 }]}>Loan #</Text>
                  </View>
                  <ScrollView 
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {filteredCases.map((item) => (
                      <TouchableOpacity
                        key={item.id.toString()}
                        style={[styles.tableRow, selectedCase?.id === item.id && styles.tableRowSelected]}
                        onPress={() => setSelectedCase(item)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.tableCell, { flex: 2 }]} numberOfLines={1}>{item.name}</Text>
                        <TouchableOpacity
                          style={[styles.tableCell, { flex: 1.2 }, styles.copyableCell]}
                          onPress={() => copyToClipboard(item.loanNumber)}
                          activeOpacity={0.6}
                        >
                          <Text style={styles.copyableText} numberOfLines={1}>{item.loanNumber}</Text>
                          <Icon name="content-copy" size={12} color="#2563eb" />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>✅</Text>
                  <Text style={styles.emptyText}>No Unassigned Cases</Text>
                  <Text style={styles.emptyDesc}>All cases have been assigned</Text>
                </View>
              )}
            </View>
          </View>

          {/* Team Members Panel */}
          <View style={styles.panel}>
            <View style={styles.panelTitle}>
              <Icon name="account-multiple" size={16} color="#0f172a" />
              <Text style={styles.panelTitleText}>Team Members</Text>
              <Text style={styles.panelCount}>({filteredUsers.length})</Text>
            </View>
            <View style={styles.searchBox}>
              <Icon name="magnify" size={16} color="#64748b" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search members..."
                placeholderTextColor="#cbd5e1"
                value={userSearch}
                onChangeText={setUserSearch}
              />
            </View>
            <View style={styles.casesTableContainer}>
              {usersLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#2563eb" />
                </View>
              ) : filteredUsers.length > 0 ? (
                <>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Name</Text>
                    <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Cases</Text>
                  </View>
                  <ScrollView 
                    showsVerticalScrollIndicator={true}
                    nestedScrollEnabled={true}
                  >
                    {filteredUsers.map((item) => (
                      <TouchableOpacity
                        key={item.id.toString()}
                        style={[styles.tableRow, selectedUser?.id === item.id && styles.tableRowSelected]}
                        onPress={() => setSelectedUser(item)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.tableCell, { flex: 2 }]} numberOfLines={1}>{item.fullName || item.name}</Text>
                        <View style={{ flex: 1, alignItems: 'flex-end', paddingRight: 8 }}>
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>{assignments[item.id]?.length || 0}</Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyIcon}>👥</Text>
                  <Text style={styles.emptyText}>No Members Found</Text>
                  <Text style={styles.emptyDesc}>Try adjusting your search</Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={[styles.assignBtn, (!selectedCase || !selectedUser) && styles.assignBtnDisabled]}
              onPress={assignCase}
              disabled={!selectedCase || !selectedUser}
              activeOpacity={0.8}
            >
              <Icon name="plus" size={16} color="#ffffff" />
              <Text style={styles.assignBtnText}>Assign Case</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Assignments Summary */}
        {usersWithCases > 0 && (
          <View style={styles.assignmentPanel}>
            <View style={styles.panelTitle}>
              <Icon name="check-circle" size={16} color="#0f172a" />
              <Text style={styles.panelTitleText}>Staged Assignments</Text>
            </View>
            <View>
              {users
                .filter(u => assignments[u.id]?.length > 0)
                .map(user => (
                  <View key={user.id} style={styles.userCard}>
                    <View style={styles.userHeader}>
                      <View>
                        <Text style={styles.userName}>{user.fullName || user.name}</Text>
                        <Text style={styles.userRole}>{user.email || 'N/A'}</Text>
                      </View>
                      <View style={styles.badge}>
                        <Text style={styles.badgeText}>{assignments[user.id]?.length}</Text>
                      </View>
                    </View>
                    <View style={styles.casesList}>
                      {assignments[user.id]?.map(caseItem => (
                        <View key={caseItem.id} style={styles.assignmentItem}>
                          <View style={styles.assignmentInfo}>
                            <Text style={styles.assignmentName}>{caseItem.name}</Text>
                            <TouchableOpacity
                              onPress={() => copyToClipboard(caseItem.loanNumber)}
                              activeOpacity={0.6}
                            >
                              <View style={styles.copyableCell}>
                                <Text style={styles.assignmentId}>{caseItem.loanNumber}</Text>
                                <Icon name="content-copy" size={11} color="#2563eb" />
                              </View>
                            </TouchableOpacity>
                          </View>
                          <TouchableOpacity
                            style={styles.removeBtn}
                            onPress={() => removeAssignment(user.id, caseItem.id)}
                            activeOpacity={0.7}
                          >
                            <Icon name="trash-2" size={14} color="#dc2626" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.btn, styles.btnPrimary, totalAssigned === 0 && { opacity: 0.5 }]}
            onPress={handleSubmit}
            disabled={totalAssigned === 0}
            activeOpacity={0.8}
          >
            <Icon name="check-circle" size={16} color="#ffffff" />
            <Text style={styles.btnPrimaryText}>Submit ({totalAssigned})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnSecondary]}
            onPress={handleClear}
            activeOpacity={0.8}
          >
            <Icon name="refresh" size={16} color="#64748b" />
            <Text style={styles.btnSecondaryText}>Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statBar}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Staged</Text>
            <Text style={styles.statValue}>{totalAssigned}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Users</Text>
            <Text style={styles.statValue}>{usersWithCases}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Available</Text>
            <Text style={styles.statValue}>{filteredCases.length}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal visible={showApiModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🔒 Confirm Assignment</Text>
            <Text style={styles.modalMessage}>
              Assign {totalAssigned} case(s) to {usersWithCases} team member(s)?
              {'\n\n'}
              This will update the backend database.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.btn, styles.btnSecondary, { flex: 0.5 }]}
                onPress={() => setShowApiModal(false)}
                disabled={loading}
              >
                <Text style={styles.btnSecondaryText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnPrimary, { flex: 1 }]}
                onPress={confirmSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Icon name="check" size={16} color="#ffffff" />
                )}
                <Text style={styles.btnPrimaryText}>{loading ? 'Submitting...' : 'Confirm'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Refresh Button */}
      <TouchableOpacity
        style={styles.refreshButton}
        onPress={fetchData}
        activeOpacity={0.8}
      >
        <Icon name="refresh" size={24} color="#ffffff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}