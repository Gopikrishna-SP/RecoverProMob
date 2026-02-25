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

const shadows = {
  elevation1: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
};

const getFieldValue = (obj, ...keys) => {
  for (let key of keys) {
    if (obj && obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
  }
  return null;
};

const getSegmentConfig = (segment) => {
  const configs = {
    'Premium': { color: '#7c3aed', bg: '#f3e8ff', icon: 'star' },
    'Standard': { color: '#2563eb', bg: '#eff6ff', icon: 'file-document' },
    'Basic': { color: '#059669', bg: '#ecfdf5', icon: 'folder' },
  };
  return configs[segment] || { color: '#0284c7', bg: '#eff6ff', icon: 'file-document' };
};

export default function LoanDetailModal({ visible, data, onClose }) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible && data) {
      setError(null);
    }
  }, [visible, data]);

  if (!visible || !data) return null;

  // Helper to get field values with multiple possible names
  const get = (key1, key2, key3, key4) => getFieldValue(data, key1, key2, key3, key4);

  // Extract all fields with flexible naming
  const loanNumber = get('LOANNUMBER', 'loanNumber', 'loan_number');
  const customerName = get('CUSTOMER NAME', 'customerName', 'customer_name');
  const segment = get('SEGMENT', 'segment');
  const product = get('PRODUCT', 'product');
  const zone = get('ZONE', 'zone');
  const state = get('STATE', 'state');
  const branch = get('BRANCH', 'branch');
  const location = get('LOCATION', 'location');
  const disbursedAmount = get('DISBURSED AMOUNT (IN CR)', 'disbursedAmount', 'disbursed_amount');
  const disbursedDate = get('DISBURSED DATE', 'disbursedDate', 'disbursed_date');
  const posAmount = get('POS Amt', 'posAmount', 'pos_amount');
  const posInCr = get('POS (IN CR)', 'posInCr', 'pos_in_cr');
  const emi = get('EMI', 'emi');
  const emiStartDate = get('EMI START DATE', 'emiStartDate', 'emi_start_date');
  const emiEndDate = get('EMI END DATE', 'emiEndDate', 'emi_end_date');
  const bktTag = get('BKT TAG', 'bktTag', 'bkt_tag');
  const openingBkt = get('OPENING BKT', 'openingBkt', 'opening_bkt');
  const ashvDaPtc = get('ASHV DA/PTC', 'ashvDaPtc', 'ashv_da_ptc');
  const securitization = get('SECURITIZATION', 'securitization');
  const seInse = get('SE/INSE', 'seInse', 'se_inse');
  const agencyCode = get('AGENCY CODE', 'agencyCode', 'agency_code');
  const agency = get('AGENCY', 'agency');
  const manager = get('MANAGER', 'manager');
  const zonalManager = get('ZONAL MANAGER', 'zonalManager', 'zonal_manager');
  const mainApplicantName = get('Main_applicant_Name', 'mainApplicantName', 'main_applicant_name');
  const mainApplicantMobileNo = get('Main_Applicant_Mobile_No', 'mainApplicantMobileNo', 'main_applicant_mobile_no');
  const coApplicant1Name = get('Co_Applicant1_Name', 'coApplicant1Name', 'co_applicant1_name');
  const coApplicant1MobileNo = get('Co_Applicant1_Mobile_No', 'coApplicant1MobileNo', 'co_applicant1_mobile_no');
  const panMainApp = get('pan_main_app', 'panMainApp', 'pan_main_app');
  const dobMainApp = get('dob_main_app', 'dobMainApp', 'dob_main_app');
  const panCoApp = get('pan_co_app', 'panCoApp', 'pan_co_app');
  const dobCoApp = get('dob_co_app', 'dobCoApp', 'dob_co_app');
  const monthLastNotice = get('MONTH - LAST NOTICE', 'monthLastNotice', 'month_last_notice');
  const noticeDate = get('NOTICE DATE', 'noticeDate', 'notice_date');
  const revisedStageInArbitration = get('REVISED STAGE IN ARBITRATION (20.11.2025)', 'revisedStageInArbitration');
  const advocateOnRecord = get('ADVOCATE ON RECORD (20.11.2025)', 'advocateOnRecord');
  const arbitrationInvokationDate1 = get('ARBITRATION INVOKATION DATE 1 (20.11.2025)', 'arbitrationInvokationDate1');
  const advocateName = get('ADVOCATE NAME', 'advocateName', 'advocate_name');
  const caseNumber = get('Case Number', 'caseNumber', 'case_number');
  const courtForum = get('COURT/FORUM (SEC 25)', 'courtForum', 'court_forum');
  const authorizedOfficer = get('AUTHORIZED OFFICER', 'authorizedOfficer', 'authorized_officer');
  const sec25Filed = get('SEC 25- FILED/NOT FILED', 'sec25Filed', 'sec25_filed');
  const sec25ProcessStage = get('SEC 25 - PROCESS STAGE', 'sec25ProcessStage', 'sec25_process_stage');
  const dateOfFiling = get('DATE OF FILING (SEC 25)', 'dateOfFiling', 'date_of_filing');

  // Phone numbers
  const phone1 = get('phone_1', 'phone1');
  const phone2 = get('phone_2', 'phone2');
  const phone3 = get('phone_3', 'phone3');
  const phone4 = get('phone_4', 'phone4');
  const phone5 = get('phone_5', 'phone5');

  // Addresses
  const addressPriority1 = get('address_priority_1', 'addressPriority1');
  const addressPriority2 = get('address_priority_2', 'addressPriority2');
  const businessPinCode = get('business_pin_code', 'businessPinCode');
  const residencePinCode = get('residence_pin_code', 'residencePinCode');
  const mainPincode = get('main_pincode', 'mainPincode');

  const segmentConfig = getSegmentConfig(segment);

  const formatDate = (date) => {
    if (!date) return '-';
    try {
      return new Date(date).toLocaleDateString();
    } catch (e) {
      return String(date);
    }
  };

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
          <Text style={styles.headerTitle}>Loan Details</Text>
          <View style={{ width: normalize(40) }} />
        </View>

        {/* Content */}
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading loan details...</Text>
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
                  <Text style={styles.cardTitle}>{customerName || 'N/A'}</Text>
                  <Text style={styles.cardSubtitle}>Loan # {loanNumber || 'N/A'}</Text>
                </View>
                {segment && (
                  <View style={[styles.statusBadge, { backgroundColor: segmentConfig.bg }]}>
                    <Icon
                      name={segmentConfig.icon}
                      size={normalize(14)}
                      color={segmentConfig.color}
                    />
                    <Text style={[styles.statusBadgeText, { color: segmentConfig.color }]}>
                      {segment}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* Loan Summary */}
            {(disbursedAmount || emi || disbursedDate || posAmount) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Loan Summary</Text>
                </View>
                <View style={styles.card}>
                  {disbursedAmount && (
                    <>
                      <DetailRow icon="currency-inr" label="Disbursed Amount" value={`₹${disbursedAmount}`} />
                      <Divider />
                    </>
                  )}
                  {posAmount && (
                    <>
                      <DetailRow icon="cash" label="POS Amount" value={`₹${posAmount}`} />
                      <Divider />
                    </>
                  )}
                  {emi && (
                    <>
                      <DetailRow icon="credit-card" label="EMI" value={`₹${emi}`} />
                      <Divider />
                    </>
                  )}
                  {posInCr && (
                    <>
                      <DetailRow icon="chart-line" label="POS (In Cr)" value={posInCr} />
                      <Divider />
                    </>
                  )}
                  {disbursedDate && <DetailRow icon="calendar" label="Disbursed Date" value={formatDate(disbursedDate)} />}
                </View>
              </>
            )}

            {/* Main Applicant */}
            {(mainApplicantName || mainApplicantMobileNo || panMainApp || dobMainApp) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Main Applicant Information</Text>
                </View>
                <View style={styles.card}>
                  {mainApplicantName && (
                    <>
                      <DetailRow icon="account" label="Name" value={mainApplicantName} />
                      <Divider />
                    </>
                  )}
                  {mainApplicantMobileNo && (
                    <>
                      <DetailRow icon="phone" label="Mobile No" value={mainApplicantMobileNo} />
                      <Divider />
                    </>
                  )}
                  {panMainApp && (
                    <>
                      <DetailRow icon="id-card" label="PAN" value={panMainApp} />
                      <Divider />
                    </>
                  )}
                  {dobMainApp && <DetailRow icon="calendar" label="Date of Birth" value={formatDate(dobMainApp)} />}
                </View>
              </>
            )}

            {/* Co-Applicant */}
            {(coApplicant1Name || coApplicant1MobileNo || panCoApp || dobCoApp) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Co-Applicant Information</Text>
                </View>
                <View style={styles.card}>
                  {coApplicant1Name && (
                    <>
                      <DetailRow icon="account-plus" label="Name" value={coApplicant1Name} />
                      <Divider />
                    </>
                  )}
                  {coApplicant1MobileNo && (
                    <>
                      <DetailRow icon="phone" label="Mobile No" value={coApplicant1MobileNo} />
                      <Divider />
                    </>
                  )}
                  {panCoApp && (
                    <>
                      <DetailRow icon="id-card" label="PAN" value={panCoApp} />
                      <Divider />
                    </>
                  )}
                  {dobCoApp && <DetailRow icon="calendar" label="Date of Birth" value={formatDate(dobCoApp)} />}
                </View>
              </>
            )}

            {/* EMI Schedule */}
            {(emiStartDate || emiEndDate) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>EMI Schedule</Text>
                </View>
                <View style={styles.card}>
                  {emiStartDate && (
                    <>
                      <DetailRow icon="calendar-start" label="Start Date" value={formatDate(emiStartDate)} />
                      <Divider />
                    </>
                  )}
                  {emiEndDate && <DetailRow icon="calendar-end" label="End Date" value={formatDate(emiEndDate)} />}
                </View>
              </>
            )}

            {/* Loan Product */}
            {(product || zone) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Loan Product</Text>
                </View>
                <View style={styles.card}>
                  {product && (
                    <>
                      <DetailRow icon="briefcase" label="Product" value={product} />
                      <Divider />
                    </>
                  )}
                  {zone && <DetailRow icon="map" label="Zone" value={zone} />}
                </View>
              </>
            )}

            {/* Location */}
            {(state || branch || location) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Location Information</Text>
                </View>
                <View style={styles.card}>
                  {state && (
                    <>
                      <DetailRow icon="map-marker" label="State" value={state} />
                      <Divider />
                    </>
                  )}
                  {branch && (
                    <>
                      <DetailRow icon="office-building" label="Branch" value={branch} />
                      <Divider />
                    </>
                  )}
                  {location && <DetailRow icon="home-city" label="Location" value={location} />}
                </View>
              </>
            )}

            {/* Addresses */}
            {(addressPriority1 || businessPinCode || residencePinCode || mainPincode) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Address Information</Text>
                </View>
                <View style={styles.card}>
                  {addressPriority1 && (
                    <>
                      <DetailRow icon="home" label="Address (Priority 1)" value={addressPriority1} />
                      <Divider />
                    </>
                  )}
                  {addressPriority2 && (
                    <>
                      <DetailRow icon="home" label="Address (Priority 2)" value={addressPriority2} />
                      <Divider />
                    </>
                  )}
                  {businessPinCode && (
                    <>
                      <DetailRow icon="zip-box" label="Business Pin Code" value={businessPinCode} />
                      <Divider />
                    </>
                  )}
                  {residencePinCode && (
                    <>
                      <DetailRow icon="zip-box" label="Residence Pin Code" value={residencePinCode} />
                      <Divider />
                    </>
                  )}
                  {mainPincode && <DetailRow icon="zip-box" label="Main Pin Code" value={mainPincode} />}
                </View>
              </>
            )}

            {/* Bucket Info */}
            {(bktTag || openingBkt) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Bucket Information</Text>
                </View>
                <View style={styles.card}>
                  {bktTag && (
                    <>
                      <DetailRow icon="folder" label="Bucket Tag" value={bktTag} />
                      <Divider />
                    </>
                  )}
                  {openingBkt && <DetailRow icon="folder-open" label="Opening Bucket" value={openingBkt} />}
                </View>
              </>
            )}

            {/* Management */}
            {(manager || zonalManager) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Management</Text>
                </View>
                <View style={styles.card}>
                  {manager && (
                    <>
                      <DetailRow icon="account-tie" label="Manager" value={manager} />
                      <Divider />
                    </>
                  )}
                  {zonalManager && <DetailRow icon="account-tie" label="Zonal Manager" value={zonalManager} />}
                </View>
              </>
            )}

            {/* Legal & Agency */}
            {(ashvDaPtc || securitization || seInse || agencyCode || agency) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Legal & Agency Information</Text>
                </View>
                <View style={styles.card}>
                  {ashvDaPtc && (
                    <>
                      <DetailRow icon="file-document" label="ASHV DA/PTC" value={ashvDaPtc} />
                      <Divider />
                    </>
                  )}
                  {securitization && (
                    <>
                      <DetailRow icon="shield-check" label="Securitization" value={securitization} />
                      <Divider />
                    </>
                  )}
                  {seInse && (
                    <>
                      <DetailRow icon="information" label="SE/INSE" value={seInse} />
                      <Divider />
                    </>
                  )}
                  {agencyCode && (
                    <>
                      <DetailRow icon="barcode" label="Agency Code" value={agencyCode} />
                      <Divider />
                    </>
                  )}
                  {agency && <DetailRow icon="office-building" label="Agency" value={agency} />}
                </View>
              </>
            )}

            {/* Notices */}
            {(monthLastNotice || noticeDate) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Notice Information</Text>
                </View>
                <View style={styles.card}>
                  {monthLastNotice && (
                    <>
                      <DetailRow icon="calendar" label="Month - Last Notice" value={monthLastNotice} />
                      <Divider />
                    </>
                  )}
                  {noticeDate && <DetailRow icon="calendar" label="Notice Date" value={formatDate(noticeDate)} />}
                </View>
              </>
            )}

            {/* Arbitration */}
            {(revisedStageInArbitration || advocateOnRecord || arbitrationInvokationDate1 || advocateName) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Arbitration Information</Text>
                </View>
                <View style={styles.card}>
                  {revisedStageInArbitration && (
                    <>
                      <DetailRow icon="gavel" label="Revised Stage" value={revisedStageInArbitration} />
                      <Divider />
                    </>
                  )}
                  {advocateOnRecord && (
                    <>
                      <DetailRow icon="account" label="Advocate on Record" value={advocateOnRecord} />
                      <Divider />
                    </>
                  )}
                  {advocateName && (
                    <>
                      <DetailRow icon="account" label="Advocate Name" value={advocateName} />
                      <Divider />
                    </>
                  )}
                  {arbitrationInvokationDate1 && (
                    <DetailRow icon="calendar" label="Arbitration Invocation Date" value={formatDate(arbitrationInvokationDate1)} />
                  )}
                </View>
              </>
            )}

            {/* Legal Proceedings */}
            {(caseNumber || courtForum || authorizedOfficer) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Legal Proceedings</Text>
                </View>
                <View style={styles.card}>
                  {caseNumber && (
                    <>
                      <DetailRow icon="file-document" label="Case Number" value={caseNumber} />
                      <Divider />
                    </>
                  )}
                  {courtForum && (
                    <>
                      <DetailRow icon="gavel" label="Court/Forum" value={courtForum} />
                      <Divider />
                    </>
                  )}
                  {authorizedOfficer && (
                    <DetailRow icon="account" label="Authorized Officer" value={authorizedOfficer} />
                  )}
                </View>
              </>
            )}

            {/* SEC 25 */}
            {(sec25Filed || sec25ProcessStage || dateOfFiling) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>SEC 25 Information</Text>
                </View>
                <View style={styles.card}>
                  {sec25Filed && (
                    <>
                      <DetailRow icon="file-document" label="SEC 25 - Filed/Not Filed" value={sec25Filed} />
                      <Divider />
                    </>
                  )}
                  {sec25ProcessStage && (
                    <>
                      <DetailRow icon="timeline" label="SEC 25 - Process Stage" value={sec25ProcessStage} />
                      <Divider />
                    </>
                  )}
                  {dateOfFiling && <DetailRow icon="calendar" label="Date of Filing" value={formatDate(dateOfFiling)} />}
                </View>
              </>
            )}

            {/* Contact Numbers */}
            {(phone1 || phone2 || phone3 || phone4 || phone5) && (
              <>
                <View style={styles.sectionLabel}>
                  <Text style={styles.sectionTitle}>Contact Numbers</Text>
                </View>
                <View style={styles.card}>
                  {phone1 && (
                    <>
                      <DetailRow icon="phone" label="Phone 1" value={phone1} />
                      <Divider />
                    </>
                  )}
                  {phone2 && (
                    <>
                      <DetailRow icon="phone" label="Phone 2" value={phone2} />
                      <Divider />
                    </>
                  )}
                  {phone3 && (
                    <>
                      <DetailRow icon="phone" label="Phone 3" value={phone3} />
                      <Divider />
                    </>
                  )}
                  {phone4 && (
                    <>
                      <DetailRow icon="phone" label="Phone 4" value={phone4} />
                      <Divider />
                    </>
                  )}
                  {phone5 && <DetailRow icon="phone" label="Phone 5" value={phone5} />}
                </View>
              </>
            )}

            <View style={{ height: spacing.xxl }} />
          </ScrollView>
        )}

        {/* Footer */}
        {!loading && (
          <View style={styles.footer}>
            <TouchableOpacity style={[styles.button, styles.buttonPrimary]} onPress={onClose} activeOpacity={0.75}>
              <Icon name="check-circle" size={normalize(18)} color={colors.surface} />
              <Text style={[styles.buttonText, { color: colors.surface, marginLeft: spacing.sm }]}>Done</Text>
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
  container: { flex: 1, backgroundColor: colors.background },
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
  headerTitle: { fontSize: normalize(18), fontWeight: '700', color: colors.textPrimary, flex: 1, textAlign: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.lg, paddingBottom: spacing.xxl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: normalize(14),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.elevation1,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  titleGroup: { flex: 1 },
  cardTitle: { fontSize: normalize(16), fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.xs },
  cardSubtitle: { fontSize: normalize(12), fontWeight: '600', color: colors.textTertiary },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: normalize(10),
  },
  statusBadgeText: { fontSize: normalize(11), fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  sectionLabel: { marginBottom: spacing.md, marginTop: spacing.lg },
  sectionTitle: { fontSize: normalize(12), fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, color: colors.textTertiary },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  detailIcon: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(8),
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: normalize(2),
  },
  detailContent: { flex: 1, justifyContent: 'center' },
  detailLabel: { fontSize: normalize(11), fontWeight: '600', color: colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: spacing.xs },
  detailValue: { fontSize: normalize(14), fontWeight: '600', color: colors.textSecondary },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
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
  buttonPrimary: { backgroundColor: colors.primary },
  buttonText: { fontSize: normalize(14), fontWeight: '600', letterSpacing: 0.3 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.md },
  loadingText: { fontSize: normalize(14), fontWeight: '500', color: colors.textTertiary },
  errorText: { fontSize: normalize(14), fontWeight: '600', color: colors.error, textAlign: 'center', paddingHorizontal: spacing.lg },
});