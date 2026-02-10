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
import Logo from '../components/Logo';

export default function ProfilePage({ navigation }) {
  const { user, logout, apiClient } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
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
        firstName: response.data.firstName || '',
        lastName: response.data.lastName || '',
        email: response.data.email || user?.email || '',
        phone: response.data.phone || '',
        location: response.data.location || '',
        organization: response.data.organization || '',
        bankName: response.data.bankName || '',
        vendorName: response.data.vendorName || '',
        role: response.data.role,
        roles: response.data.roles || user?.roles || [],
        createdAt: response.data.createdAt,
        enabled: response.data.enabled !== undefined ? response.data.enabled : true,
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
        firstName: '',
        lastName: '',
        email: user?.email || '',
        phone: '',
        location: '',
        organization: '',
        bankName: '',
        vendorName: '',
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
          try {
            setLoggingOut(true);
            await logout();
            // Navigation will be handled automatically by auth state change in RootNavigator
          } catch (err) {
            console.error('Logout error:', err);
            Alert.alert('Error', 'Failed to sign out. Please try again.');
            setLoggingOut(false);
          }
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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-circle" size={64} color="#2563eb" />
          </View>
        </View>

        <View style={{ flexDirection: 'column', marginLeft: 16, flex: 1 }}>
          <Text style={styles.nameText} numberOfLines={1}>
            {profile?.fullName || profile?.firstName || 'User'}
          </Text>
          <Text style={styles.emailText} numberOfLines={1}>
            {profile?.email}
          </Text>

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

        {/* Email Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="email" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{profile?.email || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Full Name Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="account" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>{profile?.fullName || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* First Name Card - if available and different from fullName */}
        {profile?.firstName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account-multiple" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>First Name</Text>
                <Text style={styles.infoValue}>{profile.firstName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Last Name Card - if available */}
        {profile?.lastName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account-multiple" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Last Name</Text>
                <Text style={styles.infoValue}>{profile.lastName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Phone Card */}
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

        {/* Location Card */}
        {profile?.location && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="map-marker" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{profile.location}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Organization Card */}
        {profile?.organization && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="office-building" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Organization</Text>
                <Text style={styles.infoValue}>{profile.organization}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Bank Name Card */}
        {profile?.bankName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="bank" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Bank</Text>
                <Text style={styles.infoValue}>{profile.bankName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Vendor Name Card */}
        {profile?.vendorName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="store" size={18} color="#2563eb" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Vendor</Text>
                <Text style={styles.infoValue}>{profile.vendorName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* User ID Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="shield-account" size={18} color="#2563eb" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>User ID</Text>
              <Text style={styles.infoValue}>{profile?.id || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Member Since Card */}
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

        {/* Account Status Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons 
              name={profile?.enabled ? 'check-circle' : 'close-circle'} 
              size={18} 
              color={profile?.enabled ? '#10b981' : '#ef4444'} 
            />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Account Status</Text>
              <Text style={[styles.infoValue, { color: profile?.enabled ? '#10b981' : '#ef4444' }]}>
                {profile?.enabled ? 'Active' : 'Inactive'}
              </Text>
            </View>
          </View>
        </View>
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
        <TouchableOpacity 
          style={[styles.logoutBtn, loggingOut && styles.logoutBtnDisabled]} 
          onPress={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <MaterialCommunityIcons name="logout" size={18} color="#fff" />
          )}
          <Text style={styles.logoutText}>
            {loggingOut ? 'Signing Out...' : 'Sign Out'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>RecoverPro v1.0.0</Text>
        <Text style={styles.footerSubtext}>© 2025 All rights reserved</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 20,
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
    backgroundColor: '#f8fafc',
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  emailText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 12,
  },
  rolesContainer: {
    flexWrap: 'wrap',
    gap: 8,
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
  logoutBtnDisabled: {
    opacity: 0.6,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  footer: {
    paddingVertical: 20,
    paddingBottom: 28,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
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