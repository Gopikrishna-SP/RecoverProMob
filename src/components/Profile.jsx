import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE = 'http://localhost:8080/api/profile';

export default function Profile() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    organization: '',
    roles: [],
    enabled: false,
  });

  const [editData, setEditData] = useState(profileData);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = await AsyncStorage.getItem('token') || 
                   await AsyncStorage.getItem('authToken');

      const response = await axios.get(API_BASE, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setProfileData({
        ...response.data,
        roles: Array.isArray(response.data.roles) ? response.data.roles : [],
      });
      setEditData({
        ...response.data,
        roles: Array.isArray(response.data.roles) ? response.data.roles : [],
      });
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token') || 
                   await AsyncStorage.getItem('authToken');

      const payload = {
        firstName: editData.firstName,
        lastName: editData.lastName,
        email: editData.email,
        phone: editData.phone,
        location: editData.location,
        organization: editData.organization,
      };

      await axios.put(API_BASE, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setProfileData(editData);
      setIsEditing(false);
      setError(null);
      Alert.alert('Success', 'Profile updated');
    } catch (err) {
      setError(err.message);
      console.error('Save error:', err);
    } finally {
      setLoading(false);
    }
  };

  const roleDisplay =
    profileData.roles?.length > 0
      ? profileData.roles[0].replace('ROLE_', '').replace(/_/g, ' ')
      : 'User';

  const initials = `${profileData.firstName?.charAt(0) || 'U'}${profileData.lastName?.charAt(0) || 'S'}`.toUpperCase();

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setIsModalOpen(true)}
      >
        <View style={styles.avatar}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>
            {profileData.firstName} {profileData.lastName}
          </Text>
          <Text style={styles.role}>{roleDisplay}</Text>
        </View>
        <Icon name="chevron-down" size={18} color="#94a3b8" />
      </TouchableOpacity>

      <Modal
        visible={isModalOpen}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {loading && !isEditing ? (
              <ActivityIndicator size="large" color="#2563eb" />
            ) : error ? (
              <Text style={styles.errorMsg}>{error}</Text>
            ) : !isEditing ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={() => setIsModalOpen(false)}
                >
                  <Icon name="close" size={20} color="#0f172a" />
                </TouchableOpacity>

                <View style={styles.profileSection}>
                  <View style={styles.largeAvatar}>
                    <Text style={styles.largeInitials}>{initials}</Text>
                  </View>
                  <View style={styles.profileDetails}>
                    <Text style={styles.largeName}>
                      {profileData.firstName} {profileData.lastName}
                    </Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {profileData.enabled ? 'Active' : 'Inactive'}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={styles.infoGroup}>
                  <Text style={styles.infoLabel}>Role</Text>
                  <View style={styles.infoValue}>
                    <Icon name="shield" size={14} color="#2563eb" />
                    <Text style={styles.infoText}>{roleDisplay}</Text>
                  </View>
                </View>

                <View style={styles.infoGroup}>
                  <Text style={styles.infoLabel}>Email</Text>
                  <View style={styles.infoValue}>
                    <Icon name="email" size={14} color="#2563eb" />
                    <Text style={styles.infoText}>{profileData.email}</Text>
                  </View>
                </View>

                <View style={styles.infoGroup}>
                  <Text style={styles.infoLabel}>Phone</Text>
                  <View style={styles.infoValue}>
                    <Icon name="phone" size={14} color="#2563eb" />
                    <Text style={styles.infoText}>{profileData.phone}</Text>
                  </View>
                </View>

                <View style={styles.infoGroup}>
                  <Text style={styles.infoLabel}>Location</Text>
                  <View style={styles.infoValue}>
                    <Icon name="map-marker" size={14} color="#2563eb" />
                    <Text style={styles.infoText}>{profileData.location}</Text>
                  </View>
                </View>

                <View style={styles.infoGroup}>
                  <Text style={styles.infoLabel}>Organization</Text>
                  <View style={styles.infoValue}>
                    <Icon name="building" size={14} color="#2563eb" />
                    <Text style={styles.infoText}>{profileData.organization}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => setIsEditing(true)}
                >
                  <Icon name="pencil" size={16} color="#fff" />
                  <Text style={styles.editBtnText}>Edit Profile</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {error && <Text style={styles.errorMsg}>{error}</Text>}

                <Text style={styles.fieldLabel}>First Name</Text>
                <TextInput
                  style={styles.input}
                  value={editData.firstName}
                  onChangeText={(text) =>
                    setEditData({ ...editData, firstName: text })
                  }
                  placeholder="First Name"
                />

                <Text style={styles.fieldLabel}>Last Name</Text>
                <TextInput
                  style={styles.input}
                  value={editData.lastName}
                  onChangeText={(text) =>
                    setEditData({ ...editData, lastName: text })
                  }
                  placeholder="Last Name"
                />

                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={editData.email}
                  onChangeText={(text) =>
                    setEditData({ ...editData, email: text })
                  }
                  placeholder="Email"
                  keyboardType="email-address"
                />

                <Text style={styles.fieldLabel}>Phone</Text>
                <TextInput
                  style={styles.input}
                  value={editData.phone}
                  onChangeText={(text) =>
                    setEditData({ ...editData, phone: text })
                  }
                  placeholder="Phone"
                  keyboardType="phone-pad"
                />

                <Text style={styles.fieldLabel}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={editData.location}
                  onChangeText={(text) =>
                    setEditData({ ...editData, location: text })
                  }
                  placeholder="Location"
                />

                <Text style={styles.fieldLabel}>Organization</Text>
                <TextInput
                  style={styles.input}
                  value={editData.organization}
                  onChangeText={(text) =>
                    setEditData({ ...editData, organization: text })
                  }
                  placeholder="Organization"
                />

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={handleSave}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <>
                        <Icon name="content-save" size={16} color="#fff" />
                        <Text style={styles.saveBtnText}>Save</Text>
                      </>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => {
                      setIsEditing(false);
                      setEditData(profileData);
                    }}
                    disabled={loading}
                  >
                    <Icon name="close" size={16} color="#dc2626" />
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00A550',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  info: {
    minWidth: 0,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  role: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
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
    padding: 24,
    width: '90%',
    maxHeight: '80%',
  },
  closeBtn: {
    alignSelf: 'flex-end',
    padding: 8,
    marginBottom: 16,
  },
  profileSection: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  largeAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00A550',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  largeInitials: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  profileDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  largeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#16a34a',
  },
  infoGroup: {
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  infoValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 13,
    color: '#334155',
  },
  editBtn: {
    flexDirection: 'row',
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  editBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    marginBottom: 6,
    marginTop: 12,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0f172a',
    backgroundColor: '#f8fafc',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#fee2e2',
    paddingVertical: 10,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  cancelBtnText: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 12,
  },
  errorMsg: {
    color: '#dc2626',
    fontSize: 12,
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 6,
  },
});