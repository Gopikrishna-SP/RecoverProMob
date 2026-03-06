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
  Image,
  Linking,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const colors = {
  primary: '#2563eb',
  success: '#059669',
  error: '#dc2626',
  textPrimary: '#111827',
  textSecondary: '#4b5563',
  textTertiary: '#9ca3af',
  background: '#f9fafb',
  surface: '#ffffff',
  border: '#e5e7eb',
};

const spacing = {
  xs: normalize(4),
  sm: normalize(8),
  md: normalize(12),
  lg: normalize(16),
  xl: normalize(24),
  xxl: normalize(32),
};

const DATE_COLUMNS = [
  'visitDate',
  'ptpDate',
  'gpsCapturedAt',
  'approvedAt',
  'depositedAt',
  'submittedAt',
  'createdDate',
];

const NUMERIC_COLUMNS = [
  'id',
  'allocationId',
  'userId',
  'latitude',
  'longitude',
  'gpsAccuracy',
  'posInCr',
  'emi',
  'amount',
];

const formatCellValue = (value, columnName) => {
  if (value === null || value === undefined) return '-';

  if (DATE_COLUMNS.includes(columnName)) {
    if (!value) return '-';
    try {
      return new Date(value).toLocaleString();
    } catch (e) {
      console.error(`Date formatting error for ${columnName}:`, e);
      return String(value);
    }
  }

  if (NUMERIC_COLUMNS.includes(columnName)) {
    if (typeof value === 'number') {
      return Math.round(value).toString();
    }
    return String(value);
  }

  return String(value);
};

const getImageUri = (data) => {
  if (data?.signedImageUrl) {
    console.log('Using signedImageUrl for image display');
    return data.signedImageUrl;
  }
  
  if (data?.visitImagePath) {
    console.log('Using visitImagePath as fallback');
    return data.visitImagePath;
  }
  
  return null;
};

const hasImage = (data) => {
  return !!(data?.signedImageUrl || data?.visitImagePath);
};

