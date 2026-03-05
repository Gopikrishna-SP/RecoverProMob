import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions, Animated, TextInput } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { vendorService, profileService } from '../context/Api';
import { LinearGradient } from 'expo-linear-gradient';
import { Columns } from 'lucide-react-native';

const { width } = Dimensions.get('screen');
const guidelineBaseWidth = 375;
const normalize = (size) => Math.round((width / guidelineBaseWidth) * size);

// ─────────────────────────────────────────────────────────────────────────────
// DESIGN TOKENS (Refined, Premium System)
// ─────────────────────────────────────────────────────────────────────────────

const space = {
  p4: normalize(4),
  p8: normalize(8),
  p12: normalize(12),
  p16: normalize(16),
  p20: normalize(20),
  p24: normalize(24),
  p32: normalize(32),
  p40: normalize(40),
  p48: normalize(48),
};

const fontSize = {
  xs: normalize(11),
  sm: normalize(12),
  base: normalize(13),
  lg: normalize(15),
  xl: normalize(16),
  '2xl': normalize(18),
  '3xl': normalize(22),
  '4xl': normalize(26),
  '5xl': normalize(28),
  '6xl': normalize(32),
};

const colors = {
  background: '#F9FAFC',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFD',
  surfaceElevated: '#FCFDFE',
  surfaceInset: '#F5F7FC',

  textPrimary: '#0F1419',
  textSecondary: '#526472',
  textTertiary: '#8B94A3',
  textMuted: '#A8B3BE',

  primary: '#00A550',
  primaryLight: '#EEF2FF',
  primaryDark: '#00A550',

  success: '#059669',
  successLight: '#ECFDF5',

  warning: '#D97706',
  warningLight: '#FFFBEB',

  accent: '#7C3AED',
  accentLight: '#F3E8FF',

  info: '#0284C7',
  infoLight: '#F0F9FF',

  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  border: '#E5EAEF',
  divider: '#F1F3F6',

  pending: '#F59E0B',
  error: '#EF4444',
};

const shadows = {
  xs: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: normalize(1) },
    shadowOpacity: 0.04,
    shadowRadius: normalize(2),
    elevation: 1,
  },
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: normalize(2) },
    shadowOpacity: 0.05,
    shadowRadius: normalize(4),
    elevation: 1,
  },
  base: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.06,
    shadowRadius: normalize(8),
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: normalize(8) },
    shadowOpacity: 0.07,
    shadowRadius: normalize(16),
    elevation: 4,
  },
};

const radius = {
  sm: normalize(8),
  md: normalize(12),
  lg: normalize(14),
  xl: normalize(16),
  full: normalize(9999),
};

