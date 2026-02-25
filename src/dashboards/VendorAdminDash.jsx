import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View, Dimensions } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { vendorService } from '../context/Api';

// ─────────────────────────────────────────────────────────────────────────────
// NORMALIZE FUNCTION - MUST BE FIRST (used by all other constants)
// ─────────────────────────────────────────────────────────────────────────────

const { width } = Dimensions.get('screen');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE SCALING SYSTEM (Base: 375px)
// ─────────────────────────────────────────────────────────────────────────────

const DESIGN_WIDTH = 375;
const DESIGN_HEIGHT = 812;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

/**
 * Normalize function: scales all values based on screen width
 * Reference device: iPhone 12 Pro (375px)
 * Supports: 320px (iPhone SE) → 414px+ (iPhone 13 Pro Max, Android)
 */

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE SPACING SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

const baseSpacing = {
  xxs: normalize(4),      // 4 → 3.4–4.4
  xs: normalize(8),       // 8 → 6.8–8.8
  sm: normalize(12),      // 12 → 10.2–13.2
  md: normalize(16),      // 16 → 13.6–17.6
  lg: normalize(20),      // 20 → 17–23
  xl: normalize(24),      // 24 → 20.4–26.4
  xxl: normalize(32),     // 32 → 27.2–35.2
  xxxl: normalize(40),    // 40 → 34–44
};

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE TYPOGRAPHY SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

const fontSize = {
  xs: normalize(11),      // Micro labels, table headers
  sm: normalize(12),      // Small text, captions
  base: normalize(14),    // Body text, secondary
  lg: normalize(15),      // Table cells, primary body
  xl: normalize(16),      // Large body, buttons
  '2xl': normalize(18),   // Section subtitles
  '3xl': normalize(22),   // Section titles
  '4xl': normalize(26),   // Card subtitles
  '5xl': normalize(30),   // Major stats
  '6xl': normalize(34),   // Page headers
};

// ─────────────────────────────────────────────────────────────────────────────
// COLOR PALETTE (Premium, Accessible)
// ─────────────────────────────────────────────────────────────────────────────

const colors = {
  // Backgrounds
  background: '#f8f9fb',
  surface: '#ffffff',
  surfaceAlt: '#fafbfc',

  // Text
  textPrimary: '#0f172a',      // Slate-900
  textSecondary: '#64748b',    // Slate-500
  textTertiary: '#94a3b8',     // Slate-400
  textInverse: '#ffffff',

  // Borders & Dividers
  borderLight: '#e2e8f0',       // Slate-200
  borderMedium: '#cbd5e1',      // Slate-300

  // Semantic Colors
  primary: '#2563eb',           // Blue-600
  primaryLight: '#eff6ff',      // Blue-50

  success: '#10b981',           // Emerald-500
  successLight: '#ecfdf5',      // Emerald-50

  warning: '#f97316',           // Orange-500
  warningLight: '#fff7ed',      // Orange-50

  info: '#2563eb',              // Blue-600
  infoLight: '#eff6ff',         // Blue-50

  accent: '#a855f7',            // Purple-500
  accentLight: '#faf5ff',       // Purple-50

  error: '#ef4444',             // Red-500
  errorLight: '#fef2f2',        // Red-50
};

// ─────────────────────────────────────────────────────────────────────────────
// SHADOW SYSTEM (Premium Elevation)
// ─────────────────────────────────────────────────────────────────────────────

const shadows = {
  level0: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  level1: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(1) },
    shadowOpacity: 0.08,
    shadowRadius: normalize(3),
    elevation: 2,
  },
  level2: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.12,
    shadowRadius: normalize(6),
    elevation: 4,
  },
  level3: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(8) },
    shadowOpacity: 0.15,
    shadowRadius: normalize(12),
    elevation: 8,
  },
  level4: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(12) },
    shadowOpacity: 0.18,
    shadowRadius: normalize(16),
    elevation: 12,
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// BORDER RADIUS SYSTEM
// ─────────────────────────────────────────────────────────────────────────────

const borderRadius = {
  sm: normalize(8),
  md: normalize(12),
  lg: normalize(16),
  xl: normalize(18),
  full: normalize(9999),
};

// ─────────────────────────────────────────────────────────────────────────────
// TOUCH TARGET SIZING (Minimum 44x44 for accessibility)
// ─────────────────────────────────────────────────────────────────────────────

const touchTargets = {
  small: normalize(36),
  default: normalize(44),
  large: normalize(48),
};

