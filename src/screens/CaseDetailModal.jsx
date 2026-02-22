import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

// ==========================
// RESPONSIVE FOUNDATION
// ==========================
const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

// ==========================
// UNIFIED COLOR PALETTE
// ==========================
const colors = {
  // Primary Colors
  primary: '#2563eb',
  primaryLight: '#eff6ff',

  // Status Colors
  success: '#16a34a',
  successLight: '#ecfdf5',
  error: '#ef4444',
  errorLight: '#fef2f2',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  info: '#3b82f6',
  infoLight: '#eff6ff',

  // Text Colors
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textTertiary: '#94a3b8',
  textDisabled: '#cbd5e1',

  // Background Colors
  background: '#f1f5f9',
  surface: '#ffffff',

  // Border Colors
  border: '#e5e7eb',
  borderLight: '#f1f5f9',

  // Admin/Role Colors
  adminRed: '#ef4444',
  foGreen: '#10b981',
  vendorAmber: '#f59e0b',
  defaultGreen: '#16a34a',
};

// ==========================
// SPACING SYSTEM
// ==========================
const spacing = {
  xxs: normalize(4),
  xs: normalize(8),
  sm: normalize(12),
  md: normalize(16),
  lg: normalize(24),
  xl: normalize(32),
  xxl: normalize(40),
};

// ==========================
// ELEVATION SYSTEM
// ==========================
const shadows = {
  level1: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: normalize(2) },
    shadowOpacity: 0.04,
    shadowRadius: normalize(4),
    elevation: 2,
  },
  level2: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: normalize(4) },
    shadowOpacity: 0.06,
    shadowRadius: normalize(8),
    elevation: 4,
  },
};

