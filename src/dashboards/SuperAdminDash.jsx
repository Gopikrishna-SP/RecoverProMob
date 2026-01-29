import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = 'http://192.168.1.14:8080/api';

export default function SuperAdminDash() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalBanks: 1,
    totalVendors: 1,
    totalBankAdmins: 1,
    totalVendorAdmins: 1,
    totalFO: 1,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null);

  const [formData, setFormData] = useState({
    bank: { bankName: '' },
    vendor: { bankId: '', name: '' },
    bankAdmin: {
      bankId: '',
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      phone: '',
      location: '',
      organization: '',
    },
    vendorAdmin: {
      vendorId: '',
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      phone: '',
      location: '',
      organization: '',
    },
    fo: {
      bankId: '',
      vendorId: '',
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      phone: '',
      location: '',
      organization: '',
    },
    notification: { title: '', message: '' },
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      const response = await axios.get(`${API_BASE}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(response.data);
    } catch (error) {
      console.error('Fetch stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (type) => {
    setModalType(type);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setModalType(null);
  };

  const handleInputChange = (category, field, value) => {
    setFormData(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: value },
    }));
  };

  const createEntity = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      
      if (modalType === 'bank') {
        await axios.post(`${API_BASE}/bank/create`, formData.bank, {
          headers: { Authorization: `Bearer ${token}` },
        });
        Alert.alert('Success', 'Bank created');
        setFormData(prev => ({ ...prev, bank: { bankName: '' } }));
      }
      
      closeModal();
      fetchStats();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create');
    }
  };

  const sendNotification = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      await axios.post(`${API_BASE}/broadcast/notify`, formData.notification, {
        headers: { Authorization: `Bearer ${token}` },
      });
      Alert.alert('Success', 'Notification sent');
      setFormData(prev => ({
        ...prev,
        notification: { title: '', message: '' },
      }));
      closeModal();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send');
    }
  };

  const StatCard = ({ label, value, icon, color }) => (
    <View style={[styles.statCard, { borderColor: color }]}>
      <View style={styles.statCardContent}>
        <View>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
        <View style={[styles.statIcon, { backgroundColor: color }]}>
          <Icon name={icon} size={24} color="#fff" />
        </View>
      </View>
    </View>
  );

  const EntityCard = ({ title, subtitle, icon, onPress }) => (
    <TouchableOpacity style={styles.entityCard} onPress={onPress}>
      <View>
        <Text style={styles.entityTitle}>{title}</Text>
        <Text style={styles.entitySubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.entityButton}>
        <Icon name="plus" size={20} color="#fff" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Here's what's happening</Text>
          <Text style={styles.headerSubtitle}>Operational overview of vendors, banks, and system users</Text>
        </View>

        {/* Stats Cards - 3 on top, 2 below centered */}
        {!loading && (
          <View style={styles.statsContainer}>
            {/* Row 1: 3 cards */}
            <View style={styles.statsRow1}>

              <StatCard
                label="Bank Admins"
                value={stats.totalBankAdmins}
                icon="account"
                color="#a855f7"
              />
              <StatCard
                label="Vendor Admins"
                value={stats.totalVendorAdmins}
                icon="account-multiple"
                color="#f97316"
              />
              <StatCard
                label="Field Executives"
                value={stats.totalFO}
                icon="account"
                color="#ef4444"
              />
            </View>

            {/* Row 2: 2 cards centered */}
            <View style={styles.statsRow2}>
              <StatCard
                label="Total Vendors"
                value={stats.totalVendors}
                icon="store"
                color="#3b82f6"
              />
              <StatCard
                label="Total Banks"
                value={stats.totalBanks}
                icon="bank"
                color="#10b981"
              />
              
            </View>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabs}>
          {['overview', 'setup', 'broadcast'].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tabBtn, activeTab === tab && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === tab && styles.tabBtnTextActive,
                ]}
              >
                {tab === 'overview' ? 'Overview' : tab === 'setup' ? 'Setup Entity' : 'Notifications'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            <View style={styles.overviewGrid}>
              <View style={styles.overviewCard}>
                <Text style={styles.overviewTitle}>Active Vendors</Text>
                <View style={styles.overviewItem}>
                  <Text style={styles.overviewLabel}>SNA</Text>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>Active</Text>
                  </View>
                </View>
              </View>

              <View style={styles.overviewCard}>
                <Text style={styles.overviewTitle}>Active Banks</Text>
                <View style={styles.overviewItem}>
                  <Text style={styles.overviewLabel}>Protium finance LTD</Text>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>Active</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Setup Entity Tab */}
        {activeTab === 'setup' && (
          <View style={styles.tabContent}>
            <View style={styles.entityGrid}>
              <EntityCard
                title="Create Vendor"
                subtitle="Register and setup new vendor"
                icon="store"
                onPress={() => openModal('vendor')}
              />
              <EntityCard
                title="Create Bank"
                subtitle="Add new bank to system"
                icon="bank"
                onPress={() => openModal('bank')}
              />
              <EntityCard
                title="Add Vendor Admin"
                subtitle="Create vendor administrator"
                icon="account-plus"
                onPress={() => openModal('vendorAdmin')}
              />
              <EntityCard
                title="Add Bank Admin"
                subtitle="Create bank administrator"
                icon="account-plus"
                onPress={() => openModal('bankAdmin')}
              />
              <EntityCard
                title="Create FOS"
                subtitle="Register field officer supervisor"
                icon="account-plus"
                onPress={() => openModal('fo')}
              />
            </View>
          </View>
        )}

        {/* Broadcast Tab */}
        {activeTab === 'broadcast' && (
          <View style={styles.tabContent}>
            <View style={styles.broadcastCard}>
              <View style={styles.broadcastHeader}>
                <View style={styles.broadcastIcon}>
                  <Icon name="bell" size={24} color="#fff" />
                </View>
                <Text style={styles.broadcastTitle}>Broadcast Notifications</Text>
              </View>

              <Text style={styles.inputLabel}>TITLE</Text>
              <TextInput
                style={styles.input}
                placeholder="Notification title"
                placeholderTextColor="#cbd5e1"
                value={formData.notification.title}
                onChangeText={(text) => handleInputChange('notification', 'title', text)}
              />

              <Text style={styles.inputLabel}>MESSAGE</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Broadcast message to all users"
                placeholderTextColor="#cbd5e1"
                multiline
                numberOfLines={4}
                value={formData.notification.message}
                onChangeText={(text) => handleInputChange('notification', 'message', text)}
              />

              <TouchableOpacity
                style={styles.sendBtn}
                onPress={sendNotification}
              >
                <Text style={styles.sendBtnText}>Send Notification</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.modalClose} onPress={closeModal}>
              <Icon name="close" size={24} color="#0f172a" />
            </TouchableOpacity>

            {modalType === 'bank' && (
              <View>
                <Text style={styles.modalTitle}>Create Bank</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Bank Name"
                  placeholderTextColor="#cbd5e1"
                  value={formData.bank.bankName}
                  onChangeText={(text) => handleInputChange('bank', 'bankName', text)}
                />
                <TouchableOpacity style={styles.submitBtn} onPress={createEntity}>
                  <Text style={styles.submitBtnText}>Create Bank</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsRow1: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  statsRow2: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    borderLeftWidth: 3,
  },
  statCardContent: {
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: 8,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 1,
  },
  tabBtnActive: {
    backgroundColor: '#2563eb',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
    textAlign: 'center',
  },
  tabBtnTextActive: {
    color: '#fff',
  },
  tabContent: {
    marginBottom: 24,
  },
  overviewGrid: {
    flexDirection: 'column',
    gap: 12,
  },
  overviewCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
  },
  overviewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 10,
  },
  overviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  overviewLabel: {
    fontSize: 13,
    color: '#334155',
  },
  activeBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  activeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  entityGrid: {
    gap: 12,
  },
  entityCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  entityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 2,
  },
  entitySubtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  entityButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  broadcastCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    padding: 20,
  },
  broadcastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  broadcastIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  broadcastTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  sendBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  sendBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalClose: {
    alignSelf: 'flex-end',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});