// ─────────────────────────────────────────────────────────────────────────────
// STYLE SHEET
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    paddingHorizontal: normalize(16),
    paddingTop: normalize(16),
    paddingBottom: normalize(32),
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },

  loadingText: {
    marginTop: normalize(12),
    fontSize: normalize(14),
    color: '#64748b',
    fontWeight: '500',
  },

  /* ---------------- ERROR ---------------- */

  errorBox: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: baseSpacing.md,
    marginBottom: baseSpacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.error,
    ...shadows.level1,
  },

  errorText: {
    color: colors.error,
    fontSize: fontSize.base,
    fontWeight: '500',
    marginBottom: baseSpacing.sm,
  },

  retryBtn: {
    backgroundcolor: colors.primary,
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(18),
    borderRadius: normalize(8),
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },

  retryText: {
    color: '#ffffff',
    fontSize: normalize(14),
    fontWeight: '600',
  },

  /* ---------------- STATS GRID ---------------- */

  statsContainer: {
    marginBottom: normalize(24),
    gap: normalize(12),
  },

  statsRow: {
    flexDirection: 'row',
    gap: normalize(12),
  },

  statCardWrapper: {
    flex: 1,
  },

  statCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: baseSpacing.lg,
    minHeight: normalize(110),
    justifyContent: 'space-between',
    ...shadows.level2,
  },

  statCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  statLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: baseSpacing.xs,
  },

  statValue: {
    fontSize: fontSize['4xl'],
    fontWeight: '800',
    color: colors.textPrimary,
  },


  /* ---------------- SECTION ---------------- */

  section: {
    marginBottom: normalize(24),
  },

  sectionTitle: {
    fontSize: normalize(18),
    fontWeight: '700',
    color: '#0f172a',
  },

  sectionSubtitle: {
    fontSize: normalize(14),
    color: '#64748b',
    marginTop: normalize(4),
    marginBottom: normalize(16),
    fontWeight: '500',
  },

  /* ---------------- TABLE CARD ---------------- */

  tableCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.level1,
  },

  tableHeader: {
    flexDirection: 'row',
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(12),
    backgroundColor: colors.surfaceAlt,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },

  tableHeaderCell: {
    fontSize: normalize(12),
    fontWeight: '700',
    color: '#94a3b8',
    letterSpacing: 0.5,
  },

  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(14),
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },

  tableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15,23,42,0.05)',
  },

  tableCell: {
    fontSize: normalize(14),
    color: '#0f172a',
    fontWeight: '600',
  },

  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: baseSpacing.sm,
    paddingVertical: baseSpacing.xs,
    borderRadius: borderRadius.md,
  },

  viewBtnText: {
    fontSize: normalize(13),
    color: colors.primary,
    fontWeight: '600',
    marginLeft: normalize(6),
  },

  /* ---------------- EMPTY ---------------- */

  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    paddingVertical: normalize(48),
    alignItems: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  emptyText: {
    fontSize: normalize(14),
    color: '#94a3b8',
    fontWeight: '500',
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export default function VendorAdminDash() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [officers, setOfficers] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Use vendorService instead of direct axios
      try {
        const statsRes = await vendorService.getDashboardStats();
        setStats(statsRes.data || {});
      } catch (err) {
        console.warn('Stats error:', err.message);
        setStats({});
      }

      // ✅ Use vendorService instead of direct axios
      try {
        const officersRes = await vendorService.getAllFieldOfficers();
        if (Array.isArray(officersRes.data)) {
          setOfficers(officersRes.data);
        } else if (officersRes.data && typeof officersRes.data === 'object') {
          // If response is an object with array inside, extract it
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

  const StatCard = ({ label, value, icon, color }) => (
    <View style={[
      styles.statCard,
      {
        backgroundColor: colors.surface,
        borderLeftWidth: normalize(2),
        borderLeftColor: color
      }
    ]}>
      <View style={styles.statCardTop}>
        <View>
          <Text style={styles.statLabel}>{label}</Text>
          <Text style={styles.statValue}>{value}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>

        {/* Error Message */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchDashboardData} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Grid - 2x2 */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Visits Pending Today"
                value={stats?.visitsPendingToday || 0}
                icon="clock-outline"
                color="#cbd5e1"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Collections Today"
                value={`₹${stats?.collectionsToday || 0}`}
                icon="account-multiple"
                color="#cbd5e1"
              />
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Visits Completed Today"
                value={stats?.visitsCompletedToday || 0}
                icon="check-circle"
                color="#cbd5e1"
              />
            </View>
            <View style={styles.statCardWrapper}>
              <StatCard
                label="Total Active Cases"
                value={stats?.totalActiveCases || 0}
                icon="briefcase"
                color="#cbd5e1"
              />
            </View>
          </View>
        </View>

        {/* Field Officers Section */}
        <View style={styles.section}>

          {officers.length > 0 ? (
            <View style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={[styles.tableHeaderCell, { flex: 2 }]}>NAME</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'center' }]}>PENDING</Text>
                <Text style={[styles.tableHeaderCell, { flex: 1, textAlign: 'right' }]}>ACTION</Text>
              </View>

              <FlatList
                data={officers}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                scrollEnabled={false}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.tableRow,
                      index < officers.length - 1 && styles.tableRowBorder,
                    ]}
                  >
                    <Text style={[styles.tableCell, { flex: 2 }]}>
                      {item.firstName && item.lastName
                        ? `${item.firstName} ${item.lastName}`
                        : item.name || 'N/A'}
                    </Text>
                    <Text style={[styles.tableCell, { flex: 1, textAlign: 'center' }]}>
                      {item.pendingCount || item.pending || 0}
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[styles.tableCell, { flex: 1, alignItems: 'flex-end' }]}
                    >
                      <View style={styles.viewBtn}>
                        <Icon name="eye" size={normalize(14)} color={colors.primary} />
                        <Text style={styles.viewBtnText}>View</Text>
                      </View>
                    </TouchableOpacity>
                  </View>
                )}
              />
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No field officers found</Text>
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}