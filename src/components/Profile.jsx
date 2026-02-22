import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Dimensions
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


const { width } = Dimensions.get('screen');

const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const isSmallDevice = width < 360;
const isLargeDevice = width > 410;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(12),
  },

  avatar: {
    width: normalize(isLargeDevice ? 44 : 40),
    height: normalize(isLargeDevice ? 44 : 40),
    borderRadius: normalize(isLargeDevice ? 22 : 20),
    backgroundColor: '#00A550',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: width < 360 ? 8 : 10,
  },

  initials: {
    color: '#fff',
    fontWeight: '700',
    fontSize: normalize(isLargeDevice ? 16 : 14),
  },

  info: {
    justifyContent: 'center',
  },

  name: {
    fontSize: normalize(isLargeDevice ? 16 : 15),
    fontWeight: '600',
    color: '#0f172a',
  },

  role: {
    fontSize: normalize(12),
    color: '#64748b',
    marginTop: normalize(4),
  },

  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: normalize(16),
  },
});
