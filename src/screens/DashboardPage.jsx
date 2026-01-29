import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import Profile from '../components/Profile';
import BottomNav from '../components/BottomNav';
import DashboardRouter from '../dashboards/DashboardRouter';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Bar with Logo and Profile */}
      <View style={styles.topBar}>
        <Logo size={32} showText={false} />
        <Profile />
      </View>

      {/* Content Area - Renders role-based dashboard */}
      <View style={styles.contentArea}>
        <DashboardRouter />
      </View>

      {/* Bottom Navigation */}
      <BottomNav />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    zIndex: 50,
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