// ─────────────────────────────────────────────────────────────────────────────
// STYLESHEET (OPTIMIZED SPACING - SaaS Premium)
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Reduced top padding (16→12), optimized bottom padding
  content: {
    paddingHorizontal: space.p16,
    paddingTop: space.p12,
    paddingBottom: space.p32,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: space.p12,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '500',
    letterSpacing: 0.3,
  },

  /* ────────────────────── HEADER ────────────────────── */
  // Reduced padding (28→24 top, 24→20 bottom), tighter internal spacing
  headerSection: {
    paddingHorizontal: space.p20,
    paddingTop: space.p20,
    paddingBottom: space.p20,
    marginBottom: space.p24,
    borderRadius: radius.lg,
    overflow: 'hidden', // IMPORTANT
  },

  headerGradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.lg,
    opacity: 0.03,
  },

  welcomeLabel: {
    fontSize: fontSize.xs,
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '700',
    marginBottom: space.p8,
    letterSpacing: 3,
    textTransform: 'uppercase',
    padding: 4,
  },

  // Reduced bottom margin (16→12)
  greetingContainer: {
    marginBottom: space.p12,
  },

  greetingText: {
    fontSize: fontSize['6xl'],
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.3,
  },

  greetingSubtitle: {
    fontSize: fontSize.sm,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
    marginTop: space.p4,
    letterSpacing: 0.3,
  },

  dateTimeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: radius.md,
    padding: space.p12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  dateInfo: {
    flexDirection: 'column',
  },

  dateNumber: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: normalize(28),
  },

  dateLabel: {
    fontSize: fontSize.xs,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: space.p2,
    fontWeight: '400',
  },

  dateIconContainer: {
    opacity: 0.8,
  },

  /* ────────────────────── STATS GRID ────────────────────── */
  // Reduced spacing (32→24) - still maintains hierarchy but more compact
  statsContainer: {
    marginBottom: space.p24,
  },

  statsSectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    marginBottom: space.p8,
    letterSpacing: 0.4,
  },

  // Negative margin removed, proper spacing restored
  horizontalMetricsScroll: {
    marginHorizontal: normalize(-16),
    paddingHorizontal: space.p16,
    marginBottom: space.p16,
  },

  metricsRow: {
    gap: space.p8,
    paddingRight: space.p8,
  },

  // Optimized card height: 100-110px max, tighter padding
  metricCard: {
    minWidth: normalize(150),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p12,
    justifyContent: 'space-between',
    ...shadows.xs,
    borderWidth: 1,
    borderColor: colors.divider,
    minHeight: normalize(100),
  },

  metricCardFocused: {
    minWidth: normalize(180),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p12,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.divider,
    minHeight: normalize(100),
  },

  // Micro spacing: label to value reduced (8→4)
  metricLabel: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    fontWeight: '500',
    marginBottom: space.p4,
    letterSpacing: 0.3,
  },

  metricValue: {
    fontSize: fontSize['3xl'],
    fontWeight: '600',
    color: colors.textPrimary,
    lineHeight: normalize(28),
    marginBottom: space.p4,
  },



  trendText: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.success,
  },

  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.p12,
  },

  gridMetricCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: space.p12,
  },

  gridMetricLabel: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    fontWeight: '500',
    marginBottom: space.p8,
    letterSpacing: 0.3,
  },

  gridMetricValue: {
    fontSize: fontSize['3xl'],
    fontWeight: '600',
    color: colors.primary,
    lineHeight: normalize(32),
  },

  metricAccent: {
    width: normalize(4),
    height: normalize(24),
    borderRadius: radius.sm,
    marginRight: space.p12,
  },

  /* ────────────────────── STAT CARDS ────────────────────── */
  // Reduced gap (12→8) for tighter grouping
  statsFullWidth: {
    gap: space.p8,
    marginBottom: space.p32,
  },

  // Premium Collections Card - Elevated Design
  statCardCompact: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl, // Softer edges (16 instead of 12)
    paddingHorizontal: space.p20, // Consistent horizontal padding
    paddingVertical: space.p16, // Consistent vertical padding
    minHeight: normalize(110), // Increased height for premium feel
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.md, // Higher elevation shadow
    borderWidth: 1,
    borderColor: colors.divider,
  },

  statCardCompactFocused: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    paddingHorizontal: space.p20,
    paddingVertical: space.p16,
    minHeight: normalize(110),
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 2,
    borderColor: colors.primary + '30', // Light glow/outline around card
  },

  statCardCompactLeft: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: space.p16, // Micro spacing between label and icon
  },

  statCardIconBar: {
    width: normalize(6), // Slightly thicker
    height: normalize(64), // Taller accent bar
    borderRadius: radius.sm,
    marginRight: space.p16,
    // Rounded corners on accent bar with subtle glow
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.15,
    shadowRadius: normalize(8),
    elevation: 3,
  },

  statIconCompact: {
    width: normalize(56), // Increased icon size (44→56)
    height: normalize(56),
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingRight: 4
    // Icon background with slight transparency (handled in component)
  },

  statValueCompact: {
    fontSize: normalize(60),   // Super-large value
    fontWeight: '600',         // Bold for impact
    color: colors.primary,
    lineHeight: normalize(72), // Adjust line height
    letterSpacing: 2,         // Slight tighter
    textShadowColor: '#00000033', // subtle shadow
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  statLabelCompact: {
    fontSize: fontSize.xs,
    color: colors.textTertiary, // Muted complementary color
    fontWeight: '600', // Semi-bold font weight (500→600)
    marginTop: space.p4, // Micro spacing (p2→p4)
    letterSpacing: 0.5, // Slight letter spacing on label
  },

  collectionsContainer: {
  alignItems: 'center',
  justifyContent: 'center',
  marginVertical: space.p16,
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  paddingVertical: space.p24,
  paddingHorizontal: space.p16,
  marginBottom: space.p24,
  ...shadows.xs,
  borderWidth: 1,
  borderColor: colors.divider,
},

collectionsValueWrapper: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  columnGap: 0,
  marginBottom: space.p8,
},

