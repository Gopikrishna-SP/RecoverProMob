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
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import logger from '../utils/logger';
import { getErrorMessage } from '../utils/errorHandler';

const { width } = Dimensions.get('screen');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

export default function SuperAdminDash() {
  const { apiClient } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState({
    totalBanks: 0,
    totalVendors: 0,
    totalBankAdmin: 0,
    totalVendorAdmin: 0,
    totalFieldExecutives: 0,
    activeVendors: [],
    activeBanks: [],
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(null);

  const [formData, setFormData] = useState({
    bank: { bankName: '' },
    vendor: { bankId: '', name: '' },
    bankAdmin: { bankId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' },
    vendorAdmin: { vendorId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' },
    fos: { firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '', bankId: '', vendorId: '' },
    notification: { title: '', message: '' },
  });

  useEffect(() => {
    if (apiClient) {
      fetchStats();
    }
  }, [apiClient]);

  const fetchStats = async () => {
    let isMounted = true;
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/dashboard/stats');
      
      if (isMounted && response && response.data) {
        setStats({
          totalBanks: response.data.totalBanks || 0,
          totalVendors: response.data.totalVendors || 0,
          totalBankAdmin: response.data.totalBankAdmin || 0,
          totalVendorAdmin: response.data.totalVendorAdmin || 0,
          totalFieldExecutives: response.data.totalFieldExecutives || 0,
          activeVendors: Array.isArray(response.data.activeVendors) ? response.data.activeVendors : [],
          activeBanks: Array.isArray(response.data.activeBanks) ? response.data.activeBanks : [],
        });
      }
    } catch (error) {
      if (isMounted) {
        const userMessage = getErrorMessage(error);
        logger.error('Fetch stats error', { message: error.message });
        Alert.alert('Error', userMessage);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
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
      if (modalType === 'bank' && formData.bank.bankName) {
        await apiClient.post('/super/banks', formData.bank);
        Alert.alert('Success', 'Bank created successfully');
        setFormData(prev => ({ ...prev, bank: { bankName: '' } }));
      } else if (modalType === 'vendor' && formData.vendor.name && formData.vendor.bankId) {
        await apiClient.post('/super/vendor', { ...formData.vendor, bankId: parseInt(formData.vendor.bankId) });
        Alert.alert('Success', 'Vendor created successfully');
        setFormData(prev => ({ ...prev, vendor: { bankId: '', name: '' } }));
      } else if (modalType === 'bankAdmin') {
        const data = { ...formData.bankAdmin, bankId: parseInt(formData.bankAdmin.bankId) };
        await apiClient.post('/super/bank-admins', data);
        Alert.alert('Success', 'Bank Admin created successfully');
        setFormData(prev => ({ ...prev, bankAdmin: { bankId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' } }));
      } else if (modalType === 'vendorAdmin') {
        const data = { ...formData.vendorAdmin, vendorId: parseInt(formData.vendorAdmin.vendorId) };
        await apiClient.post('/super/vendor-admins', data);
        Alert.alert('Success', 'Vendor Admin created successfully');
        setFormData(prev => ({ ...prev, vendorAdmin: { vendorId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' } }));
      } else if (modalType === 'fos') {
        const data = { ...formData.fos, bankId: parseInt(formData.fos.bankId), vendorId: parseInt(formData.fos.vendorId) };
        await apiClient.post('/super/fos', data);
        Alert.alert('Success', 'Field Officer created successfully');
        setFormData(prev => ({ ...prev, fos: { firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '', bankId: '', vendorId: '' } }));
      } else {
        Alert.alert('Error', 'Please fill all required fields');
        return;
      }

      closeModal();
      fetchStats();
    } catch (error) {
      const userMessage = getErrorMessage(error);
      logger.error('Create entity error', { message: error.message });
      Alert.alert('Error', userMessage);
    }
  };

  const sendNotification = async () => {
    if (!formData.notification.title || !formData.notification.message) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    try {
      await apiClient.post('/notifications/broadcast', null, {
        params: {
          title: formData.notification.title,
          message: formData.notification.message,
        },
      });
      Alert.alert('Success', 'Notification sent to all users');
      setFormData(prev => ({ ...prev, notification: { title: '', message: '' } }));
      closeModal();
    } catch (error) {
      const userMessage = getErrorMessage(error);
      logger.error('Send notification error', { message: error.message });
      Alert.alert('Error', userMessage);
    }
  };

  const StatCard = ({ label, value, icon, color, isRow }) => {
    const colorMap = {
      '#a855f7': { bg: '#faf5ff', icon: '#a855f7' },
      '#f97316': { bg: '#fffbf0', icon: '#f97316' },
      '#ef4444': { bg: '#fef2f2', icon: '#ef4444' },
      '#10b981': { bg: '#f0fdf4', icon: '#10b981' },
      '#3b82f6': { bg: '#eff6ff', icon: '#3b82f6' },
      '#8b5cf6': { bg: '#faf5ff', icon: '#8b5cf6' },
      '#06b6d4': { bg: '#ecf8fa', icon: '#06b6d4' },
    };

    const colorScheme = colorMap[color] || { bg: '#f8fafc', icon: '#6b7280' };

    return (
      <View style={[styles.statCard, { backgroundColor: colorScheme.bg }]}>
        <View style={isRow ? styles.statCardContentRow : styles.statCardContent}>
          <View style={styles.statInfo}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
          </View>
          <View style={[styles.statIcon, { backgroundColor: colorScheme.icon }]}>
            <Icon name={icon} size={24} color="#fff" />
          </View>
        </View>
      </View>
    );
  };

  const EntityCard = ({ title, subtitle, icon, color, onPress }) => (
    <TouchableOpacity style={styles.entityCard} onPress={onPress}>
      <View style={[styles.entityIconBox, { backgroundColor: color }]}>
        <Icon name={icon} size={20} color="#fff" />
      </View>
      <View style={styles.entityInfo}>
        <Text style={styles.entityTitle}>{title}</Text>
        <Text style={styles.entitySubtitle}>{subtitle}</Text>
      </View>
      <Icon name="chevron-right" size={20} color="#cbd5e1" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563eb" />
          </View>
        ) : (
          <View style={styles.statsGrid}>
            <View style={styles.statsRowColumn}>
              <StatCard
                label="Total Banks"
                value={stats.totalBanks}
                isRow={true}
              />
              <StatCard
                label="Total Vendors"
                value={stats.totalVendors}
                isRow={true}
              />
              <StatCard
                label="Total Bank Admins"
                value={stats.totalBankAdmin}
                isRow={true}
              />
            </View>
            <View style={styles.statsRowRow}>
              <StatCard
                label="Vendor Admins"
                value={stats.totalVendorAdmin}
                isRow={true}
              />
              <StatCard
                label="Field Executives"
                value={stats.totalFieldExecutives}
                isRow={true}
              />
            </View>
          </View>
        )}

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'setup' && styles.tabBtnActive]}
            onPress={() => setActiveTab('setup')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'setup' && styles.tabBtnTextActive]}>
              Setup
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'broadcast' && styles.tabBtnActive]}
            onPress={() => setActiveTab('broadcast')}
          >
            <Text style={[styles.tabBtnText, activeTab === 'broadcast' && styles.tabBtnTextActive]}>
              Broadcast
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            <View style={styles.overviewSection}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Active Vendors</Text>
                  <View style={styles.badgeGreen}>
                    <Text style={styles.badgeText}>{stats.activeVendors?.length || 0}</Text>
                  </View>
                </View>
                {stats.activeVendors && stats.activeVendors.length > 0 ? (
                  stats.activeVendors.map((vendor, idx) => (
                    <Text key={idx} style={styles.listLabel}>
                        {vendor}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.listLabel}>No vendors</Text>
                )}
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>Active Banks</Text>
                  <View style={styles.badgeGreen}>
                    <Text style={styles.badgeText}>{stats.activeBanks?.length || 0}</Text>
                  </View>
                </View>
                {stats.activeBanks && stats.activeBanks.length > 0 ? (
                  stats.activeBanks.map((bank, idx) => (
                    <Text key={idx} style={styles.listLabel}>
                        {bank}
                    </Text>
                  ))
                ) : (
                  <Text style={styles.listLabel}>No banks</Text>
                )}
              </View>
            </View>
          </View>
        )}

        {activeTab === 'setup' && (
          <View style={styles.tabContent}>
            <View style={styles.setupSection}>
              <EntityCard
                title="Create Bank"
                subtitle="Add new bank to system"
                icon="bank-plus"
                color="#a855f7"
                onPress={() => openModal('bank')}
              />
              <EntityCard
                title="Create Vendor"
                subtitle="Add vendor for bank"
                icon="store-plus"
                color="#f97316"
                onPress={() => openModal('vendor')}
              />
              <EntityCard
                title="Add Bank Admin"
                subtitle="Assign bank administrator"
                icon="account-plus-outline"
                color="#ef4444"
                onPress={() => openModal('bankAdmin')}
              />
              <EntityCard
                title="Add Vendor Admin"
                subtitle="Assign vendor administrator"
                icon="shield-plus-outline"
                color="#10b981"
                onPress={() => openModal('vendorAdmin')}
              />
              <EntityCard
                title="Create Field Officer"
                subtitle="Add field executive user"
                icon="hard-hat"
                color="#3b82f6"
                onPress={() => openModal('fos')}
              />
            </View>
          </View>
        )}

        {activeTab === 'broadcast' && (
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.tabContent}
          >
            <View style={styles.card}>
              <View style={styles.broadcastHeader}>
                <View style={styles.broadcastIconBox}>
                  <Icon name="send" size={20} color="#fff" />
                </View>
                <View>
                  <Text style={styles.broadcastTitle}>Send Notification</Text>
                  <Text style={styles.broadcastSubtitle}>Message to all users</Text>
                </View>
              </View>

              {[
                { key: 'title', label: 'Title', placeholder: 'Notification title' },
                { key: 'message', label: 'Message', placeholder: 'Notification message', multiline: true, numberOfLines: 4 },
              ].map((field) => (
                <View key={field.key}>
                  <Text style={styles.fieldLabel}>{field.label}</Text>
                  <TextInput
                    style={[styles.input, field.multiline && styles.textArea]}
                    placeholder={field.placeholder}
                    placeholderTextColor="#94a3b8"
                    value={formData.notification[field.key]}
                    onChangeText={(text) => handleInputChange('notification', field.key, text)}
                    multiline={field.multiline}
                    numberOfLines={field.numberOfLines}
                  />
                </View>
              ))}

              <TouchableOpacity style={styles.sendBtn} onPress={sendNotification}>
                <Icon name="send" size={16} color="#fff" />
                <Text style={styles.sendBtnText}>Send</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        )}
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent={true} onRequestClose={closeModal}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={closeModal} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalType === 'bank' && 'Create Bank'}
                {modalType === 'vendor' && 'Create Vendor'}
                {modalType === 'bankAdmin' && 'Create Bank Admin'}
                {modalType === 'vendorAdmin' && 'Create Vendor Admin'}
                {modalType === 'fos' && 'Create Field Officer'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Icon name="close" size={24} color="#0f172a" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalFormScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {modalType === 'bank' && <TextInput style={styles.input} placeholder="Bank name" value={formData.bank.bankName} onChangeText={(text) => handleInputChange('bank', 'bankName', text)} placeholderTextColor="#94a3b8" />}
              {modalType === 'vendor' && (<><TextInput style={styles.input} placeholder="Bank ID" keyboardType="numeric" value={formData.vendor.bankId} onChangeText={(text) => handleInputChange('vendor', 'bankId', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Vendor name" value={formData.vendor.name} onChangeText={(text) => handleInputChange('vendor', 'name', text)} placeholderTextColor="#94a3b8" /></>)}
              {modalType === 'bankAdmin' && (<><TextInput style={styles.input} placeholder="Bank ID" keyboardType="numeric" value={formData.bankAdmin.bankId} onChangeText={(text) => handleInputChange('bankAdmin', 'bankId', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="First Name" value={formData.bankAdmin.firstName} onChangeText={(text) => handleInputChange('bankAdmin', 'firstName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Last Name" value={formData.bankAdmin.lastName} onChangeText={(text) => handleInputChange('bankAdmin', 'lastName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Username" value={formData.bankAdmin.username} onChangeText={(text) => handleInputChange('bankAdmin', 'username', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Email" keyboardType="email-address" value={formData.bankAdmin.email} onChangeText={(text) => handleInputChange('bankAdmin', 'email', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Password" secureTextEntry value={formData.bankAdmin.password} onChangeText={(text) => handleInputChange('bankAdmin', 'password', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Phone" value={formData.bankAdmin.phone} onChangeText={(text) => handleInputChange('bankAdmin', 'phone', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Location" value={formData.bankAdmin.location} onChangeText={(text) => handleInputChange('bankAdmin', 'location', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Organization" value={formData.bankAdmin.organization} onChangeText={(text) => handleInputChange('bankAdmin', 'organization', text)} placeholderTextColor="#94a3b8" /></>)}
              {modalType === 'vendorAdmin' && (<><TextInput style={styles.input} placeholder="Vendor ID" keyboardType="numeric" value={formData.vendorAdmin.vendorId} onChangeText={(text) => handleInputChange('vendorAdmin', 'vendorId', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="First Name" value={formData.vendorAdmin.firstName} onChangeText={(text) => handleInputChange('vendorAdmin', 'firstName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Last Name" value={formData.vendorAdmin.lastName} onChangeText={(text) => handleInputChange('vendorAdmin', 'lastName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Username" value={formData.vendorAdmin.username} onChangeText={(text) => handleInputChange('vendorAdmin', 'username', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Email" keyboardType="email-address" value={formData.vendorAdmin.email} onChangeText={(text) => handleInputChange('vendorAdmin', 'email', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Password" secureTextEntry value={formData.vendorAdmin.password} onChangeText={(text) => handleInputChange('vendorAdmin', 'password', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Phone" value={formData.vendorAdmin.phone} onChangeText={(text) => handleInputChange('vendorAdmin', 'phone', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Location" value={formData.vendorAdmin.location} onChangeText={(text) => handleInputChange('vendorAdmin', 'location', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Organization" value={formData.vendorAdmin.organization} onChangeText={(text) => handleInputChange('vendorAdmin', 'organization', text)} placeholderTextColor="#94a3b8" /></>)}
              {modalType === 'fos' && (<><TextInput style={styles.input} placeholder="First Name" value={formData.fos.firstName} onChangeText={(text) => handleInputChange('fos', 'firstName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Last Name" value={formData.fos.lastName} onChangeText={(text) => handleInputChange('fos', 'lastName', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Username" value={formData.fos.username} onChangeText={(text) => handleInputChange('fos', 'username', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Email" keyboardType="email-address" value={formData.fos.email} onChangeText={(text) => handleInputChange('fos', 'email', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Password" secureTextEntry value={formData.fos.password} onChangeText={(text) => handleInputChange('fos', 'password', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Phone" value={formData.fos.phone} onChangeText={(text) => handleInputChange('fos', 'phone', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Location" value={formData.fos.location} onChangeText={(text) => handleInputChange('fos', 'location', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Organization" value={formData.fos.organization} onChangeText={(text) => handleInputChange('fos', 'organization', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Bank ID" keyboardType="numeric" value={formData.fos.bankId} onChangeText={(text) => handleInputChange('fos', 'bankId', text)} placeholderTextColor="#94a3b8" /><TextInput style={styles.input} placeholder="Vendor ID" keyboardType="numeric" value={formData.fos.vendorId} onChangeText={(text) => handleInputChange('fos', 'vendorId', text)} placeholderTextColor="#94a3b8" /></>)}
              <View style={{ height: 0 }} />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.submitBtn} onPress={() => { createEntity(); Keyboard.dismiss(); }}>
                <Text style={styles.submitBtnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },

  scrollView: {
    flex: 1,
    paddingHorizontal: normalize(20),
    paddingTop: normalize(24),
  },

  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: normalize(48),
  },

  /* ================= STATS ================= */

  statsGrid: {
    marginBottom: normalize(28),
  },

  statsRowColumn: {
    flexDirection: 'row',
    gap: normalize(16),
    marginBottom: normalize(16),
  },

  statsRowRow: {
    flexDirection: 'row',
    gap: normalize(16),
  },

  statCard: {
    flex: 1,
    borderRadius: normalize(20),
    paddingVertical: normalize(22),
    paddingHorizontal: normalize(18),

    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 4,
  },

  statCardContentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  statCardContent: {},

  statInfo: {
    flex: 1,
  },

  statLabel: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: normalize(6),
  },

  statValue: {
    fontSize: normalize(28),
    fontWeight: '800',
    color: '#0f172a',
  },

  statIcon: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ================= TABS ================= */

  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: normalize(18),
    padding: normalize(6),
    marginBottom: normalize(28),

    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 2,
  },

  tabBtn: {
    flex: 1,
    paddingVertical: normalize(12),
    borderRadius: normalize(14),
  },

  tabBtnActive: {
    backgroundColor: '#2563eb',
  },

  tabBtnText: {
    fontSize: normalize(14),
    fontWeight: '600',
    textAlign: 'center',
    color: '#64748b',
  },

  tabBtnTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },

  tabContent: {
    marginBottom: normalize(40),
  },

  /* ================= GENERIC CARD ================= */

  card: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(22),
    padding: normalize(22),
    marginBottom: normalize(18),

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: normalize(16),
  },

  cardTitle: {
    fontSize: normalize(16),
    fontWeight: '800',
    color: '#0f172a',
  },

  listLabel: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#475569',
    marginBottom: normalize(10),
  },

  badgeGreen: {
    backgroundColor: '#059669',
    paddingHorizontal: normalize(12),
    paddingVertical: normalize(6),
    borderRadius: normalize(10),
  },

  badgeText: {
    fontSize: normalize(12),
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ================= ENTITY CARDS ================= */

  entityCard: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(20),
    padding: normalize(18),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: normalize(16),

    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 2,
  },

  entityIconBox: {
    width: normalize(48),
    height: normalize(48),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
  },

  entityInfo: {
    flex: 1,
    marginLeft: normalize(14),
  },

  entityTitle: {
    fontSize: normalize(15),
    fontWeight: '700',
    color: '#0f172a',
  },

  entitySubtitle: {
    fontSize: normalize(13),
    color: '#64748b',
    marginTop: normalize(4),
  },

  /* ================= BROADCAST ================= */

  broadcastHeader: {
    flexDirection: 'row',
    gap: normalize(14),
    marginBottom: normalize(20),
    alignItems: 'center',
  },

  broadcastIconBox: {
    width: normalize(48),
    height: normalize(48),
    borderRadius: normalize(14),
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },

  broadcastTitle: {
    fontSize: normalize(16),
    fontWeight: '800',
    color: '#0f172a',
  },

  broadcastSubtitle: {
    fontSize: normalize(13),
    color: '#64748b',
    marginTop: normalize(4),
  },

  fieldLabel: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: normalize(8),
    marginTop: normalize(16),
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: normalize(16),
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(14),
    fontSize: normalize(15),
    color: '#0f172a',
    backgroundColor: '#ffffff',
  },

  textArea: {
    minHeight: normalize(120),
    textAlignVertical: 'top',
  },

  sendBtn: {
    backgroundColor: '#059669',
    borderRadius: normalize(18),
    paddingVertical: normalize(16),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: normalize(8),
    marginTop: normalize(22),

    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 4,
  },

  sendBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: normalize(15),
  },

  /* ================= MODAL ================= */

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },

  modalBackdrop: {
    flex: 1,
  },

  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: normalize(28),
    borderTopRightRadius: normalize(28),
    maxHeight: '92%',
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

  modalFormScroll: {
    paddingHorizontal: normalize(22),
    paddingVertical: normalize(18),
  },

  modalFooter: {
    paddingHorizontal: normalize(22),
    paddingVertical: normalize(20),
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },

  submitBtn: {
    backgroundColor: '#059669',
    borderRadius: normalize(20),
    paddingVertical: normalize(18),
    alignItems: 'center',

    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 14,
    elevation: 4,
  },

  submitBtnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: normalize(16),
  },

  overviewSection: {},
  setupSection: {},
});