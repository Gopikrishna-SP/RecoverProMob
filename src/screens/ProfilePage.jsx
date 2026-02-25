import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 375;

const scale = (size) => {
  const scaled = (SCREEN_WIDTH / BASE_WIDTH) * size;
  return Math.min(Math.max(scaled, size * 0.9), size * 1.2);
};

const normalize = (size) =>
  Math.round(scale(size));

const spacing = (multiplier) => normalize(8 * multiplier);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing(3),
  },

  loadingText: {
    marginTop: spacing(2),
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#64748b',
  },

  /* ================= HEADER ================= */

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(3),
    backgroundColor: '#FFFFFF',
    marginBottom: spacing(2.5),
  },

  avatar: {
    width: normalize(72),
    height: normalize(72),
    borderRadius: normalize(36),
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing(2.5),
  },

  headerText: {
    flex: 1,
  },

  userName: {
    fontSize: normalize(20),
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: 0.2,
  },

  userStatus: {
    fontSize: normalize(13),
    color: '#64748b',
    marginTop: spacing(0.5),
  },

  rolesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing(1.5),
  },

  roleBadge: {
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(0.5),
    borderRadius: normalize(999),
    marginRight: spacing(1),
    marginBottom: spacing(1),
  },

  roleText: {
    fontSize: normalize(11),
    fontWeight: '600',
    letterSpacing: 0.4,
  },

  /* ================= GROUP ================= */

  group: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: spacing(2),
    marginBottom: spacing(2.5),
    borderRadius: normalize(18),
    paddingVertical: spacing(1),

    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(6) },
    shadowOpacity: 0.04,
    shadowRadius: normalize(14),
    elevation: 2,
  },

  groupTitle: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#94a3b8',
    paddingHorizontal: spacing(2.5),
    paddingBottom: spacing(1),
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },

  /* ================= ROW ================= */

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(2),
    minHeight: normalize(52),
  },

  rowContent: {
    flex: 1,
    marginLeft: spacing(2),
  },

  rowLabel: {
    fontSize: normalize(11),
    color: '#94a3b8',
    marginBottom: spacing(0.5),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  rowValue: {
    fontSize: normalize(15),
    fontWeight: '500',
    color: '#0f172a',
  },

  /* ================= ERROR ================= */

  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing(2),
    marginBottom: spacing(2.5),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    backgroundColor: '#FEF2F2',
    borderRadius: normalize(14),
    borderWidth: normalize(1),
    borderColor: '#FECACA',
  },

  errorText: {
    marginLeft: spacing(1),
    color: '#EF4444',
    fontSize: normalize(13),
    fontWeight: '500',
  },

  /* ================= LOGOUT ================= */

  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing(2.5),
    paddingVertical: spacing(2),
    minHeight: normalize(52),
  },

  logoutText: {
    marginLeft: spacing(2),
    fontSize: normalize(15),
    fontWeight: '600',
    color: '#EF4444',
  },
});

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

  const renderRow = (icon, label, value) => (
    <View style={styles.row}>
      <MaterialCommunityIcons name={icon} size={18} color="#64748b" />
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value || 'N/A'}</Text>
      </View>
    </View>
  );

  const renderAction = (icon, label, onPress) => (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={18} color="#0f172a" />
      <View style={styles.rowContent}>
        <Text style={styles.rowValue}>{label}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={18} color="#cbd5e1" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#16a34a" />
        <Text style={styles.loadingText}>Loading Profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* HEADER SECTION */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="account" size={32} color="#16a34a" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.userName}>{profile?.fullName || 'User'}</Text>
          <Text style={styles.userStatus}>{getStatusText()}</Text>
          {profile?.roles && profile.roles.length > 0 && (
            <View style={styles.rolesContainer}>
              {profile.roles.map((role, index) => (
                <View
                  key={index}
                  style={[
                    styles.roleBadge,
                    { backgroundColor: getRoleColor(role) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleText,
                      { color: getRoleColor(role) },
                    ]}
                  >
                    {getRoleLabel(role)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* ERROR MESSAGE */}
      {error && (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={18} color="#ef4444" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* PERSONAL INFORMATION */}
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Personal Information</Text>
        {renderRow('email', 'Email', profile?.email)}
        {renderRow('phone', 'Phone', profile?.phone)}
        {renderRow('map-marker', 'Location', profile?.location)}
      </View>

      {/* ORGANIZATION INFORMATION */}
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Organization</Text>
        {renderRow('office-building', 'Organization', profile?.organization)}
        {renderRow('bank', 'Bank Name', profile?.bankName)}
        {renderRow('store', 'Vendor Name', profile?.vendorName)}
      </View>

      {/* ACCOUNT SETTINGS */}
      <View style={styles.group}>
        <Text style={styles.groupTitle}>Account</Text>
        {renderAction('lock', 'Change Password', handleChangePassword)}
        {renderAction('cog', 'Settings', handleSettings)}
      </View>

      {/* LOGOUT */}
      <View style={styles.group}>
        {renderAction('logout', 'Sign Out', handleLogout)}
      </View>
    </ScrollView>
  );
}