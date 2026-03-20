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
  View,
  Dimensions,
  PixelRatio
} from 'react-native';

import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { allocationService, caseAssignService } from '../context/Api';


const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const BASE_WIDTH = 375;

// Clamped scaling (stable across 320 → 414+)
const scale = (size) => {
  const scaled = (SCREEN_WIDTH / BASE_WIDTH) * size;
  return Math.min(Math.max(scaled, size * 0.9), size * 1.15);
};

const normalize = (size) =>
  Math.round(PixelRatio.roundToNearestPixel(scale(size)));

const spacing = (multiplier) =>
  normalize(8 * multiplier);

// Dynamic table height (responsive instead of fixed 350)
const TABLE_HEIGHT = Math.min(
  normalize(380),
  SCREEN_HEIGHT * 0.45
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  safeArea: {
    flex: 1,
  },

  header: {
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(2.5),
    backgroundColor: '#ffffff',
    borderBottomWidth: normalize(1),
    borderBottomColor: '#e5e7eb',
  },

  headerTitle: {
    fontSize: normalize(26),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: spacing(0.5),
  },

  headerSubtitle: {
    fontSize: normalize(13),
    color: '#64748b',
  },

  contentContainer: {
    flexGrow: 1,
    paddingBottom: spacing(10),
  },

  panelsContainer: {
    marginBottom: spacing(3),
    paddingHorizontal: spacing(2),
    paddingTop: spacing(2),
  },

  panel: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(16),
    padding: spacing(1),
    marginBottom: spacing(2.5),

  },

  panelTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing(1.5),
  },

  panelTitleText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#0f172a',
    flex: 1,
  },

  panelCount: {
    fontSize: normalize(12),
    color: '#64748b',
    fontWeight: '500',
  },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
    borderRadius: normalize(24),
    paddingHorizontal: spacing(1.5),
    marginBottom: spacing(1.5),
    minHeight: normalize(44),
  },

  searchInput: {
    flex: 1,
    paddingVertical: spacing(1),
    paddingLeft: spacing(1),
    color: '#334155',
    fontSize: normalize(13),
  },

  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(1),
    borderBottomWidth: normalize(1),
    borderBottomColor: '#cbd5e1',
  },

  tableHeaderCell: {
    flex: 1,
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  tableRow: {
    flexDirection: 'row',
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(1),
    borderBottomWidth: normalize(1),
    borderBottomColor: '#e5e7eb',
    minHeight: normalize(52),
  },

  tableRowSelected: {
    backgroundColor: '#eff6ff',
  },

  tableCell: {
    flex: 1,
    fontSize: normalize(12),
    color: '#334155',
  },

  copyableCell: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  copyableText: {
    fontSize: normalize(12),
    color: '#334155',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
    marginRight: spacing(0.5),
  },

  casesTableContainer: {
    backgroundColor: '#ffffff',
    borderWidth: normalize(1),
    borderColor: '#ffffff',
    borderRadius: normalize(8),
    overflow: 'hidden',
    marginBottom: spacing(1.5),
    height: TABLE_HEIGHT,
  },

  badge: {
    backgroundColor: '#eff6ff',
    paddingVertical: spacing(0.5),
    paddingHorizontal: spacing(1),
    borderRadius: normalize(999),
    minWidth: normalize(28),
    alignItems: 'center',
  },

  badgeText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#2563eb',
  },

  assignBtn: {
    backgroundColor: '#2563eb',
    minHeight: normalize(48),
    borderRadius: normalize(14),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing(1.5),
  },

  assignBtnDisabled: {
    opacity: 0.5,
  },

  assignBtnText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: spacing(0.5),
  },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing(4),
  },

  emptyIcon: {
    fontSize: normalize(40),
    marginBottom: spacing(1),
  },

  emptyText: {
    fontSize: normalize(13),
    color: '#94a3b8',
    fontWeight: '600',
  },

  emptyDesc: {
    fontSize: normalize(12),
    color: '#94a3b8',
    marginTop: spacing(0.5),
  },

  assignmentPanel: {
    backgroundColor: '#ffffff',
    borderWidth: normalize(1),
    borderColor: 'rgba(15,23,42,0.06)',
    borderRadius: normalize(16),
    padding: spacing(2),
    marginHorizontal: spacing(2),
    marginBottom: spacing(2.5),
  },

  userCard: {
    backgroundColor: '#f8fafc',
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
    borderRadius: normalize(14),
    padding: spacing(1.5),
    marginBottom: spacing(1.5),
  },

  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing(1.5),
    paddingBottom: spacing(1.5),
    borderBottomWidth: normalize(1),
    borderBottomColor: '#e5e7eb',
  },

  userName: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#0f172a',
  },

  userRole: {
    fontSize: normalize(12),
    color: '#64748b',
    marginTop: spacing(0.5),
  },

  assignmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing(1),
    paddingHorizontal: spacing(1),
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
  },

  assignmentName: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#0f172a',
  },

  assignmentId: {
    fontSize: normalize(11),
    color: '#64748b',
    marginTop: spacing(0.25),
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },

  removeBtn: {
    minWidth: normalize(40),
    minHeight: normalize(40),
    justifyContent: 'center',
    alignItems: 'center',
  },

  actionButtons: {
    flexDirection: 'row',
    marginTop: spacing(2),
    paddingHorizontal: spacing(2),
  },

  btn: {
    flex: 1,
    minHeight: normalize(52),
    borderRadius: normalize(14),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  btnPrimary: {
    backgroundColor: '#3b82f6',
    marginRight: spacing(1),
  },

  btnPrimaryText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: spacing(0.5),
  },

  btnSecondary: {
    backgroundColor: '#f8fafc',
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
    marginLeft: spacing(1),
  },

  btnSecondaryText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#64748b',
    marginLeft: spacing(0.5),
  },

  statBar: {
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    marginHorizontal: spacing(2),
    marginTop: spacing(1.5),
    marginBottom: spacing(8),
    backgroundColor: '#ffffff',
    borderRadius: normalize(14),
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  statItem: {
    alignItems: 'center',
  },

  statLabel: {
    fontSize: normalize(11),
    color: '#64748b',
  },

  statValue: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: '#0f172a',
    marginTop: spacing(0.5),
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing(2),
  },

  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(18),
    padding: spacing(3),
    width: '100%',
    maxWidth: normalize(420),
  },

  modalTitle: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: spacing(2),
  },

  modalMessage: {
    fontSize: normalize(14),
    color: '#334155',
    marginBottom: spacing(3),
    lineHeight: normalize(20),
  },

  modalButtons: {
    flexDirection: 'row',
  },

  successMessage: {
    backgroundColor: '#d1fae5',
    borderColor: '#6ee7b7',
    borderWidth: normalize(1),
    borderRadius: normalize(12),
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(1.25),
    marginHorizontal: spacing(2),
    marginTop: spacing(2),
    marginBottom: spacing(1.5),
    flexDirection: 'row',
    alignItems: 'center',
  },

  successText: {
    color: '#059669',
    fontSize: normalize(12),
    fontWeight: '500',
    marginLeft: spacing(0.75),
  },

  refreshButton: {
    position: 'absolute',
    bottom: spacing(3),
    right: spacing(3),
    backgroundColor: '#2563eb',
    borderRadius: normalize(28),
    width: normalize(56),
    height: normalize(56),
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(10) },
    shadowOpacity: 0.25,
    shadowRadius: normalize(20),
    elevation: 8,
  },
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
  // REPLACE THE ENTIRE confirmSubmit FUNCTION WITH THIS:

const confirmSubmit = async () => {
  setLoading(true);
  try {
    console.log('🚀 Starting batch assignment process...');
    let successCount = 0;
    let failedCount = 0;
    const failedUsers = [];

    // Submit assignments for each user
    for (const [userIdKey, cases] of Object.entries(assignments)) {
  const userId = Number(userIdKey);
      const allocationIds = cases.map(c => c.id);

      try {
        console.log(`📤 Assigning ${allocationIds.length} cases to user ${userId}...`);
        console.log(`   Allocation IDs: ${allocationIds.join(', ')}`);

        // ✅ FIXED: Pass both userId and allocationIds
        const response = await caseAssignService.assignCase(userId, allocationIds);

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
    <View style={styles.safeArea}>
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
                            <Icon name="delete-outline" size={14} color="#dc2626" />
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
    </View>
  );
}