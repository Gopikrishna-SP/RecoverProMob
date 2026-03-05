import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

// ===== ROLE CHECKING UTILITIES =====
const hasRole = (userRoles, roleToCheck) => {
  if (!userRoles) return false;
  
  const rolesArray = Array.isArray(userRoles) ? userRoles : [userRoles];
  const normalizedRoleToCheck = roleToCheck.toUpperCase();
  
  return rolesArray.some(role => {
    const normalizedRole = role.toUpperCase().replace('ROLE_', '');
    return normalizedRole === normalizedRoleToCheck;
  });
};

const isAdmin = (userRoles) => {
  return hasRole(userRoles, 'BANK_ADMIN') || hasRole(userRoles, 'VENDOR_ADMIN');
};

const isFO = (userRoles) => {
  return hasRole(userRoles, 'FO');
};

export default function BottomNav({ currentPage, onPageChange }) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  // ✅ Define all available navigation items
  const allNavItems = [
    { id: 'Profile', label: 'Profile', icon: 'account-outline' },
    { id: 'Loans', label: 'Loan', icon: 'currency-inr' },
    { id: 'Dashboard', label: 'Dashboard', icon: 'view-grid-outline' },
    { id: 'VisitLog', label: 'Visit', icon: 'chart-bar' },
    { id: 'Allocation', label: 'Case', icon: 'folder-outline' },
  ];

  // ✅ Filter navigation items based on user role
  const navItems = useMemo(() => {
    console.log('👤 User roles:', user?.roles);
    
    if (isFO(user?.roles)) {
      // 🔒 FO users: Only see Profile, Dashboard, and Visit
      console.log('📍 FO user detected - showing limited navigation');
      return allNavItems.filter(item => 
        ['Profile', 'Dashboard', 'VisitLog'].includes(item.id)
      );
    } else if (isAdmin(user?.roles)) {
      // 🔓 ADMIN users: See all navigation items
      console.log('👨‍💼 Admin user detected - showing full navigation');
      return allNavItems;
    } else {
      // Default: Show all items if role not recognized
      console.warn('⚠️ User role not recognized, showing default navigation');
      return allNavItems;
    }
  }, [user?.roles]);

  // 🔥 Calculate center index dynamically based on number of items
  const centerIndex = Math.floor(navItems.length / 2);

  // 🔥 Reorder items so active always stays at center
  const orderedItems = useMemo(() => {
    const activeIndex = navItems.findIndex(
      (item) => item.id === currentPage
    );

    if (activeIndex === -1) return navItems;

    const itemsCopy = [...navItems];
    const activeItem = itemsCopy.splice(activeIndex, 1)[0];

    // Insert active item into calculated center position
    itemsCopy.splice(centerIndex, 0, activeItem);

    return itemsCopy;
  }, [navItems, currentPage, centerIndex]);

  const handleNavPress = (id) => {
    if (id === 'Profile') {
      navigation.navigate('ProfilePage');
    } else {
      onPageChange(id);
    }
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]}>
      <View style={styles.container}>
        {orderedItems.map((item, index) => {
          const isCenter = index === centerIndex;

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.navItem}
              activeOpacity={0.8}
              onPress={() => handleNavPress(item.id)}
            >
              {isCenter ? (
                <>
                  <View style={styles.activeCircle}>
                    <Icon name={item.icon} size={styles.iconActive} color="#ffffff" />
                  </View>
                  <Text style={styles.activeLabel}>{item.label}</Text>
                </>
              ) : (
                <>
                  <Icon name={item.icon} size={styles.iconInactive} color="#d0d0d0" />
                  <Text style={styles.label}>{item.label}</Text>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

// ===== RESPONSIVE SCALING SYSTEM =====
const { width } = Dimensions.get('screen');

// Base width: iPhone 11 (375px) as reference
const guidelineBaseWidth = 375;

// Main scaling function
const scale = (size) => (width / guidelineBaseWidth) * size;

// Normalized sizing (rounded for performance)
const normalize = (size) => Math.round(scale(size));

// Device category detection
const isSmallDevice = width < 360;      // 320, smaller phones
const isMediumDevice = width >= 360 && width < 410; // 360, 375, 390
const isLargeDevice = width >= 410;     // 412, 414+

// ===== TYPOGRAPHY SCALE =====
const typography = {
  labelSmall: normalize(isSmallDevice ? 8 : 9),
  labelBase: normalize(isSmallDevice ? 9 : 10),
  labelActive: normalize(isSmallDevice ? 10 : 12),
};

// ===== SPACING SCALE (vertical: no percentages) =====
const spacing = {
  xs: normalize(2),
  sm: normalize(4),
  md: normalize(6),
  lg: normalize(8),
  xl: normalize(10),
  xxl: normalize(12),
  xxxl: normalize(16),
};

// ===== ICON SCALE =====
const iconSizes = {
  inactive: isSmallDevice ? 18 : 20,
  active: isSmallDevice ? 28 : 32,
};

// ===== ACTIVE CIRCLE DIMENSIONS =====
const activeCircleSize = normalize(isSmallDevice ? 64 : 72);
const activeCircleRadius = activeCircleSize / 2;
const activeCircleTop = normalize(isSmallDevice ? -12 : -16);

// ===== CONTAINER DIMENSIONS =====
const containerHeight = normalize(isSmallDevice ? 60 : 64);
const navItemHeight = normalize(isSmallDevice ? 72 : 80);

// ===== SHADOW CONFIG =====
const shadowConfig = {
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.15,
  shadowRadius: 8,
  elevation: 10,
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#f5f5f5',
  },

  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    backgroundColor: '#f5f5f5',
    height: containerHeight,
    minHeight: 56, // Minimum accessibility tap target
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: navItemHeight,
    minHeight: 56, // Accessibility: ensure 48dp+ tap target
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },

  label: {
    fontSize: typography.labelBase,
    color: '#d0d0d0',
    marginTop: spacing.md,
    fontWeight: '400',
    lineHeight: normalize(12),
    letterSpacing: 0.2,
  },

  activeLabel: {
    fontSize: typography.labelActive,
    color: '#333',
    marginTop: spacing.lg,
    fontWeight: '500',
    lineHeight: normalize(14),
    letterSpacing: 0.3,
  },

  activeCircle: {
    position: 'absolute',
    top: activeCircleTop,
    width: activeCircleSize,
    height: activeCircleSize,
    borderRadius: activeCircleRadius,
    backgroundColor: '#0AA550',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadowConfig,
  },

  // Icon size exports for JSX (workaround since inline JS not available)
  iconInactive: iconSizes.inactive,
  iconActive: iconSizes.active,
});