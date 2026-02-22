import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Dimensions,
  FlatList,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

// ==========================
// UNIFIED COLOR PALETTE
// ==========================
const colors = {
  // Primary Colors
  primary: '#475569',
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

export default function AddressListModal({ visible, caseData, onClose, onSelectAddress }) {
  const insets = useSafeAreaInsets();
  const { apiClient } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible && caseData?.loanNumber) {
      fetchAddresses();
    }
  }, [visible, caseData?.loanNumber]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!apiClient || !caseData?.loanNumber) {
        throw new Error('Required data missing');
      }

      console.log('📍 Fetching addresses for:', caseData.loanNumber);
      const response = await apiClient.get(`/fe/cases/${caseData.loanNumber}/addresses`);

      const addressList = Array.isArray(response.data) ? response.data : [];
      console.log('✅ Addresses fetched:', addressList.length);

      setAddresses(addressList);

      if (addressList.length === 0) {
        setError('No addresses found for this case');
      }
    } catch (err) {
      console.error('❌ Error fetching addresses:', err);
      const errorMsg =
        err.response?.status === 404
          ? 'Case not found'
          : err.response?.data?.message || 'Failed to fetch addresses';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAddress = (address) => {
    console.log('📍 Selected address:', address);
    onSelectAddress?.(address);
    onClose();
  };

  const renderAddressItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.addressItem}
      onPress={() => handleSelectAddress(item)}
      activeOpacity={0.75}
    >
      <View style={styles.addressItemLeft}>
        <View style={styles.addressNumberBox}>
          <Text style={styles.addressNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.addressContent}>
          <Text style={styles.addressItemText} numberOfLines={2}>
            {item}
          </Text>
        </View>
      </View>
      <Icon name="chevron-right" size={normalize(20)} color={colors.textTertiary} />
    </TouchableOpacity>
  );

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
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Visit Addresses</Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {caseData?.borrowerName || 'Select an address'}
            </Text>
          </View>
          <View style={{ width: normalize(40) }} />
        </View>

        {/* Info Card */}
        {caseData && (
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Icon name="document-text" size={normalize(16)} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Loan Number</Text>
              <Text style={styles.infoValue}>{caseData.loanNumber || caseData.caseId}</Text>
            </View>
          </View>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading addresses...</Text>
          </View>
        )}

        {/* Addresses List */}
        {!loading && addresses.length > 0 && (
          <>
            <View style={styles.countLabel}>
              <Text style={styles.countText}>
                {addresses.length} address{addresses.length !== 1 ? 'es' : ''}
              </Text>
            </View>
            <FlatList
              data={addresses}
              renderItem={renderAddressItem}
              keyExtractor={(_, index) => `addr-${index}`}
              contentContainerStyle={styles.listContent}
              scrollEnabled={true}
              showsVerticalScrollIndicator={false}
            />
          </>
        )}

        {/* Empty/Error State */}
        {!loading && addresses.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="map-marker-off" size={normalize(48)} color={colors.textTertiary} />
            <Text style={styles.emptyText}>{error || 'No addresses found'}</Text>
            {error && (
              <TouchableOpacity style={styles.retryButton} onPress={fetchAddresses} activeOpacity={0.7}>
                <Icon name="refresh" size={normalize(16)} color={colors.surface} />
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={onClose}
            activeOpacity={0.75}
          >
            <Text style={[styles.buttonText, { color: colors.surface }]}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    gap: spacing.md,
    ...shadows.level1,
  },

  backButton: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(8),
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    fontSize: normalize(18),
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },

  headerSubtitle: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: colors.textTertiary,
  },

  // --------------------------
  // INFO CARD
  // --------------------------
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: normalize(12),
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.level1,
  },

  infoIcon: {
    width: normalize(36),
    height: normalize(36),
    borderRadius: normalize(8),
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: spacing.xs,
  },

  infoValue: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // --------------------------
  // COUNT LABEL
  // --------------------------
  countLabel: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },

  countText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // --------------------------
  // LIST
  // --------------------------
  listContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    paddingBottom: spacing.xxl,
  },

  // --------------------------
  // ADDRESS ITEM
  // --------------------------
  addressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: normalize(12),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderLight,
    minHeight: normalize(56),
    ...shadows.level1,
  },

  addressItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  addressNumberBox: {
    width: normalize(36),
    height: normalize(36),
    borderRadius: normalize(8),
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addressNumberText: {
    fontSize: normalize(13),
    fontWeight: '700',
    color: colors.primary,
  },

  addressContent: {
    flex: 1,
  },

  addressItemText: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: colors.textSecondary,
    lineHeight: normalize(18),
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

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },

  emptyText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: colors.textTertiary,
    textAlign: 'center',
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: normalize(10),
    ...shadows.level1,
  },

  retryButtonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.surface,
  },

  // --------------------------
  // FOOTER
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
    backgroundColor: '#00A550',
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
});