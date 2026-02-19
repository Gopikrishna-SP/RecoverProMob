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

  useEffect(() => {
    if (navigation) {
      navigation.setOptions({
        headerLeft: () => (
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color="#1f2937" />
          </TouchableOpacity>
        ),
        headerRight: () => (
          <TouchableOpacity 
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
          </TouchableOpacity>
        ),
        headerStyle: {
          backgroundColor: '#ffffff',
          borderBottomColor: 'transparent',
        },
        headerTintColor: '#1f2937',
      });
    }
  }, [navigation]);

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
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  const getRoleColor = (role) => {
    const upperRole = role?.toUpperCase() || '';
    if (upperRole.includes('ADMIN')) return '#ef4444';
    if (upperRole.includes('FO')) return '#10b981';
    if (upperRole.includes('VENDOR')) return '#f59e0b';
    return '#16a34a';
  };

  const getRoleLabel = (role) => {
    const upperRole = role?.toUpperCase() || '';
    if (upperRole === 'ROLE_SUPER_ADMIN') return 'Super Admin';
    if (upperRole === 'ROLE_BANK_ADMIN') return 'Bank Admin';
    if (upperRole === 'ROLE_VENDOR_ADMIN') return 'Vendor Admin';
    if (upperRole === 'ROLE_FO') return 'Field Officer';
    return role;
  };

  const getStatusText = () => {
    if (profile?.createdAt) {
      const date = new Date(profile.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
      });
      return `Active since · ${date}`;
    }
    return 'Active';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Avatar Section - Centered with Glow */}
      <View style={styles.avatarSection}>
        <View style={styles.glowContainer}>
          <View style={styles.glow} />
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="account-circle" size={120} color="#16a34a" />
          </View>
        </View>

        <Text style={styles.userName} numberOfLines={1}>
          {profile?.fullName || profile?.firstName || 'User'}
        </Text>
        <Text style={styles.userStatus}>{getStatusText()}</Text>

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
            <View style={[styles.roleBadge, { backgroundColor: '#16a34a20' }]}>
              <Text style={[styles.roleText, { color: '#16a34a' }]}>User</Text>
            </View>
          )}
        </View>
      </View>

      {/* Error Alert */}
      {error && (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={18} color="#ff1744" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Account Information Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>

        {/* Email Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="email" size={18} color="#16a34a" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Email Address</Text>
              <Text style={styles.infoValue}>{profile?.email || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Full Name Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="account" size={18} color="#16a34a" />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>{profile?.fullName || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* First Name Card - if available */}
        {profile?.firstName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="account-multiple" size={18} color="#16a34a" />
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
              <MaterialCommunityIcons name="account-multiple" size={18} color="#16a34a" />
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
              <MaterialCommunityIcons name="phone" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Phone Number</Text>
                <Text style={styles.infoValue}>{profile.phone}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Organization Card */}
        {profile?.organization && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="office-building" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Organization</Text>
                <Text style={styles.infoValue}>{profile.organization}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Location Card */}
        {profile?.location && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="map-marker" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{profile.location}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Bank Name Card */}
        {profile?.bankName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="bank" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Bank Name</Text>
                <Text style={styles.infoValue}>{profile.bankName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Vendor Name Card */}
        {profile?.vendorName && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="store" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Vendor Name</Text>
                <Text style={styles.infoValue}>{profile.vendorName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Member Since */}
        {profile?.createdAt && (
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <MaterialCommunityIcons name="calendar" size={18} color="#16a34a" />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Member Since</Text>
                <Text style={styles.infoValue}>
                  {new Date(profile.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Account Status */}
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
            <MaterialCommunityIcons name="lock-reset" size={20} color="#16a34a" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Change Password</Text>
              <Text style={styles.actionSubtitle}>Update your password securely</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#d1d5db" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem} onPress={handleSettings}>
          <View style={styles.actionLeft}>
            <MaterialCommunityIcons name="cog" size={20} color="#f59e0b" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Settings</Text>
              <Text style={styles.actionSubtitle}>Manage your preferences</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#d1d5db" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={styles.actionLeft}>
            <MaterialCommunityIcons name="bell" size={20} color="#3b82f6" />
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Notifications</Text>
              <Text style={styles.actionSubtitle}>Notification preferences</Text>
            </View>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color="#d1d5db" />
        </TouchableOpacity>
      </View>

      {/* Logout Section - Separated */}
      <View style={styles.logoutSection}>
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <View style={styles.logoutLeft}>
            <MaterialCommunityIcons name="logout" size={20} color="#ffffff" />
            <Text style={styles.logoutText}>Log Out</Text>
          </View>
          {loggingOut ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <MaterialCommunityIcons name="chevron-right" size={20} color="#ffffff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Spacing at bottom */}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  /* =========================
     ROOT / LAYOUT
  ========================== */

  container: {
    flex: 1,
    backgroundColor: '#f1f5f9', // refined neutral background
  },

  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  /* =========================
     AVATAR SECTION (Glass + Elevation)
  ========================== */

  avatarSection: {
    alignItems: 'center',
    paddingTop: 48,

  },

  glowContainer: {
    position: 'relative',
    width: 140,
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 100,
    backgroundColor: '#2563eb',
    opacity: 0.08,
  },

  avatar: {
    width: 140,
    height: 140,
    borderRadius: 100,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },

  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: 0.4,
  },

  userStatus: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 6,
    marginBottom: 16,
    fontWeight: '500',
  },

  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },

  roleBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },

  roleText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
  },

  /* =========================
     ERROR (Accessible Contrast)
  ========================== */

  errorContainer: {
    marginHorizontal: 24,
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fef2f2',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 12,
  },

  errorText: {
    color: '#b91c1c',
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },

  /* =========================
     SECTIONS
  ========================== */

  section: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 16,
    letterSpacing: 1.4,
  },

  /* =========================
     INFO CARDS (Soft Elevation)
  ========================== */

  infoCard: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    marginBottom: 6,
    letterSpacing: 0.8,
  },

  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },

  /* =========================
     ACTION ITEMS (Premium Pressable Feel)
  ========================== */

  actionItem: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },

  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },

  actionContent: {
    flex: 1,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },

  actionSubtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },

  /* =========================
     LOGOUT SECTION (Accent Danger)
  ========================== */

  logoutSection: {
    paddingHorizontal: 24,
    paddingVertical: 48,
  },

  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    backgroundColor: '#dc2626',
    borderRadius: 20,
    shadowColor: '#dc2626',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  logoutLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.6,
  },
});
