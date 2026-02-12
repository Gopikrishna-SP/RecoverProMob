import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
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
            size={24}
            color={currentPage === item.id ? '#2563eb' : '#64748b'}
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
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingHorizontal: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    flex: 1,
  },
  activeNavItem: {
    backgroundColor: '#eff6ff',
  },
  label: {
    fontSize: 11,
    color: '#334155',
    marginTop: 4,
    fontWeight: '500',
  },
  activeLabel: {
    color: '#2563eb',
    fontWeight: '600',
  },
});