collectionsValue: {
  fontSize: normalize(56),
  fontWeight: '500',
  color: colors.primary,
  lineHeight: normalize(60),
  paddingLeft: -40
},

collectionsLabel: {
  fontSize: fontSize.sm,
  fontWeight: '500',
  color: colors.textTertiary,
  textAlign: 'center',
  letterSpacing: 0.3,
},
  /* ────────────────────── TABLE / OFFICERS ────────────────────── */
  // Increased spacing between major sections (32–40pt): 32 maintained
  section: {
    marginBottom: space.p32,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.p12,
  },

  sectionTitle: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    marginBottom: space.p8,
    letterSpacing: 0.4,
  },

  sectionSubtitle: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.textTertiary,
    marginTop: space.p2,
  },

  searchFilterContainer: {
    flexDirection: 'row',
    gap: space.p8,
    marginBottom: space.p12,
  },

  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.p12,
    borderWidth: 1,
    borderColor: colors.border,
    height: normalize(40),
    ...shadows.xs,
  },

  searchInput: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    paddingHorizontal: space.p8,
  },

  filterButton: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.xs,
  },

  tableCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.xs,
  },

  // Table header with minimal styling
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: space.p12,
    paddingHorizontal: space.p16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  tableHeaderCell: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    letterSpacing: 0.3,
  },

  // Optimized row height: padding reduced (12→10), minHeight (56→48)
  tableRow: {
    flexDirection: 'row',
    paddingVertical: space.p10,
    paddingHorizontal: space.p16,
    alignItems: 'center',
    minHeight: normalize(48),
    borderBottomWidth: 0.5,
    borderBottomColor: colors.divider,
  },

  tableRowLast: {
    borderBottomWidth: 0,
  },

  tableCell: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    fontWeight: '500',
  },

  tableCellSecondary: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    fontWeight: '400',
  },

  // Reduced size: 36→32px, micro spacing: margin (12→8)
  avatarPlaceholder: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: space.p8,
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
  },

  avatarText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.primary,
  },

  officerInfo: {
    flex: 1,
  },

  officerName: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  officerRole: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: space.p2,
    fontWeight: '400',

  },

  onlineIndicator: {
    width: normalize(8),
    height: normalize(8),
    borderRadius: radius.full,
    backgroundColor: colors.success,
    position: 'absolute',
    bottom: 0,
    right: 0,
  },

  badge: {
    backgroundColor: colors.warningLight,
    paddingVertical: space.p4,
    paddingHorizontal: space.p8,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: normalize(32),
    borderWidth: 1,
    borderColor: colors.warning,
  },

  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.warning,
  },

  actionIconButton: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
  },

  /* ────────────────────── EMPTY STATE ────────────────────── */
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: normalize(140),
    borderWidth: 1,
    borderColor: colors.divider,
    borderStyle: 'dashed',
  },

  emptyText: {
    fontSize: fontSize.sm,
    color: colors.textTertiary,
    fontWeight: '500',
  },

  /* ────────────────────── ERROR ────────────────────── */
  errorBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p16,
    marginBottom: space.p16,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
    borderWidth: 1,
    borderColor: colors.warningLight,
    ...shadows.xs,
  },

  errorText: {
    color: colors.warning,
    fontSize: fontSize.sm,
    fontWeight: '600',
    marginBottom: space.p12,
  },

  retryBtn: {
    backgroundColor: colors.primary,
    paddingVertical: space.p10,
    paddingHorizontal: space.p16,
    borderRadius: radius.md,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },

  retryText: {
    color: '#ffffff',
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// REUSABLE METRIC CARD COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

const MetricCard = ({ label, value, icon, color, trend, comparison, accentColor }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPressIn={() => setIsHovered(true)}
      onPressOut={() => setIsHovered(false)}
      style={[
        styles.metricCard,
        isHovered && { transform: [{ scale: 1.02 }] },
      ]}
    >
      <View>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
      {trend && (
        <View style={styles.metricTrend}>
          <Icon name="trending-up" size={normalize(12)} color={colors.success} />
          <Text style={styles.trendText}>{trend}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPACT STAT CARD WITH ACCENT BAR
// ─────────────────────────────────────────────────────────────────────────────

const CompactStatCard = ({ label, value, icon, accentColor }) => {
  const [isPressed, setIsPressed] = useState(false);
  const scaleAnim = useState(new Animated.Value(1))[0];

  const handlePressIn = () => {
    setIsPressed(true);
    Animated.timing(scaleAnim, {
      toValue: 0.98,
      duration: 120,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    setIsPressed(false);
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: 150,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
      }}
    >
      <TouchableOpacity
        activeOpacity={0.95}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.statCardCompact,
          isPressed && styles.statCardCompactFocused, // Light glow/outline on press
          isPressed && {
            backgroundColor: colors.surfaceInset, // Highlighted background on press
          },
        ]}
      >
        <View style={styles.statCardCompactLeft}>
          <Text style={styles.statValueCompact}>{value}</Text>
          <Text style={styles.statLabelCompact}>{label}</Text>
        </View>
        <View
          style={[
            styles.statIconCompact,
            {
              backgroundColor: accentColor + '18', // Slightly more opaque for better icon visibility
            },
          ]}
        >
          <Icon name={icon} size={normalize(24)} color={accentColor} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function VendorAdminDash() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [firstName, setFirstName] = useState('User');
  const [lastName, setLastName] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    fetchDashboardData();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      try {
        const profileRes = await profileService.getProfile();
        setFirstName(profileRes.data.firstName || 'User');
        setLastName(profileRes.data.lastName || '');
      } catch (err) {
        console.warn('Profile fetch error:', err.message);
        setFirstName('User');
        setLastName('');
      }

      try {
        const statsRes = await vendorService.getDashboardStats();
        setStats(statsRes.data || {});
      } catch (err) {
        console.warn('Stats error:', err.message);
        setStats({});
      }

      try {
        const officersRes = await vendorService.getAllFieldOfficers();
        if (Array.isArray(officersRes.data)) {
          setOfficers(officersRes.data);
        } else if (officersRes.data && typeof officersRes.data === 'object') {
          setOfficers(Object.values(officersRes.data).flat());
        } else {
          setOfficers([]);
        }
      } catch (err) {
        console.warn('Officers error:', err.message);
        setOfficers([]);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to load dashboard data');
      setLoading(false);
      console.error('Fetch error:', err.message);
    }
  };

  const getDateDay = () => currentDate.getDate();

  const getDateMonthYear = () => {
    const options = { month: 'short', year: 'numeric' };
    const monthYear = currentDate.toLocaleDateString('en-IN', options);
    const day = currentDate.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase();
    return `${monthYear} · ${day}`;
  };

  const getInitials = (first, last) => {
    return ((first?.[0] || '') + (last?.[0] || '')).toUpperCase() || 'O';
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const WelcomeHeader = () => (
    <LinearGradient
      colors={['#00A550', '#009845']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.headerSection}
    >
      <View><Text style={styles.welcomeLabel}>{getTimeGreeting()}</Text></View>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{firstName}</Text>
        <Text style={styles.greetingSubtitle}>
          Here's what's happening with your operations
        </Text>
      </View>
      <View style={styles.dateTimeContainer}>
        <View style={styles.dateInfo}>
          <Text style={styles.dateNumber}>{getDateDay()}</Text>
          <Text style={styles.dateLabel}>{getDateMonthYear()}</Text>
        </View>
        <View style={styles.dateIconContainer}>
          <Icon name="calendar-outline" size={normalize(24)} color="#ffffff" />
        </View>
      </View>
    </LinearGradient>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading your dashboard...</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <WelcomeHeader />

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={fetchDashboardData} style={styles.retryBtn}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Key Metrics Section */}
          <View style={styles.statsContainer}>
            <Text style={styles.statsSectionLabel}>KEY METRICS</Text>

            {/* Grid Layout - 3 columns */}
            <View style={styles.metricsGrid}>
              <View style={styles.gridMetricCard}>
                <Text style={styles.gridMetricLabel}>Visit Completed</Text>
                <Text style={styles.gridMetricValue}>{stats?.visitsCompletedToday || 0}</Text>
              </View>
              <View style={styles.gridMetricCard}>
                <Text style={styles.gridMetricLabel}>Pending Visits</Text>
                <Text style={styles.gridMetricValue}>{stats?.visitsPendingToday || 0}</Text>
              </View>
              <View style={styles.gridMetricCard}>
                <Text style={styles.gridMetricLabel}>Active Cases</Text>
                <Text style={styles.gridMetricValue}>{stats?.totalActiveCases || 0}</Text>
              </View>
            </View>
          </View>

          {/* Collections Card */}
          <View style={styles.collectionsContainer}>
            <View style={styles.collectionsValueWrapper}>
              <Icon name="currency-inr" size={44} color="#526472" />
              <Text style={styles.collectionsValue}>
                {stats?.collectionsToday || 0}
              </Text>
            </View>
            <Text style={styles.collectionsLabel}>Today's Collection</Text>
          </View>

          {/* Field Officers Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>FIELD OFFICERS</Text>
              </View>
            </View>

            {officers.length > 0 ? (
              <View>
                <View style={styles.searchFilterContainer}>
                  <View style={styles.searchBar}>
                    <Icon
                      name="magnify"
                      size={normalize(18)}
                      color={colors.textMuted}
                    />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="Search officers..."
                      placeholderTextColor={colors.textMuted}
                    />
                  </View>
                </View>

                <View style={styles.tableCard}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.tableHeaderCell, { flex: 2 }]}>
                      Officer
                    </Text>
                    <Text
                      style={[
                        styles.tableHeaderCell,
                        { flex: 1, textAlign: 'center' },
                      ]}
                    >
                      Pending
                    </Text>
                    <Text
                      style={[
                        styles.tableHeaderCell,
                        { flex: 1, textAlign: 'right' },
                      ]}
                    >
                      Action
                    </Text>
                  </View>

                  <FlatList
                    data={officers}
                    keyExtractor={(item) =>
                      item.id?.toString() || Math.random().toString()
                    }
                    scrollEnabled={false}
                    renderItem={({ item, index }) => {
                      const pendingCount = item.pendingCount || item.pending || 0;
                      const isLast = index === officers.length - 1;

                      return (
                        <View
                          style={[
                            styles.tableRow,
                            isLast && styles.tableRowLast,
                          ]}
                        >
                          <View style={[{ flex: 2 }, { flexDirection: 'row', alignItems: 'center' }]}>
                            <View style={styles.avatarPlaceholder}>
                              <Text style={styles.avatarText}>
                                {getInitials(item.firstName, item.lastName)}
                              </Text>
                              <View style={styles.onlineIndicator} />
                            </View>
                            <View style={styles.officerInfo}>
                              <Text style={styles.officerName}>
                                {item.firstName && item.lastName
                                  ? `${item.firstName} ${item.lastName}`
                                  : item.name || 'N/A'}
                              </Text>
                              <Text style={styles.officerRole}>Field Officer</Text>
                            </View>
                          </View>

                          <View
                            style={[
                              { flex: 1 },
                              { justifyContent: 'center', alignItems: 'center' },
                            ]}
                          >
                            <View style={styles.badge}>
                              <Text style={styles.badgeText}>{pendingCount}</Text>
                            </View>
                          </View>

                          <TouchableOpacity
                            activeOpacity={0.6}
                            style={[{ flex: 1 }, { alignItems: 'flex-end' }]}
                          >
                            <View style={styles.actionIconButton}>
                              <Icon
                                name="arrow-right"
                                size={normalize(16)}
                                color={colors.primary}
                              />
                            </View>
                          </TouchableOpacity>
                        </View>
                      );
                    }}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <Icon
                  name="folder-open"
                  size={normalize(48)}
                  color={colors.textTertiary}
                  style={{ marginBottom: space.p16 }}
                />
                <Text style={styles.emptyText}>No field officers found</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
}