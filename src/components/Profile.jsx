import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  Dimensions
} from 'react-native';
import { profileService } from '../context/Api';
import logger from '../utils/logger';

const FETCH_TIMEOUT = 10000; // 10 seconds

export default function Profile() {
  const [profileData, setProfileData] = useState({
    firstName: 'User',
    lastName: 'Profile',
    roles: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const fetchWithTimeout = async () => {
      const timeoutId = setTimeout(() => {
        if (isMounted) {
          setError('Network timeout. Please check your connection.');
          setLoading(false);
          logger.error('Profile fetch timeout');
        }
      }, FETCH_TIMEOUT);

      try {
        const response = await profileService.getProfile();
        clearTimeout(timeoutId);
        
        if (!isMounted) return;

        if (!response || !response.data) {
          setError('Unable to load profile. Please try again.');
          logger.error('Profile API returned invalid response', { response });
          setLoading(false);
          return;
        }

        const roles = Array.isArray(response.data.roles)
          ? response.data.roles
          : response.data.roles instanceof Set
            ? Array.from(response.data.roles)
            : [];

        const data = {
          firstName: response.data.firstName || 'User',
          lastName: response.data.lastName || 'Profile',
          roles: Array.isArray(roles) ? roles : [],
        };

        setProfileData(data);
        setError(null);
      } catch (err) {
        clearTimeout(timeoutId);
        
        if (!isMounted) return;

        let userMessage = 'Unable to load profile. Please try again.';
        
        if (err.message === 'Network Error') {
          userMessage = 'Network error. Please check your internet connection.';
        } else if (err.response?.status >= 500) {
          userMessage = 'Server error. Please try again later.';
        } else if (err.code === 'ECONNABORTED') {
          userMessage = 'Connection timeout. Please try again.';
        }

        setError(userMessage);
        logger.error('Profile fetch error', { 
          message: err.message,
          status: err.response?.status,
          code: err.code,
        });
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchWithTimeout();

    return () => {
      isMounted = false;
    };
  }, []);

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

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>{initials}</Text>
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
    width: normalize(isLargeDevice ? 40 : 36),
    height: normalize(isLargeDevice ? 40 : 36),
    borderRadius: normalize(isLargeDevice ? 22 : 20),
    backgroundColor: '#00A550',
    justifyContent: 'center',
    alignItems: 'center',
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

  errorContainer: {
    backgroundColor: '#fee2e2',
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  errorText: {
    color: '#7f1d1d',
    fontSize: 12,
    lineHeight: 16,
  },

  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: normalize(16),
  },
});