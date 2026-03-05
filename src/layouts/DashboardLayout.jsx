import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Platform, Dimensions, StatusBar } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Profile from '../components/Profile';
import BottomNav from '../components/BottomNav';

// Import all page components
import LoanPage from '../screens/LoanPage';
import CaseAssignPage from '../screens/CaseAssignPage';
import VisitPage from '../screens/VisitPage';
import UploadAllocation from '../screens/UploadAllocation';
import DashboardRouter from '../dashboards/DashboardRouter';
import { Image } from 'react-native';


export default function DashboardLayout({ navigation }) {
  const { user, loading, apiClient } = useAuth();
  const [currentPage, setCurrentPage] = useState('Dashboard');
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingUnread, setLoadingUnread] = useState(false);
  const insets = useSafeAreaInsets();

  // Fetch unread notification count on mount and set up interval
  useEffect(() => {
    if (!loading && apiClient) {
      fetchUnreadCount();
      // Refresh unread count every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [loading, apiClient]);

  const fetchUnreadCount = async () => {
    try {
      setLoadingUnread(true);
      const response = await apiClient.get('/notifications/me/unread-count');

      // Handle different response formats
      let count = 0;
      if (typeof response.data === 'number') {
        count = response.data;
      } else if (response.data?.unreadCount !== undefined) {
        count = response.data.unreadCount;
      } else if (response.data?.count !== undefined) {
        count = response.data.count;
      }

      setUnreadCount(Math.max(0, count));
    } catch (error) {
      console.error('Error fetching unread count:', error);
      // Keep previous count on error
    } finally {
      setLoadingUnread(false);
    }
  };

  // Handle page navigation and open notification modal
  const handlePageChange = (page) => {
    if (page === 'Notifications') {
      // Open notifications as modal instead of changing page
      if (navigation) {
        navigation.navigate('NotificationPage');
        // Refresh unread count when opening notifications
        if (apiClient) {
          fetchUnreadCount();
        }
      }
    } else {
      setCurrentPage(page);
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'Dashboard':
        return <DashboardRouter />;
      case 'Loans':
        return <LoanPage />;
      case 'Allocation':
        return <CaseAssignPage />;
      case 'VisitLog':
        return <VisitPage />;
      case 'UploadAllocation':
        return <UploadAllocation />;
      default:
        return <DashboardRouter />;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#ffffff"
          translucent={false}
        />
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'top', 'bottom']}>
      {/* StatusBar Configuration - ensures proper Android rendering */}
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#ffffff"
        translucent={false}
      />

      {/* Top Bar with Logo, Alerts, and Profile */}
      <View style={styles.topBar}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
        />
        <View style={styles.topBarRight}>
          <TouchableOpacity
            style={styles.alertButton}
            activeOpacity={0.7}
            onPress={() => handlePageChange('Notifications')}
          >
            <Icon name="bell" size={20} color="#64748b" />
            {unreadCount > 0 && (
              <View style={styles.alertBadge}>
                <Text style={styles.alertBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <Profile />
        </View>
      </View>

      {/* Content Area */}
      <View style={styles.contentArea}>
        {renderContent()}
      </View>

      {/* Bottom Navigation */}
      <BottomNav currentPage={currentPage} onPageChange={handlePageChange} />
    </SafeAreaView>
  );
}


const { width, height } = Dimensions.get('screen');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const isSmallDevice = width < 360;
const isLargeDevice = width > 410;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // softer neutral background
    marginTop: -8
  },

  /* Top Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(10),
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0', // subtle divider
  },

  logo: {
    height: normalize(isLargeDevice ? 60 : 54),
    width: normalize(isLargeDevice ? 120 : 110),
    resizeMode: 'contain',
  },

  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  alertButton: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(14),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: normalize(2),
  },

  alertBadge: {
    position: 'absolute',
    top: normalize(3),
    right: normalize(3),
    minWidth: normalize(18),
    height: normalize(18),
    borderRadius: normalize(9),
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: normalize(4),
  },

  alertBadgeText: {
    color: '#ffffff',
    fontSize: normalize(10),
    fontWeight: '700',
  },

  /* Content Area */
  contentArea: {
    flex: 1,
    backgroundColor: '#f1f5f9', // subtle layer separation
  },

  /* Loading Screen */
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Card */
  card: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(16),
    padding: normalize(18),
    marginVertical: normalize(10),
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 4,
  },

  cardTitle: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#64748b',
  },

  cardValue: {
    fontSize: normalize(24),
    fontWeight: '700',
    color: '#0f172a',
    marginTop: normalize(6),
  },

  /* Button */
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: normalize(14),
    paddingHorizontal: normalize(24),
    borderRadius: normalize(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: normalize(10),
    shadowColor: '#2563eb',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },

  buttonText: {
    color: '#ffffff',
    fontSize: normalize(15),
    fontWeight: '600',
  },
});