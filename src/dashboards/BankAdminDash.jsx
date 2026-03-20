import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
  TextInput,
  FlatList,
  Animated,
  StatusBar,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import logger from '../utils/logger';
import { getErrorMessage } from '../utils/errorHandler';

// ─────────────────────────────────────────────────────────────────────────────
// RESPONSIVE FOUNDATION
// ─────────────────────────────────────────────────────────────────────────────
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

  primary: '#0284C7',
  primaryLight: '#F0F9FF',
  primaryDark: '#0284C7',

  success: '#059669',
  successLight: '#ECFDF5',

  warning: '#D97706',
  warningLight: '#FFFBEB',

  error: '#DC2626',
  errorLight: '#FEF2F2',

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
  headerSection: {
    paddingHorizontal: space.p20,
    paddingTop: space.p20,
    paddingBottom: space.p20,
    marginBottom: space.p24,
    borderRadius: radius.lg,
    overflow: 'hidden',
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
  statsContainer: {
    marginBottom: space.p24,
  },

  statsSectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.textTertiary,
    marginBottom: space.p8,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },

  horizontalMetricsScroll: {
    marginHorizontal: normalize(-16),
    paddingHorizontal: space.p16,
    marginBottom: space.p16,
  },

  metricsRow: {
    gap: space.p12,
  },

  metricCard: {
    minWidth: normalize(160),
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p16,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },

  metricLabel: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.textTertiary,
    marginBottom: space.p8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  metricValue: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: space.p8,
  },

  metricIconContainer: {
    width: space.p40,
    height: space.p40,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ────────────────────── COMPACT STAT CARD ────────────────────── */
  statsFullWidth: {
    marginBottom: space.p24,
  },

  compactStatCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p16,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  compactStatContent: {
    flex: 1,
  },

  compactStatLabel: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.textTertiary,
    marginBottom: space.p4,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },

  compactStatValue: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.textPrimary,
  },

  compactStatIcon: {
    width: space.p48,
    height: space.p48,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ────────────────────── PENDING CARD ────────────────────── */
  pendingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p20,
    marginBottom: space.p24,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.sm,
  },

  pendingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: space.p16,
  },

  pendingTitleGroup: {
    flex: 1,
  },

  pendingTitle: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.textTertiary,
    marginBottom: space.p8,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  pendingAmount: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    color: colors.error,
  },

  pendingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.p8,
    paddingVertical: space.p12,
    paddingHorizontal: space.p16,
    backgroundColor: colors.errorLight,
    borderRadius: radius.md,
    marginBottom: space.p16,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },

  pendingText: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.error,
    flex: 1,
  },

  openButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: space.p12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.p8,
    minHeight: normalize(44),
    ...shadows.sm,
  },

  openButtonText: {
    fontSize: fontSize.base,
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ────────────────────── MODAL ────────────────────── */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },

  modalContainer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    height: '92%',
    paddingTop: space.p12,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.p20,
    paddingVertical: space.p16,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  modalTitle: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.textPrimary,
  },

  /* ────────────────────── LIST CONTAINER ────────────────────── */
  listContainer: {
    paddingHorizontal: space.p16,
    paddingTop: space.p16,
  },

  collectionItem: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.p16,
    marginBottom: space.p12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.xs,
  },

  itemInfo: {
    marginBottom: space.p12,
  },

  loanNumber: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: space.p6,
  },

  itemDetails: {
    gap: space.p6,
  },

  detailText: {
    fontSize: fontSize.xs,
    fontWeight: '500',
    color: colors.textSecondary,
  },

  amountBox: {
    paddingVertical: space.p12,
    paddingHorizontal: space.p16,
    backgroundColor: colors.successLight,
    borderRadius: radius.md,
    marginBottom: space.p16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },

  amount: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.success,
    textAlign: 'center',
  },

  /* ────────────────────── ACTION BUTTONS ────────────────────── */
  actionButtons: {
    flexDirection: 'row',
    gap: space.p8,
  },

  btn: {
    flex: 1,
    paddingVertical: space.p12,
    borderRadius: radius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.p6,
    minHeight: normalize(44),
  },

  approveBtn: {
    backgroundColor: colors.primary,
    ...shadows.xs,
  },

  rejectBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.error,
  },

  btnText: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: '#ffffff',
  },

  rejectBtnText: {
    color: colors.error,
  },

  /* ────────────────────── REJECTION INPUT ────────────────────── */
  reasonInputSection: {
    gap: space.p12,
  },

  reasonInput: {
    backgroundColor: colors.surfaceInset,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.p16,
    paddingVertical: space.p12,
    fontSize: fontSize.base,
    minHeight: normalize(80),
    textAlignVertical: 'top',
    color: colors.textPrimary,
  },

  submitBtn: {
    paddingVertical: space.p12,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: normalize(44),
  },

  submitBtnText: {
    fontSize: fontSize.base,
    fontWeight: '700',
    color: '#ffffff',
  },

  /* ────────────────────── EMPTY STATE ────────────────────── */
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: space.p48,
  },

  emptyText: {
    fontSize: fontSize.base,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: space.p16,
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// METRIC CARD COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const MetricCard = ({ label, value, icon, color }) => (
  <View style={styles.metricCard}>
    <Text style={styles.metricLabel}>{label}</Text>
    <Text style={[styles.metricValue, { color }]}>{value}</Text>
    <View style={[styles.metricIconContainer, { backgroundColor: `${color}15` }]}>
      <Icon name={icon} size={normalize(20)} color={color} />
    </View>
  </View>
);