export default function VisitDetailModal({ visible, data, onClose }) {
  const insets = useSafeAreaInsets();
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (visible) {
      setImageError(false);
      console.log('VisitDetailModal opened - Image data:', {
        hasSignedUrl: !!data?.signedImageUrl,
        hasVisitImagePath: !!data?.visitImagePath,
        imageUri: getImageUri(data),
      });
    }
  }, [visible]);

  if (!visible || !data) return null;

  const getDispositionConfig = (disp) => {
    const configs = {
      PAID: { color: '#059669', bg: '#ecfdf5', icon: 'check-circle' },
      RTP: { color: '#d97706', bg: '#fef3c7', icon: 'alert-circle' },
      NC_SKIP: { color: '#dc2626', bg: '#fee2e2', icon: 'clock' },
      PTP: { color: '#0284c7', bg: '#dbeafe', icon: 'calendar-check' },
      FOLLOW_UP: { color: '#9333ea', bg: '#faf5ff', icon: 'clock-outline' },
    };
    return configs[disp] || { color: '#0284c7', bg: '#eff6ff', icon: 'info' };
  };

  const dispositionConfig = getDispositionConfig(data.disp);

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
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="chevron-left" size={normalize(24)} color={colors.primary} />
          </TouchableOpacity>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={styles.headerTitle}>Visit Details</Text>
            <Text style={styles.headerSubtitle}>Loan #{data?.loanNumber || 'N/A'}</Text>
          </View>
          <View style={{ width: normalize(40) }} />
        </View>

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.titleGroup}>
                <Text style={styles.cardTitle}>{data.customerName || 'N/A'}</Text>
                <Text style={styles.cardSubtitle}>Loan # {data.loanNumber || 'N/A'}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: dispositionConfig.bg }]}>
                <Icon
                  name={dispositionConfig.icon}
                  size={normalize(14)}
                  color={dispositionConfig.color}
                />
                <Text style={[styles.statusBadgeText, { color: dispositionConfig.color }]}>
                  {data.disp || 'N/A'}
                </Text>
              </View>
            </View>
          </View>

          {hasImage(data) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>📸 Visit Photo</Text>
              </View>
              <View style={styles.card}>
                <View style={styles.imageContainer}>
                  {imageLoading && (
                    <View style={styles.imageLoadingOverlay}>
                      <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                  )}
                  
                  {!imageError ? (
                    <Image
                      source={{ uri: getImageUri(data) }}
                      style={styles.visitImage}
                      onLoadStart={() => {
                        setImageLoading(true);
                        console.log('Image loading started:', getImageUri(data));
                      }}
                      onLoadEnd={() => {
                        setImageLoading(false);
                        console.log('Image loaded successfully');
                      }}
                      onError={(error) => {
                        setImageError(true);
                        setImageLoading(false);
                        console.error('Image load error:', error, 'URI:', getImageUri(data));
                      }}
                    />
                  ) : (
                    <View style={styles.imageError}>
                      <Icon name="image-broken" size={normalize(48)} color={colors.error} />
                      <Text style={styles.imageErrorText}>Unable to load image</Text>
                      <Text style={styles.imageErrorSubText}>
                        {data.signedImageUrl 
                          ? 'Signed URL may have expired' 
                          : 'Image URL not available'}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.imageActionsContainer}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => {
                      const imageUri = getImageUri(data);
                      if (imageUri) {
                        Linking.openURL(imageUri).catch((err) => {
                          console.error('Error opening image URL:', err);
                          Alert.alert('Error', 'Unable to open image URL');
                        });
                      }
                    }}
                  >
                    <Icon name="open-in-new" size={normalize(18)} color={colors.primary} />
                    <Text style={styles.actionButtonText}>Open in Browser</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </>
          )}

          {(data.amount || data.emi || data.visitDate) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>Visit Summary</Text>
              </View>
              <View style={styles.card}>
                {data.amount && (
                  <>
                    <DetailRow
                      icon="currency-inr"
                      label="Loan Amount"
                      value={`₹${data.amount}`}
                    />
                    <Divider />
                  </>
                )}
                {data.emi && (
                  <>
                    <DetailRow icon="cash" label="EMI" value={`₹${data.emi}`} />
                    <Divider />
                  </>
                )}
                {data.visitDate && (
                  <DetailRow
                    icon="calendar"
                    label="Visit Date"
                    value={formatCellValue(data.visitDate, 'visitDate')}
                  />
                )}
              </View>
            </>
          )}

          {(data.customerName || data.phone) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>Contact Information</Text>
              </View>
              <View style={styles.card}>
                {data.customerName && (
                  <>
                    <DetailRow icon="account" label="Customer" value={data.customerName} />
                    <Divider />
                  </>
                )}
                {data.phone && (
                  <DetailRow icon="phone" label="Phone" value={data.phone} />
                )}
              </View>
            </>
          )}

          {(data.loanNumber || data.segment || data.product) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>Loan Information</Text>
              </View>
              <View style={styles.card}>
                {data.loanNumber && (
                  <>
                    <DetailRow icon="numeric" label="Loan Number" value={data.loanNumber} />
                    <Divider />
                  </>
                )}
                {data.segment && (
                  <>
                    <DetailRow icon="folder" label="Segment" value={data.segment} />
                    <Divider />
                  </>
                )}
                {data.product && (
                  <DetailRow icon="package-variant" label="Product" value={data.product} />
                )}
              </View>
            </>
          )}

          {(data.latitude || data.longitude || data.gpsAddress) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>📍 Location Data</Text>
              </View>
              <View style={styles.card}>
                {data.latitude && data.longitude && (
                  <>
                    <DetailRow
                      icon="map-marker"
                      label="Coordinates"
                      value={`${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`}
                    />
                    <Divider />
                  </>
                )}
                {data.gpsAccuracy && (
                  <>
                    <DetailRow
                      icon="target"
                      label="GPS Accuracy"
                      value={`${data.gpsAccuracy.toFixed(2)}m`}
                    />
                    <Divider />
                  </>
                )}
                {data.gpsAddress && (
                  <DetailRow icon="home" label="Address" value={data.gpsAddress} />
                )}
              </View>
            </>
          )}

          {(data.collectionStatus || data.amount) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>💰 Collection Details</Text>
              </View>
              <View style={styles.card}>
                {data.collectionStatus && (
                  <>
                    <DetailRow icon="cash-check" label="Collection Status" value={data.collectionStatus} />
                    <Divider />
                  </>
                )}
                {data.amount && (
                  <>
                    <DetailRow icon="currency-inr" label="Amount" value={`₹${data.amount}`} />
                    <Divider />
                  </>
                )}
                {data.ptpDate && (
                  <DetailRow
                    icon="calendar"
                    label="PTP Date"
                    value={formatCellValue(data.ptpDate, 'ptpDate')}
                  />
                )}
              </View>
            </>
          )}

          {(data.approvedBy || data.approvedAt || data.depositedAt) && (
            <>
              <View style={styles.sectionLabel}>
                <Text style={styles.sectionTitle}>✓ Approval Information</Text>
              </View>
              <View style={styles.card}>
                {data.approvedBy && (
                  <>
                    <DetailRow icon="check" label="Approved By" value={data.approvedBy} />
                    <Divider />
                  </>
                )}
                {data.approvedAt && (
                  <DetailRow
                    icon="calendar-clock"
                    label="Approved At"
                    value={formatCellValue(data.approvedAt, 'approvedAt')}
                  />
                )}
              </View>
            </>
          )}

          <View style={{ height: spacing.xxl }} />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.buttonPrimary]}
            onPress={onClose}
            activeOpacity={0.75}
          >
            <Icon name="close" size={normalize(18)} color={colors.surface} />
            <Text style={[styles.buttonText, { color: colors.surface, marginLeft: spacing.sm }]}>
              Close
            </Text>
          </TouchableOpacity>
        </View>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeButton: {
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
  },
  headerSubtitle: {
    fontSize: normalize(12),
    color: colors.textTertiary,
    marginTop: normalize(2),
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: normalize(14),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  detailIcon: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(8),
    backgroundColor: colors.background,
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
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  button: {
    height: normalize(44),
    minHeight: 48,
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  imageContainer: {
    width: '100%',
    height: normalize(300),
    borderRadius: normalize(10),
    overflow: 'hidden',
    backgroundColor: colors.background,
    marginBottom: spacing.lg,
    position: 'relative',
  },
  visitImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    zIndex: 1,
  },
  imageError: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  imageErrorText: {
    marginTop: spacing.md,
    fontSize: normalize(12),
    color: colors.error,
    fontWeight: '500',
  },
  imageErrorSubText: {
    marginTop: spacing.xs,
    fontSize: normalize(10),
    color: colors.textTertiary,
    fontWeight: '400',
  },
  imageActionsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: normalize(8),
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
    gap: spacing.sm,
  },
  actionButtonText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: colors.primary,
  },
});