export default function CaseDetailModal({
  visible,
  caseData,
  onClose,
  onAddressSelect,
}) {
  const insets = useSafeAreaInsets();
  const { apiClient } = useAuth();
  const [fullCaseData, setFullCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible && caseData?.loanNumber) {
      fetchCaseDetails();
    }
  }, [visible, caseData?.loanNumber]);

  const fetchCaseDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!apiClient) {
        throw new Error('API client not configured');
      }

      console.log('📋 Fetching case details for:', caseData.loanNumber);
      const response = await apiClient.get('/fe/cases');

      // Find matching case by loanNumber
      const matchedCase = Array.isArray(response.data)
        ? response.data.find((c) => c.loanNumber === caseData.loanNumber)
        : response.data;

      if (matchedCase) {
        setFullCaseData(matchedCase);
      } else {
        setError('Case details not found');
      }
    } catch (err) {
      console.error('❌ Error fetching case details:', err);
      setError(err.response?.data?.message || 'Failed to fetch case details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      visited: {
        color: colors.foGreen,
        bg: colors.successLight,
        icon: 'check-circle',
      },
      assigned: {
        color: colors.vendorAmber,
        bg: colors.warningLight,
        icon: 'alert-circle',
      },
      pending: { color: '#be185d', bg: '#fce7f3', icon: 'clock' },
      inprogress: {
        color: colors.primary,
        bg: colors.infoLight,
        icon: 'progress-clock',
      },
    };
    return configs[status] || configs.inprogress;
  };

  const displayData = fullCaseData || caseData;

  if (!displayData) return null;

  const statusConfig = getStatusConfig(displayData.status || 'inprogress');

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View
        style={[
          styles.container,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Icon
              name="chevron-left"
              size={normalize(28)}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Case Details</Text>
          <View style={{ width: normalize(40) }} />
        </View>

        {/* Loading State */}
        {loading && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading case details...</Text>
          </View>
        )}

        {/* Error State */}
        {error && !loading && (
          <View style={styles.centerContainer}>
            <Icon
              name="alert-circle"
              size={normalize(48)}
              color={colors.error}
            />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={fetchCaseDetails}
              activeOpacity={0.7}
            >
              <Icon
                name="refresh"
                size={normalize(16)}
                color={colors.surface}
              />
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Content */}
        {!loading && !error && (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Identity Card */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.titleGroup}>
                  <Text style={styles.cardTitle}>
                    {displayData.borrowerName || displayData.customerName}
                  </Text>
                  <Text style={styles.cardSubtitle}>
                    {displayData.loanNumber}
                  </Text>
                </View>
                <View
                  style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
                >
                  <Icon
                    name={statusConfig.icon}
                    size={normalize(14)}
                    color={statusConfig.color}
                  />
                  <Text
                    style={[
                      styles.statusBadgeText,
                      { color: statusConfig.color },
                    ]}
                  >
                    {displayData.status || 'inprogress'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Financial Section */}
            <View style={styles.sectionLabel}>
              <Text style={styles.sectionTitle}>Financial Information</Text>
            </View>
            <View style={styles.card}>
              <DetailRow
                icon="currency-inr"
                label="Loan Amount"
                value={`₹${displayData.posAmount || 0}`}
              />
              <Divider />
              <DetailRow
                icon="cash"
                label="EMI"
                value={`₹${displayData.emi || 0}`}
              />
              <Divider />
              <DetailRow
                icon="alert"
                label="EMI Overdue"
                value={`₹${displayData.emiOverdue || 0}`}
              />
              <Divider />
              <DetailRow
                icon="calculator"
                label="EMI Due Count"
                value={displayData.emiDueCount || 0}
              />
            </View>

            {/* Contact Section */}
            <View style={styles.sectionLabel}>
              <Text style={styles.sectionTitle}>Contact Information</Text>
            </View>
            <View style={styles.card}>
              <DetailRow
                icon="phone"
                label="Phone"
                value={displayData.mobile || 'N/A'}
              />
              {displayData.coApplicant1Name && (
                <>
                  <Divider />
                  <DetailRow
                    icon="account"
                    label="Co-Applicant"
                    value={displayData.coApplicant1Name}
                  />
                </>
              )}
              {displayData.coApplicant1Mobile && (
                <>
                  <Divider />
                  <DetailRow
                    icon="phone"
                    label="Co-App Phone"
                    value={displayData.coApplicant1Mobile}
                  />
                </>
              )}
            </View>

            {/* Location Section */}
            <View style={styles.sectionLabel}>
              <Text style={styles.sectionTitle}>Location & Addresses</Text>
            </View>
            <View style={styles.card}>
              <DetailRow
                icon="map-marker"
                label="Location"
                value={displayData.location || 'N/A'}
              />
              {displayData.addressPriority1 && (
                <>
                  <Divider />
                  <TouchableOpacity
                    onPress={() =>
                      onAddressSelect?.(displayData.addressPriority1)
                    }
                    activeOpacity={0.7}
                  >
                    <View style={styles.addressBox}>
                      <Icon
                        name="home"
                        size={normalize(16)}
                        color={colors.primary}
                      />
                      <View style={styles.addressContent}>
                        <Text style={styles.addressLabel}>
                          Primary Address
                        </Text>
                        <Text style={styles.addressText}>
                          {displayData.addressPriority1}
                        </Text>
                      </View>
                      <Icon
                        name="chevron-right"
                        size={normalize(20)}
                        color={colors.textTertiary}
                      />
                    </View>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {/* Status Section */}
            <View style={styles.sectionLabel}>
              <Text style={styles.sectionTitle}>Status Information</Text>
            </View>
            <View style={styles.card}>
              <DetailRow
                icon="tag"
                label="Segment"
                value={displayData.segment || 'N/A'}
              />
              <Divider />
              <DetailRow
                icon="flag"
                label="Opening Bucket"
                value={displayData.openingBucket || 'N/A'}
              />
              <Divider />
              <DetailRow
                icon="archive"
                label="Bucket Tag"
                value={displayData.bktTag || 'N/A'}
              />
            </View>

            {/* Additional Info */}
            {(displayData.securitization || displayData.warrant) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Additional Details</Text>
                </View>
                <View style={styles.card}>
                  {displayData.securitization && (
                    <>
                      <DetailRow
                        icon="security"
                        label="Securitization"
                        value={displayData.securitization}
                      />
                      <Divider />
                    </>
                  )}
                  {displayData.warrant && (
                    <DetailRow
                      icon="document-text"
                      label="Warrant"
                      value={displayData.warrant}
                    />
                  )}
                </View>
              </>
            )}
          </ScrollView>
        )}

        {/* Footer */}
        {!loading && (
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <Text style={[styles.buttonText, { color: colors.surface }]}>
                Close
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

function DetailRow({ icon, label, value }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Icon name={icon} size={normalize(16)} color={colors.primary} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

// ==========================
// ENTERPRISE STYLES
// ==========================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // --------------------------
  // HEADER
  // --------------------------
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    ...shadows.level1,
  },

  backButton: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(8),
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: normalize(18),
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },

  // --------------------------
  // SCROLL VIEW
  // --------------------------
  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xl,
  },

  // --------------------------
  // CARD
  // --------------------------
  card: {
    backgroundColor: colors.surface,
    borderRadius: normalize(14),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.level1,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },

  titleGroup: {
    flex: 1,
  },

  cardTitle: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },

  cardSubtitle: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: colors.textTertiary,
  },

  // --------------------------
  // STATUS BADGE
  // --------------------------
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: normalize(10),
  },

  statusBadgeText: {
    fontSize: normalize(11),
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // --------------------------
  // SECTION LABEL
  // --------------------------
  sectionLabel: {
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },

  sectionTitle: {
    fontSize: normalize(12),
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.textTertiary,
  },

  // --------------------------
  // DETAIL ROW
  // --------------------------
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },

  detailIcon: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(8),
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: normalize(2),
  },

  detailContent: {
    flex: 1,
    justifyContent: 'center',
  },

  detailLabel: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: spacing.xs,
  },

  detailValue: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.textSecondary,
  },

  // --------------------------
  // DIVIDER
  // --------------------------
  divider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginVertical: spacing.md,
  },

  // --------------------------
  // ADDRESS BOX
  // --------------------------
  addressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },

  addressContent: {
    flex: 1,
  },

  addressLabel: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: spacing.xs,
  },

  addressText: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: colors.textSecondary,
    lineHeight: normalize(18),
  },

  // --------------------------
  // FOOTER & BUTTONS
  // --------------------------
  footer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },

  button: {
    height: normalize(44),
    minHeight: 48,
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonPrimary: {
    backgroundColor: colors.primary,
  },

  buttonSecondary: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },

  buttonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  // --------------------------
  // STATES
  // --------------------------
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },

  loadingText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: colors.textTertiary,
  },

  errorText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.error,
    textAlign: 'center',
    paddingHorizontal: spacing.lg,
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: normalize(10),
  },

  retryButtonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.surface,
  },
});