// ─────────────────────────────────────────────────────────────────────────────
// COMPACT STAT CARD COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
const CompactStatCard = ({ label, value, icon, accentColor }) => (
  <View style={styles.compactStatCard}>
    <View style={styles.compactStatContent}>
      <Text style={styles.compactStatLabel}>{label}</Text>
      <Text style={styles.compactStatValue}>{value}</Text>
    </View>
    <View style={[styles.compactStatIcon, { backgroundColor: `${accentColor}15` }]}>
      <Icon name={icon} size={normalize(24)} color={accentColor} />
    </View>
  </View>
);

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function BankAdminDash() {
  const { apiClient } = useAuth();
  const [loading, setLoading] = useState(true);
  const [firstName, setFirstName] = useState('Bank Admin');
  const [currentDate] = useState(new Date());
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Dashboard Stats
  const [stats, setStats] = useState({
    totalCaseValue: 0,
    totalCollection: 0,
    todayCollections: 0,
    yesterdayCollection: 0,
    pendingForApproval: 0,
  });

  // Unapproved Collections
  const [unapprovedCollections, setUnapprovedCollections] = useState([]);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [approvingId, setApprovingId] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reasonInputId, setReasonInputId] = useState(null);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  useEffect(() => {
    if (apiClient) {
      fetchData();
    }
  }, [apiClient]);

  const fetchData = async () => {
    let isMounted = true;
    try {
      setLoading(true);

      // Fetch dashboard stats
      const statsRes = await apiClient.get('/bank/dashboard/stats');
      if (isMounted && statsRes && statsRes.data) {
        const safeStats = {
          totalCaseValue: statsRes.data.totalCaseValue || 0,
          totalCollection: statsRes.data.totalCollection || 0,
          todayCollections: statsRes.data.todayCollections || 0,
          yesterdayCollection: statsRes.data.yesterdayCollection || 0,
          pendingForApproval: statsRes.data.pendingForApproval || 0,
        };
        setStats(safeStats);
      }

      // Fetch unapproved collections
      const collectionsRes = await apiClient.get('/bank/dashboard/collections/pending');
      if (isMounted) {
        const safeCollections = Array.isArray(collectionsRes?.data) ? collectionsRes.data : [];
        setUnapprovedCollections(safeCollections);
      }

      if (isMounted) {
        setLoading(false);
      }
    } catch (err) {
      if (isMounted) {
        const userMessage = getErrorMessage(err);
        logger.error('Dashboard fetch error', { message: err.message });
        Alert.alert('Error', userMessage);
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
    };
  };

  const formatCurrency = (value) => {
    if (value === null || value === undefined || isNaN(value)) return '₹0.00';
    return `₹${parseFloat(value).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // 🔥 APPROVE COLLECTION
  const handleApprove = async (id) => {
    if (!id) {
      Alert.alert('Error', 'Invalid collection ID');
      return;
    }

    try {
      setApprovingId(id);
      const res = await apiClient.post(`/bank/dashboard/collections/${id}/approve`);

      if (res && res.data && res.data.success) {
        Alert.alert('Success', 'Collection approved successfully');
        fetchData();
      } else {
        Alert.alert('Error', 'Failed to approve collection');
      }
    } catch (err) {
      const userMessage = getErrorMessage(err);
      logger.error('Approve error', { message: err.message });
      Alert.alert('Error', userMessage);
    } finally {
      setApprovingId(null);
    }
  };

  // 🔥 REJECT COLLECTION
  const handleReject = async (id) => {
    if (!id) {
      Alert.alert('Error', 'Invalid collection ID');
      return;
    }

    if (!rejectReason.trim()) {
      Alert.alert('Error', 'Please enter rejection reason');
      return;
    }

    try {
      setRejectingId(id);
      const res = await apiClient.post(`/bank/dashboard/collections/${id}/reject`, {
        reason: rejectReason,
      });

      if (res && res.data && res.data.success) {
        Alert.alert('Success', 'Collection rejected successfully');
        setReasonInputId(null);
        setRejectReason('');
        fetchData();
      } else {
        Alert.alert('Error', 'Failed to reject collection');
      }
    } catch (err) {
      const userMessage = getErrorMessage(err);
      logger.error('Reject error', { message: err.message });
      Alert.alert('Error', userMessage);
    } finally {
      setRejectingId(null);
    }
  };

  const getDateDay = () => currentDate.getDate();

  const getDateMonthYear = () => {
    const options = { month: 'short', year: 'numeric' };
    const monthYear = currentDate.toLocaleDateString('en-IN', options);
    const day = currentDate.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase();
    return `${monthYear} · ${day}`;
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const WelcomeHeader = () => (
    <LinearGradient
      colors={['#1E40AF', '#0284C7', '#06B6D4']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.headerSection}
    >
      <View><Text style={styles.welcomeLabel}>{getTimeGreeting()}</Text></View>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{firstName}</Text>
        <Text style={styles.greetingSubtitle}>
          Here's your collection overview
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
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <WelcomeHeader />

          {/* Key Metrics Section */}
          <View style={styles.statsContainer}>
            <Text style={styles.statsSectionLabel}>KEY METRICS</Text>

            {/* Horizontal Scrolling Metrics */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalMetricsScroll}
              contentContainerStyle={styles.metricsRow}
            >
              <MetricCard
                label="Case Value"
                value={formatCurrency(stats.totalCaseValue)}
                icon="briefcase-outline"
                color={colors.primary}
              />
              <MetricCard
                label="Today"
                value={formatCurrency(stats.todayCollections)}
                icon="cash-plus"
                color={colors.success}
              />
              <MetricCard
                label="Total"
                value={formatCurrency(stats.totalCollection)}
                icon="chart-line"
                color={colors.primary}
              />
              <MetricCard
                label="Yesterday"
                value={formatCurrency(stats.yesterdayCollection)}
                icon="calendar-check"
                color={colors.warning}
              />
            </ScrollView>
          </View>

          {/* Pending For Approval Card */}
          <View style={styles.statsFullWidth}>
            <View style={styles.pendingCard}>
              <View style={styles.pendingHeader}>
                <View style={styles.pendingTitleGroup}>
                  <Text style={styles.pendingTitle}>Pending for Approval</Text>
                  <Text style={styles.pendingAmount}>
                    {formatCurrency(stats.pendingForApproval)}
                  </Text>
                </View>
              </View>

              <View style={styles.pendingInfo}>
                <Icon name="alert-circle" size={normalize(18)} color={colors.error} />
                <Text style={styles.pendingText}>
                  {unapprovedCollections.length} collection(s) awaiting approval
                </Text>
              </View>

              <TouchableOpacity
                style={styles.openButton}
                onPress={() => setShowModal(true)}
                activeOpacity={0.7}
              >
                <Icon name="check-circle-outline" size={normalize(18)} color="#ffffff" />
                <Text style={styles.openButtonText}>View & Approve</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* MODAL: Unapproved Collections */}
      <Modal
        visible={showModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Approvals ({unapprovedCollections.length})
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)} activeOpacity={0.6}>
                <Icon name="close" size={normalize(24)} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {/* Collections List */}
            <FlatList
              data={unapprovedCollections}
              keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
              contentContainerStyle={styles.listContainer}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Icon
                    name="folder-open"
                    size={normalize(48)}
                    color={colors.textTertiary}
                  />
                  <Text style={styles.emptyText}>No pending approvals</Text>
                </View>
              }
              renderItem={({ item }) => {
                if (!item || !item.id) return null;

                return (
                  <View style={styles.collectionItem}>
                    {/* Collection Info */}
                    <View style={styles.itemInfo}>
                      <Text style={styles.loanNumber}>{item.loanNumber || 'N/A'}</Text>
                      <View style={styles.itemDetails}>
                        <Text style={styles.detailText}>
                          <Text style={{ fontWeight: '600' }}>Officer: </Text>
                          {item.createdBy || 'N/A'}
                        </Text>
                        <Text style={styles.detailText}>
                          <Text style={{ fontWeight: '600' }}>Date: </Text>
                          {item.visitDate || 'N/A'}
                        </Text>
                      </View>
                    </View>

                    {/* Amount */}
                    <View style={styles.amountBox}>
                      <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
                    </View>

                    {/* Approval/Rejection Section */}
                    {reasonInputId === item.id ? (
                      // Rejection reason input
                      <View style={styles.reasonInputSection}>
                        <TextInput
                          style={styles.reasonInput}
                          placeholder="Enter rejection reason..."
                          placeholderTextColor={colors.textMuted}
                          value={rejectReason}
                          onChangeText={setRejectReason}
                          multiline
                        />
                        <TouchableOpacity
                          style={[styles.submitBtn, { backgroundColor: colors.error }]}
                          onPress={() => handleReject(item.id)}
                          disabled={rejectingId === item.id}
                          activeOpacity={0.7}
                        >
                          {rejectingId === item.id ? (
                            <ActivityIndicator color="#ffffff" size="small" />
                          ) : (
                            <Text style={styles.submitBtnText}>Confirm Rejection</Text>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.submitBtn, { backgroundColor: colors.textTertiary }]}
                          onPress={() => {
                            setReasonInputId(null);
                            setRejectReason('');
                          }}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.submitBtnText}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      // Approve/Reject buttons
                      <View style={styles.actionButtons}>
                        <TouchableOpacity
                          style={[styles.btn, styles.approveBtn]}
                          onPress={() => handleApprove(item.id)}
                          disabled={approvingId === item.id}
                          activeOpacity={0.7}
                        >
                          {approvingId === item.id ? (
                            <ActivityIndicator color="#ffffff" size="small" />
                          ) : (
                            <>
                              <Icon
                                name="check-circle"
                                size={normalize(16)}
                                color="#ffffff"
                              />
                              <Text style={styles.btnText}>Approve</Text>
                            </>
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.btn, styles.rejectBtn]}
                          onPress={() => setReasonInputId(item.id)}
                          disabled={approvingId === item.id}
                          activeOpacity={0.6}
                        >
                          <Icon name="close-circle" size={normalize(16)} color={colors.error} />
                          <Text style={[styles.btnText, styles.rejectBtnText]}>Reject</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
}