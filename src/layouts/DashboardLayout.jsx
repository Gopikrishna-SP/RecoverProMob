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

  useEffect(() => {
    if (!loading && apiClient) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [loading, apiClient]);

  const fetchUnreadCount = async () => {
    try {
      setLoadingUnread(true);
      const response = await apiClient.get('/notifications/me/unread-count');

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
    } finally {
      setLoadingUnread(false);
    }
  };

  const handlePageChange = (page) => {
    if (page === 'Notifications') {
      if (navigation) {
        navigation.navigate('NotificationPage');
        if (apiClient) fetchUnreadCount();
      }
    } else {
      setCurrentPage(page);
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'Dashboard':      return <DashboardRouter />;
      case 'Loans':          return <LoanPage />;
      case 'Allocation':     return <CaseAssignPage />;
      case 'VisitLog':       return <VisitPage />;
      case 'UploadAllocation': return <UploadAllocation />;
      default:               return <DashboardRouter />;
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
    // edges={['left','right','top']} — SafeAreaView handles the status bar area.
    // The 'top' edge adds inset padding so content never sits behind the bar.
    // FEDashboard manages its own StatusBar color when it's active.
    <SafeAreaView style={styles.container} edges={['left', 'right', 'top']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#ffffff"
        translucent={false}
      />

      {/* Top bar — logo, notifications, profile */}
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

      {/* Content area fills remaining space */}
      <View style={styles.contentArea}>
        {renderContent()}
      </View>

      {/* Bottom navigation */}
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
    backgroundColor: '#ffffff',
    marginTop: -20
    // ✅ Removed marginTop: -20 — that was pulling the layout up behind
    //    the Android status bar, making it invisible/untappable.
    //    SafeAreaView with edges={['top']} handles status bar insets correctly.
  },

  /* Top Bar */
  topBar: {
    flexDirection:    'row',
    alignItems:       'center',
    justifyContent:   'space-between',
    paddingHorizontal: normalize(16),
    paddingVertical:  normalize(2),
    backgroundColor:  '#ffffff',

  },

  logo: {
    height:     normalize(isLargeDevice ? 44 : 38),
    width:      normalize(isLargeDevice ? 100 : 90),
    resizeMode: 'contain',
  },

  topBarRight: {
    flexDirection: 'row',
    alignItems:    'center',
  },

  alertButton: {
    width:          normalize(44),
    height:         normalize(44),
    borderRadius:   normalize(14),
    justifyContent: 'center',
    alignItems:     'center',
    marginRight:    normalize(2),
  },

  alertBadge: {
    position:          'absolute',
    top:               normalize(3),
    right:             normalize(3),
    minWidth:          normalize(18),
    height:            normalize(18),
    borderRadius:      normalize(9),
    backgroundColor:   '#ef4444',
    justifyContent:    'center',
    alignItems:        'center',
    paddingHorizontal: normalize(4),
  },

  alertBadgeText: {
    color:      '#ffffff',
    fontSize:   normalize(10),
    fontWeight: '700',
  },

  /* Content Area */
  contentArea: {
    flex:            1,
    backgroundColor: '#f8fafc',
  },

  /* Loading Screen */
  loadingContainer: {
    flex:           1,
    justifyContent: 'center',
    alignItems:     'center',
  },

  /* Card (shared utility style) */
  card: {
    backgroundColor: '#ffffff',
    borderRadius:    normalize(16),
    padding:         normalize(18),
    marginVertical:  normalize(10),
    shadowColor:     '#000',
    shadowOpacity:   0.06,
    shadowOffset:    { width: 0, height: 6 },
    shadowRadius:    12,
    elevation:       4,
  },

  cardTitle: {
    fontSize:   normalize(14),
    fontWeight: '500',
    color:      '#64748b',
  },

  cardValue: {
    fontSize:   normalize(24),
    fontWeight: '700',
    color:      '#0f172a',
    marginTop:  normalize(6),
  },

  /* Button (shared utility style) */
  button: {
    backgroundColor:  '#2563eb',
    paddingVertical:  normalize(14),
    paddingHorizontal: normalize(24),
    borderRadius:     normalize(12),
    alignItems:       'center',
    justifyContent:   'center',
    marginVertical:   normalize(10),
    shadowColor:      '#2563eb',
    shadowOpacity:    0.3,
    shadowOffset:     { width: 0, height: 4 },
    shadowRadius:     8,
    elevation:        4,
  },

  buttonText: {
    color:      '#ffffff',
    fontSize:   normalize(15),
    fontWeight: '600',
  },
});