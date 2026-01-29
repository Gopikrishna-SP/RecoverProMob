import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function BottomNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const [userRoles, setUserRoles] = useState([]);

  // Extract roles from JWT token
  const decodeTokenAndSetRoles = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      
      if (token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split('')
              .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
              .join('')
          );
          
          const decoded = JSON.parse(jsonPayload);
          if (decoded.roles && Array.isArray(decoded.roles)) {
            setUserRoles(decoded.roles);
          }
        } catch (error) {
          console.error('Error decoding token:', error);
        }
      }
    } catch (error) {
      console.error('Error reading token:', error);
    }
  };

  useEffect(() => {
    decodeTokenAndSetRoles();
  }, []);

  const hasRole = (requiredRoles) => {
    if (!requiredRoles) return true;
    if (!Array.isArray(requiredRoles)) {
      requiredRoles = [requiredRoles];
    }
    return requiredRoles.some(role => userRoles.includes(role));
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'home',
      requiredRoles: null,
    },
    {
      id: 'loans',
      label: 'Loans',
      icon: 'file-document',
      requiredRoles: ['ROLE_BANK_ADMIN', 'ROLE_VENDOR_ADMIN'],
    },
    {
      id: 'visits',
      label: 'Visits',
      icon: 'chart-bar',
      requiredRoles: ['ROLE_BANK_ADMIN', 'ROLE_VENDOR_ADMIN', 'ROLE_FO'],
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'cog',
      requiredRoles: null,
    },
  ];

  const filteredItems = navItems.filter(item => {
    if (!item.requiredRoles) return true;
    return hasRole(item.requiredRoles);
  });

  return (
    <View style={styles.container}>
      {filteredItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.navItem, route.name === item.id && styles.activeNavItem]}
          onPress={() => navigation.navigate(item.id)}
        >
          <Icon
            name={item.icon}
            size={24}
            color={route.name === item.id ? '#2563eb' : '#94a3b8'}
          />
          <Text
            style={[
              styles.label,
              route.name === item.id && styles.activeLabel,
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
    paddingBottom: 8,
    paddingTop: 8,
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
    color: '#475569',
    marginTop: 4,
    fontWeight: '500',
  },
  activeLabel: {
    color: '#2563eb',
    fontWeight: '600',
  },
});