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

const shadows = {
  elevation1: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
};

// Date and numeric column definitions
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

const COLUMN_HEADERS = {
  id: 'ID',
  allocationId: 'Allocation ID',
  loanNumber: 'Loan #',
  segment: 'Segment',
  product: 'Product',
  state: 'State',
  branch: 'Branch',
  location: 'Location',
  customerName: 'Customer',
  posInCr: 'POS (Cr)',
  emi: 'EMI',
  bkt: 'Bucket',
  visitDate: 'Visit Date',
  disp: 'Disposition',
  contactability: 'Contactability',
  residenceStatus: 'Residence',
  classificationCode: 'Classification',
  officeStatus: 'Office Status',
  reasonForDefault: 'Default Reason',
  projection: 'Projection',
  customerProfile: 'Profile',
  amount: 'Amount',
  ptpDate: 'PTP Date',
  fieldUpdateFeedback: 'Feedback',
  visitImagePath: 'Image Path',
  latitude: 'Latitude',
  longitude: 'Longitude',
  gpsAccuracy: 'GPS Accuracy',
  gpsCapturedAt: 'GPS Captured',
  gpsAddress: 'GPS Address',
  collectionStatus: 'Collection',
  approvedBy: 'Approved By',
  approvedAt: 'Approved At',
  rejectionReason: 'Rejection',
  userId: 'User ID',
  createdBy: 'Created By',
  createdDate: 'Created Date',
};

// Helper function to format cell values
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

export default function VisitDetailModal({ visible, data, onClose }) {
  const insets = useSafeAreaInsets();
  const { apiClient } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible && data?.loanNumber) {
      // Data is already passed, no need to fetch
      setError(null);
    }
  }, [visible, data?.loanNumber]);

  if (!visible || !data) return null;

  const getDispositionConfig = (disp) => {
    const configs = {
      PAID: { color: '#059669', bg: '#ecfdf5', icon: 'check-circle' },
      RTP: { color: '#d97706', bg: '#fef3c7', icon: 'alert-circle' },
      NC_SKIP: { color: '#dc2626', bg: '#fee2e2', icon: 'clock' },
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton} activeOpacity={0.7}>
            <Icon name="close" size={normalize(24)} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Visit Details</Text>
          <View style={{ width: normalize(40) }} />
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading visit details...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Icon name="alert-circle" size={normalize(48)} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Identity Card */}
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

            {/* Loan & Visit Summary Section */}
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

            {/* Contact Information Section */}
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

            {/* Location Section */}
            {(data.state || data.branch || data.location || data.gpsAddress) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Location Information</Text>
                </View>
                <View style={styles.card}>
                  {data.state && (
                    <>
                      <DetailRow icon="map-marker" label="State" value={data.state} />
                      <Divider />
                    </>
                  )}
                  {data.branch && (
                    <>
                      <DetailRow icon="office-building" label="Branch" value={data.branch} />
                      <Divider />
                    </>
                  )}
                  {data.location && (
                    <>
                      <DetailRow icon="location-on" label="Location" value={data.location} />
                      <Divider />
                    </>
                  )}
                  {data.gpsAddress && (
                    <DetailRow icon="gps-fixed" label="GPS Address" value={data.gpsAddress} />
                  )}
                </View>
              </>
            )}

            {/* Visit Status Section */}
            {(data.disp || data.contactability || data.residenceStatus || data.collectionStatus) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Visit Status</Text>
                </View>
                <View style={styles.card}>
                  {data.disp && (
                    <>
                      <DetailRow icon="flag" label="Disposition" value={data.disp} />
                      <Divider />
                    </>
                  )}
                  {data.contactability && (
                    <>
                      <DetailRow
                        icon="phone-check"
                        label="Contactability"
                        value={data.contactability}
                      />
                      <Divider />
                    </>
                  )}
                  {data.residenceStatus && (
                    <>
                      <DetailRow icon="home" label="Residence Status" value={data.residenceStatus} />
                      <Divider />
                    </>
                  )}
                  {data.collectionStatus && (
                    <DetailRow
                      icon="check-circle"
                      label="Collection Status"
                      value={data.collectionStatus}
                    />
                  )}
                </View>
              </>
            )}

            {/* Classification Section */}
            {(data.segment || data.product || data.classificationCode || data.projection) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Classification</Text>
                </View>
                <View style={styles.card}>
                  {data.segment && (
                    <>
                      <DetailRow icon="tag" label="Segment" value={data.segment} />
                      <Divider />
                    </>
                  )}
                  {data.product && (
                    <>
                      <DetailRow icon="package" label="Product" value={data.product} />
                      <Divider />
                    </>
                  )}
                  {data.classificationCode && (
                    <>
                      <DetailRow
                        icon="label"
                        label="Classification"
                        value={data.classificationCode}
                      />
                      <Divider />
                    </>
                  )}
                  {data.projection && (
                    <DetailRow icon="trending-up" label="Projection" value={data.projection} />
                  )}
                </View>
              </>
            )}

            {/* GPS Data Section */}
            {(data.latitude || data.longitude || data.gpsAccuracy || data.gpsCapturedAt) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>GPS Data</Text>
                </View>
                <View style={styles.card}>
                  {data.latitude && (
                    <>
                      <DetailRow icon="latitude" label="Latitude" value={`${data.latitude}`} />
                      <Divider />
                    </>
                  )}
                  {data.longitude && (
                    <>
                      <DetailRow icon="longitude" label="Longitude" value={`${data.longitude}`} />
                      <Divider />
                    </>
                  )}
                  {data.gpsAccuracy && (
                    <>
                      <DetailRow
                        icon="target"
                        label="GPS Accuracy"
                        value={`${data.gpsAccuracy}m`}
                      />
                      <Divider />
                    </>
                  )}
                  {data.gpsCapturedAt && (
                    <DetailRow
                      icon="clock"
                      label="GPS Captured At"
                      value={formatCellValue(data.gpsCapturedAt, 'gpsCapturedAt')}
                    />
                  )}
                </View>
              </>
            )}

            {/* Additional Information Section */}
            {(data.reasonForDefault || data.officeStatus || data.customerProfile || data.ptpDate) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Additional Information</Text>
                </View>
                <View style={styles.card}>
                  {data.reasonForDefault && (
                    <>
                      <DetailRow
                        icon="alert-circle"
                        label="Reason for Default"
                        value={data.reasonForDefault}
                      />
                      <Divider />
                    </>
                  )}
                  {data.officeStatus && (
                    <>
                      <DetailRow icon="building" label="Office Status" value={data.officeStatus} />
                      <Divider />
                    </>
                  )}
                  {data.customerProfile && (
                    <>
                      <DetailRow
                        icon="account-circle"
                        label="Customer Profile"
                        value={data.customerProfile}
                      />
                      <Divider />
                    </>
                  )}
                  {data.ptpDate && (
                    <DetailRow
                      icon="calendar-check"
                      label="PTP Date"
                      value={formatCellValue(data.ptpDate, 'ptpDate')}
                    />
                  )}
                </View>
              </>
            )}

            {/* Approval Information Section */}
            {(data.approvedBy || data.approvedAt) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Approval Information</Text>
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
        )}

        {/* Footer */}
        {!loading && (
          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={onClose}
              activeOpacity={0.75}
            >
              <Icon name="check-circle" size={normalize(18)} color={colors.surface} />
              <Text style={[styles.buttonText, { color: colors.surface, marginLeft: spacing.sm }]}>
                Done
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
    flex: 1,
    textAlign: 'center',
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
    ...shadows.elevation1,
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
});