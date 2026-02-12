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
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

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
    fetchStats();
  }, [apiClient]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/dashboard/stats');
      setStats(response.data || stats);
    } catch (error) {
      console.error('Fetch stats error:', error.message);
      Alert.alert('Error', 'Failed to load statistics');
    } finally {
      setLoading(false);
    }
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
        Alert.alert('Success', 'Bank created');
        setFormData(prev => ({ ...prev, bank: { bankName: '' } }));
      } else if (modalType === 'vendor' && formData.vendor.name && formData.vendor.bankId) {
        await apiClient.post('/super/vendor', { ...formData.vendor, bankId: parseInt(formData.vendor.bankId) });
        Alert.alert('Success', 'Vendor created');
        setFormData(prev => ({ ...prev, vendor: { bankId: '', name: '' } }));
      } else if (modalType === 'bankAdmin') {
        const data = { ...formData.bankAdmin, bankId: parseInt(formData.bankAdmin.bankId) };
        await apiClient.post('/super/bank-admins', data);
        Alert.alert('Success', 'Bank Admin created');
        setFormData(prev => ({ ...prev, bankAdmin: { bankId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' } }));
      } else if (modalType === 'vendorAdmin') {
        const data = { ...formData.vendorAdmin, vendorId: parseInt(formData.vendorAdmin.vendorId) };
        await apiClient.post('/super/vendor-admins', data);
        Alert.alert('Success', 'Vendor Admin created');
        setFormData(prev => ({ ...prev, vendorAdmin: { vendorId: '', firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '' } }));
      } else if (modalType === 'fos') {
        const data = { ...formData.fos, bankId: parseInt(formData.fos.bankId), vendorId: parseInt(formData.fos.vendorId) };
        await apiClient.post('/super/fos', data);
        Alert.alert('Success', 'Field Officer created');
        setFormData(prev => ({ ...prev, fos: { firstName: '', lastName: '', username: '', email: '', password: '', phone: '', location: '', organization: '', bankId: '', vendorId: '' } }));
      } else {
        Alert.alert('Error', 'Please fill all required fields');
        return;
      }

      closeModal();
      fetchStats();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create');
    }
  };

  const sendNotification = async () => {
    try {
      await apiClient.post('/notifications/broadcast', null, {
        params: {
          title: formData.notification.title,
          message: formData.notification.message,
        },
      });
      Alert.alert('Success', 'Notification sent');
      setFormData(prev => ({ ...prev, notification: { title: '', message: '' } }));
      closeModal();
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to send');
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
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Here's what's happening</Text>
          <Text style={styles.headerSubtitle}>System overview & management</Text>
        </View>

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
                icon="bank"
                color="#a855f7"
                isRow={true}
              />
              <StatCard
                label="Total Vendors"
                value={stats.totalVendors}
                icon="store"
                color="#f97316"
                isRow={true}
              />
              <StatCard
                label="Total Bank Admins"
                value={stats.totalBankAdmin}
                icon="account-tie"
                color="#ef4444"
                isRow={true}
              />
            </View>
            <View style={styles.statsRowRow}>
              <StatCard
                label="Vendor Admins"
                value={stats.totalVendorAdmin}
                icon="shield-account"
                color="#10b981"
                isRow={true}
              />
              <StatCard
                label="Field Executives"
                value={stats.totalFieldExecutives}
                icon="account-hard-hat"
                color="#3b82f6"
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
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollView: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  header: { marginBottom: 24 },
  headerTitle: { fontSize: 28, fontWeight: '700', color: '#0f172a', marginBottom: 6 },
  headerSubtitle: { fontSize: 14, color: '#64748b' },
  loadingContainer: { height: 200, justifyContent: 'center', alignItems: 'center' },
  statsGrid: { marginBottom: 24, paddingVertical: 15 },
  statsRowColumn: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  statsRowRow: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  statCard: { flex: 1, minWidth: '31%', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 12, minHeight: 90, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 },
  statCardContent: { flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'flex-start' },
  statCardContentRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' },
  statInfo: { marginBottom: 1, flex: 1 },
  statLabel: { fontSize: 9, fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: '#fff', padding: 4, marginBottom: 20, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#2563eb' },
  tabBtnText: { fontSize: 13, fontWeight: '500', color: '#64748b', textAlign: 'center' },
  tabBtnTextActive: { color: '#fff', fontWeight: '600' },
  tabContent: { marginBottom: 20 },
  overviewSection: { gap: 12 },
  setupSection: { gap: 10 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  listLabel: { fontSize: 14, color: '#334155', marginBottom: 8 },
  badgeGreen: { backgroundColor: '#dcfce7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#16a34a' },
  entityCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  entityIconBox: { width: 48, height: 48, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  entityInfo: { flex: 1 },
  entityTitle: { fontSize: 14, fontWeight: '600', color: '#0f172a', marginBottom: 2 },
  entitySubtitle: { fontSize: 12, color: '#64748b' },
  broadcastHeader: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  broadcastIconBox: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#2563eb', justifyContent: 'center', alignItems: 'center' },
  broadcastTitle: { fontSize: 16, fontWeight: '600', color: '#0f172a', marginBottom: 2 },
  broadcastSubtitle: { fontSize: 12, color: '#64748b' },
  fieldLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', textTransform: 'uppercase', marginBottom: 6, marginTop: 12 },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#0f172a', backgroundColor: '#f8fafc', marginBottom: 12 },
  textArea: { minHeight: 100, textAlignVertical: 'top' },
  sendBtn: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 16 },
  sendBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'flex-end' },
  modalBackdrop: { flex: 1 },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, minHeight: 'auto' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  modalTitle: { fontSize: 18, fontWeight: '600', color: '#0f172a', flex: 1 },
  modalFormScroll: { paddingHorizontal: 16, paddingVertical: 12 },
  modalFooter: { paddingHorizontal: 16, paddingVertical: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb', backgroundColor: '#fff' },
  submitBtn: { backgroundColor: '#2563eb', borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  submitBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});