import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { profileService } from '../context/Api';

export default function Profile() {
  const [profileData, setProfileData] = useState({
    firstName: 'User',
    lastName: 'Profile',
    roles: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      // ✅ Use profileService instead of direct axios
      const response = await profileService.getProfile();

      const roles = Array.isArray(response.data.roles) 
        ? response.data.roles 
        : response.data.roles instanceof Set 
          ? Array.from(response.data.roles)
          : [];

      const data = {
        firstName: response.data.firstName || 'User',
        lastName: response.data.lastName || 'Profile',
        roles: roles,
      };

      setProfileData(data);
    } catch (err) {
      console.error('Fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleDisplay =
    profileData.roles && profileData.roles.length > 0
      ? profileData.roles[0].replace('ROLE_', '').replace(/_/g, ' ')
      : 'User';

  const initials = `${(profileData.firstName || 'U').charAt(0)}${(profileData.lastName || 'S').charAt(0)}`.toUpperCase();

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#00A550" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profileData.firstName} {profileData.lastName}
        </Text>
        <Text style={styles.role} numberOfLines={1}>{roleDisplay}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#00A550',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  initials: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  role: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
});