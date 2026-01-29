import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import SuperAdminDash from './SuperAdminDash';
import FEDashboard from './FEDashboard';
// import BankAdminDash from './BankAdminDash';
// import VendorAdminDash from './VendorAdminDash';

export default function DashboardRouter() {
  const { user } = useAuth();

  if (!user || !user.roles || user.roles.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No role assigned</Text>
      </View>
    );
  }

  const userRole = user.roles[0];

  switch (userRole) {
    case 'ROLE_SUPER_ADMIN':
      return <SuperAdminDash />;
    case 'ROLE_BANK_ADMIN':
      // return <BankAdminDash />;
      return <View style={styles.container}><Text>Bank Admin Dashboard Coming Soon</Text></View>;
    case 'ROLE_VENDOR_ADMIN':
      // return <VendorAdminDash />;
      return <View style={styles.container}><Text>Vendor Admin Dashboard Coming Soon</Text></View>;
    case 'ROLE_FO':
      return <FEDashboard />;
    default:
      return (
        <View style={styles.container}>
          <Text style={styles.errorText}>Unknown role: {userRole}</Text>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  errorText: {
    fontSize: 16,
    color: '#64748b',
  },
});