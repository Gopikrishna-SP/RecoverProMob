import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage({ navigation }) {
  const { user, logout, apiClient } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, [apiClient]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.get('/profile');
      console.log('Profile response:', response.data);

      const profileData = {
        id: response.data.id || user?.id || '',
        fullName: response.data.fullName || response.data.username || user?.username,
        username: response.data.username || user?.username,
        email: response.data.email || user?.email || '',
        phone: response.data.phone,
        role: response.data.role,
        roles: response.data.roles || user?.roles || [],
        createdAt: response.data.createdAt,
      };

      setProfile(profileData);
    } catch (err) {
      console.error('Error fetching profile:', err);

      let errorMsg = 'Failed to load profile';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);

      // Use auth context data as fallback
      setProfile({
        id: user?.id || '',
        fullName: user?.username,
        username: user?.username,
        email: user?.email || '',
        roles: user?.roles || [],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleChangePassword = () => {
    Alert.alert('Change Password', 'Feature coming soon in next update');
  };

  const handleSettings = () => {
    Alert.alert('Settings', 'Feature coming soon in next update');
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  const getRoleColor = (role) => {
    const upperRole = role?.toUpperCase() || '';
    if (upperRole.includes('ADMIN')) return '#ef4444';
    if (upperRole.includes('FO')) return '#10b981';
    if (upperRole.includes('VENDOR')) return '#f59e0b';
    return '#3b82f6';
  };

  const getRoleLabel = (role) => {
    const upperRole = role?.toUpperCase() || '';
    if (upperRole === 'ROLE_SUPER_ADMIN') return 'Super Admin';
    if (upperRole === 'ROLE_BANK_ADMIN') return 'Bank Admin';
    if (upperRole === 'ROLE_VENDOR_ADMIN') return 'Vendor Admin';
    if (upperRole === 'ROLE_FO') return 'Field Officer';
    return role;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-circle" size={64} color="#2563eb" />
          </View>
        </View>

        <Text style={styles.nameText}>{profile?.fullName || profile?.username || 'User'}</Text>
        <Text style={styles.emailText}>{profile?.email}</Text>

        {/* Roles */}
        <View style={styles.rolesContainer}>
          {profile?.roles && profile.roles.length > 0 ? (
            profile.roles.map((role, idx) => (
              <View
                key={idx}
                style={[
                  styles.roleBadge,
                  { backgroundColor: getRoleColor(role) + '20' },
                ]}
              >
                <Text style={[styles.roleText, { color: getRoleColor(role) }]}>
                  {getRoleLabel(role)}
                </Text>
              </View>
            ))
          ) : profile?.role ? (
            <View
              style={[
                styles.roleBadge,
                { backgroundColor: getRoleColor(profile.role) + '20' },
              ]}
            >
              <Text style={[styles.roleText, { color: getRoleColor(profile.role) }]}>
                {getRoleLabel(profile.role)}
              </Text>
            </View>
          ) : (
            <View style={[styles.roleBadge, { backgroundColor: '#e0e7ff' }]}>
              <Text style={[styles.roleText, { color: '#3b82f6' }]}>User</Text>
            </View>
          )}
        </View>
      </View>

      {/* Error Alert */}
      {error && (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={18} color="#dc2626" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Profile Info Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="email" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{profile?.email}</Text>
            </View>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="account" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>{profile?.fullName || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {profile?.phone && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="phone" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone Number</Text>
                <Text style={styles.infoValue}>{profile.phone}</Text>
              </View>
            </View>
          </View>
        )}

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="shield-account" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>User ID</Text>
              <Text style={styles.infoValue}>{profile?.id}</Text>
            </View>
          </View>
        </View>

        {profile?.createdAt && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Member Since</Text>
                <Text style={styles.infoValue}>
                  {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Account Settings Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Settings</Text>

        <TouchableOpacity style={styles.actionItem} onPress={handleChangePassword}>
          <View style={styles.actionLeft}>
            <MaterialCommunityIcons name="lock-reset" size={20} color="#2563eb" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Change Password</Text>
              <Text style={styles.actionSubtitle}>Update your password securely</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={handleSettings}>
          <View style={styles.actionLeft}>
            <MaterialCommunityIcons name="cog" size={20} color="#f59e0b" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Settings</Text>
              <Text style={styles.actionSubtitle}>Manage your preferences</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={styles.actionLeft}>
            <MaterialCommunityIcons name="bell" size={20} color="#3b82f6" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Notifications</Text>
              <Text style={styles.actionSubtitle}>Notification preferences</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialCommunityIcons name="logout" size={18} color="#fff" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>RecoverPro v1.0.0</Text>
        <Text style={styles.footerSubtext}>Â© 2025 All rights reserved</Text>
      </View>
    </ScrollView>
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
  headerCard: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  emailText: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 12,
  },
  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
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
  section: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
  },
  actionItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: '#dc2626',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  footerSubtext: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
});