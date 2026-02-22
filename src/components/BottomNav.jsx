import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Dimensions} from 'react-native';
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
    justifyContent: 'space-between',
    paddingTop: normalize(4),
    paddingBottom: normalize(4),
    paddingHorizontal: 8, // keep horizontal fixed
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(15,23,42,0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 12,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: normalize(6),
  },

  activeNavItem: {
    // keep clean — no bg
  },

  label: {
    fontSize: normalize(isLargeDevice ? 11 : 10),
    marginTop: normalize(4),
    color: '#a1a1aa',
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  activeLabel: {
    color: '#111827',
    fontWeight: '700',
  },
});

