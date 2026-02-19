import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function BottomNav({ currentPage, onPageChange }) {
  const { user } = useAuth();
  const navigation = useNavigation();

  const hasRole = (requiredRoles) => {
    if (!requiredRoles) return true;
    if (!Array.isArray(requiredRoles)) {
      requiredRoles = [requiredRoles];
    }
    return requiredRoles.some(role => user?.roles?.includes(role));
  };

  const navItems = [
    {
      id: 'Dashboard',
      label: 'Dashboard',
      icon: 'home',
      requiredRoles: null,
    },
    {
      id: 'Loans',
      label: 'Loans',
      icon: 'credit-card',
      requiredRoles: ['ROLE_BANK_ADMIN', 'ROLE_VENDOR_ADMIN', 'ROLE_MANAGER'],
    },
    {
      id: 'Allocation',
      label: 'Cases',
      icon: 'file-document',
      requiredRoles: ['ROLE_BANK_ADMIN', 'ROLE_VENDOR_ADMIN'],
    },
    {
      id: 'VisitLog',
      label: 'Visits',
      icon: 'chart-bar',
      requiredRoles: ['ROLE_BANK_ADMIN', 'ROLE_VENDOR_ADMIN', 'ROLE_FO'],
    },
    {
      id: 'Profile',
      label: 'Profile',
      icon: 'account',
      requiredRoles: null,
    },
  ];

  const filteredItems = navItems.filter(item => {
    if (!item.requiredRoles) return true;
    return hasRole(item.requiredRoles);
  });

  const handleNavPress = (itemId) => {
    try {
      if (itemId === 'Profile') {
        // Navigate to ProfilePage modal with error handling
        navigation.navigate('ProfilePage');
        console.log('✅ Navigating to ProfilePage');
      } else {
        // Other pages use onPageChange callback
        onPageChange(itemId);
      }
    } catch (error) {
      console.error('❌ Navigation error:', error);
    }
  };

  return (
    <View style={styles.container}>
      {filteredItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.navItem, currentPage === item.id && styles.activeNavItem]}
          onPress={() => handleNavPress(item.id)}
          activeOpacity={0.7}
        >
          <Icon
            name={item.icon}
            size={currentPage === item.id ? 26 : 24}
            color={currentPage === item.id ? '#111827' : '#a1a1aa'}
          />
          <Text
            style={[
              styles.label,
              currentPage === item.id && styles.activeLabel,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 26,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 15,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  activeNavItem: {
    // no background
  },
  label: {
    fontSize: 10,
    marginTop: 6,
    color: '#a1a1aa',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  activeLabel: {
    color: '#111827',
    fontWeight: '700',
  },
});
