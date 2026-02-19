import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Platform, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import Profile from '../components/Profile';
import BottomNav from '../components/BottomNav';

// Import all page components
import LoanPage from '../screens/LoanPage';
import CaseAssignPage from '../screens/CaseAssignPage';
import VisitPage from '../screens/VisitPage';
import UploadAllocation from '../screens/UploadAllocation';
import DashboardRouter from '../dashboards/DashboardRouter';
import { Image } from 'react-native';

// Get screen dimensions
const { width, height } = Dimensions.get('window');
const isSmallDevice = width < 375; // iPhone SE, etc.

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
      <SafeAreaView style={styles.container} edges={['left', 'right']}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      {/* Top Bar with Logo, Alerts, and Profile */}
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 8) }]}>
        <Image 
          source={require('../../assets/images/logo.png')} 
          style={{ height: 60, width: 120, resizeMode: 'contain' }} 
        />
        <View style={styles.topBarRight}>
          <TouchableOpacity
            style={styles.alertButton}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f5f9',
  },

  /* Top Bar */
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Math.max(16, width * 0.06),
    paddingTop: Platform.OS === 'ios' ? 8 : 0,
    paddingBottom: Math.max(16, height * 0.02),
    backgroundColor: '#ffffff',
    borderBottomWidth: 0.8,
    borderBottomColor: 'rgba(15,23,42,0.04)',
  },

  /* Logo */
  logo: {
    height: Math.min(60, width * 0.3),
    width: Math.min(120, width * 0.5),
    resizeMode: 'contain',
  },

  /* Top Bar Right Section */
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  /* Alert / Notification Button */
  alertButton: {
    position: 'relative',
    width: isSmallDevice ? 40 : 46,
    height: isSmallDevice ? 40 : 46,
    borderRadius: isSmallDevice ? 14 : 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Math.max(12, width * 0.03),
    backgroundColor: '#ffffff',
  },

  /* Alert Badge */
  alertBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 2,
  },

  /* Alert Badge Text */
  alertBadgeText: {
    color: '#ffffff',
    fontSize: isSmallDevice ? 7 : 8.5,
    fontWeight: '700',
    letterSpacing: 0.4,
    textAlign: 'center',
  },

  /* Content Area */
  contentArea: {
    flex: 1,
    backgroundColor: '#f2f5f9',
    paddingHorizontal: Math.max(5, width * 0.015),
    paddingTop: Math.max(5, height * 0.01),
  },

  /* Loading Screen */
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Card / Dashboard Element Example */
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },

  cardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e40af',
    marginTop: 4,
  },

  /* Button Example */
  button: {
    backgroundColor: '#1e40af',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },

  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});