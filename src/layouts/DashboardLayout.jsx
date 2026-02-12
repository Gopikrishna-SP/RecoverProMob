import React, { useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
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
import NotificationPage from '../screens/NotificationPage';
import UploadAllocation from '../screens/UploadAllocation';
import DashboardRouter from '../dashboards/DashboardRouter';
import { Image } from 'react-native';

export default function DashboardLayout() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('Dashboard');
  const insets = useSafeAreaInsets();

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
      case 'Notifications':
        return <NotificationPage />;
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
        <Image source={require('../../assets/images/logo.png')} style={{ height: 60, width: 120, resizeMode: 'contain' }} />
        <View style={styles.topBarRight}>
          <TouchableOpacity
            style={styles.alertButton}
            onPress={() => setCurrentPage('Notifications')}
          >
            <Icon name="bell" size={20} color="#64748b" />
            <View style={styles.alertBadge}>
              <Text style={styles.alertBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
          <Profile />
        </View>
      </View>

      {/* Content Area */}
      <View style={styles.contentArea}>
        {renderContent()}
      </View>

      {/* Bottom Navigation */}
      <BottomNav currentPage={currentPage} onPageChange={setCurrentPage} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    paddingBottom: 6,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    zIndex: 50,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertButton: {
    position: 'relative',
    padding: 8,
    marginRight: 4,
  },
  alertBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#ef4444',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  alertBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  contentArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});