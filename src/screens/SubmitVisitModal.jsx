import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

// ==========================
// UNIFIED COLOR PALETTE
// ==========================
const colors = {
  // Primary Colors
  primary: '#00A550',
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
  level3: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: normalize(6) },
    shadowOpacity: 0.08,
    shadowRadius: normalize(12),
    elevation: 6,
  },
};

const API_BASE_URL = 'http://your-backend-url/api';

export default function SubmitVisitModal({
  visible,
  caseData,
  selectedAddress,
  onClose,
  onSubmit,
}) {
  const [cameraVisible, setCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const dispOptions = ['PAID', 'RTP', 'NC_SKIP', 'PTP', 'FOLLOW_UP'];
  const contactabilityOptions = ['CONTACTED_AT_RESIDENCE', 'CONTACTABLE_AT_BOTH_PLACES', 'NON_CONTACTABLE', 'CONTACTED_AT_OFFICE', 'CONTACTABLE_ON_PHONE_ONLY'];
  const residenceStatusOptions = ['AVAILABLE', 'LOCKED', 'SHIFTED_NEW_ADDRESS_NOT_AVAILABLE', 'AVAILABLE_AND_RESIDING', 'RESIDING', 'ADDRESS_NOT_TRACED', 'ONLY_FAMILY_MEMBERS_RESIDING'];
  const classificationCodeOptions = ['WORKABLE_1_INHOUSE_FIELD', 'WORKABLE_3_HARD_ACCOUNTS_LEGAL_AGGRESSIVE', 'NON_WORKABLE_NC_SKIP'];
  const reasonForDefaultOptions = ['BUSINESS_CLOSED', 'CUSTOMER_ABSCONDING', 'BUSINESS_SLOW_DOWN', 'TEMPORARY_FINANCIAL_PROBLEM', 'CUSTOMER_ABSCONDING_NC_SKIP', 'INTENTIONAL_DEFAULTER'];
  const officeStatusOptions = ['ADDRESS_NOT_TRACED', 'BUSINESS_CLOSED', 'ACTIVE_BUSINESS_SAME_PLACE', 'BUSINESS_RUNNING_SAME_PLACE', 'ACTIVE'];
  const projectionOptions = ['RECOVERABLE', 'NON_RECOVERABLE', 'UNCERTAIN'];

  const [disp, setDisp] = useState('');
  const [contactability, setContactability] = useState('');
  const [residenceStatus, setResidenceStatus] = useState('');
  const [classificationCode, setClassificationCode] = useState('');
  const [reasonForDefault, setReasonForDefault] = useState('');
  const [officeStatus, setOfficeStatus] = useState('');
  const [projection, setProjection] = useState('');
  const [customerProfile, setCustomerProfile] = useState('');
  const [amount, setAmount] = useState('');
  const [ptpDate, setPtpDate] = useState('');
  const [fieldUpdateFeedback, setFieldUpdateFeedback] = useState('');

  const [customerPhoto, setCustomerPhoto] = useState(null);
  const [gpsLocation, setGpsLocation] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible) {
      captureGPS();
      if (!permission?.granted) {
        requestPermission();
      }
    }
  }, [visible]);

  const captureGPS = async () => {
    try {
      setGpsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission', 'Location permission is required');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setGpsLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      });
    } catch (err) {
      console.error('GPS error:', err);
    } finally {
      setGpsLoading(false);
    }
  };

  const handlePickPhoto = () => {
    if (!permission?.granted) {
      requestPermission();
      return;
    }
    setCameraVisible(true);
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: true,
      });

      setCustomerPhoto({
        uri: photo.uri,
        fileName: 'visit-photo.jpg',
        type: 'image/jpeg',
        width: photo.width,
        height: photo.height,
      });
      setCameraVisible(false);
      setError(null);
    } catch (err) {
      console.error('Camera error:', err);
      setError('Failed to capture photo');
    }
  };

  const handleSubmit = async () => {
    if (!disp || !contactability || !residenceStatus || !classificationCode) {
      Alert.alert('Required', 'Please fill all mandatory fields');
      return;
    }
    if (!customerPhoto) {
      Alert.alert('Required', 'Please capture a photo');
      return;
    }
    // GPS is captured silently in background, so no manual check needed

    setSubmitting(true);

    try {
      const token = await AsyncStorage.getItem('authToken');

      const formData = new FormData();
      formData.append('loanNumber', caseData.loanNumber);
      formData.append('disp', disp);
      formData.append('contactability', contactability);
      formData.append('residenceStatus', residenceStatus);
      formData.append('classificationCode', classificationCode);
      formData.append('visitDate', new Date().toISOString().split('T')[0]);

      if (caseData.allocationId) formData.append('allocationId', caseData.allocationId);
      if (caseData.visitAddressId) formData.append('visitAddressId', caseData.visitAddressId);
      if (reasonForDefault) formData.append('reasonForDefault', reasonForDefault);
      if (officeStatus) formData.append('officeStatus', officeStatus);
      if (projection) formData.append('projection', projection);
      if (customerProfile) formData.append('customerProfile', customerProfile);
      if (amount) formData.append('amount', amount);
      if (ptpDate) formData.append('ptpDate', ptpDate);
      if (fieldUpdateFeedback) formData.append('fieldUpdateFeedback', fieldUpdateFeedback);

      // Always add GPS data (captured silently in background)
      if (gpsLocation) {
        formData.append('latitude', gpsLocation.latitude.toString());
        formData.append('longitude', gpsLocation.longitude.toString());
        formData.append('gpsAccuracy', gpsLocation.accuracy.toString());
      }

      formData.append('image', {
        uri: customerPhoto.uri,
        name: 'visit-photo.jpg',
        type: 'image/jpeg',
      });

      const response = await fetch(`${API_BASE_URL}/visit-logs`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'X-Visit-Source': 'mobile',
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit visit');
      }

      Alert.alert('Success', 'Visit submitted successfully');
      if (onSubmit) onSubmit(response.json());
      onClose();
    } catch (err) {
      console.error('Submit error:', err);
      Alert.alert('Error', err.message || 'Failed to submit visit');
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible || !caseData || !selectedAddress) return null;

  // Camera view
  if (cameraVisible) {
    return (
      <Modal visible={cameraVisible} transparent={false} onRequestClose={() => setCameraVisible(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
          <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back">
            <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40 }}>
              <TouchableOpacity onPress={takePicture} style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: colors.surface }} />
            </View>
          </CameraView>
        </SafeAreaView>
      </Modal>
    );
  }

  const renderDropdown = (value, options, onChange) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.dropdownOption,
            value === option && styles.dropdownOptionActive
          ]}
          onPress={() => onChange(option)}
        >
          <Text 
            style={[
              styles.dropdownOptionText,
              value === option && styles.dropdownOptionTextActive
            ]} 
            numberOfLines={2}
          >
            {option.replace(/_/g, ' ')}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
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
      <SafeAreaView style={styles.safeContainer} edges={['left', 'right', 'bottom']}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backButton} activeOpacity={0.7}>
              <Icon name="chevron-left" size={normalize(28)} color={colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Submit Visit</Text>
            <View style={{ width: normalize(40) }} />
          </View>

          {/* Content */}
          <ScrollView 
            style={styles.scrollView} 
            showsVerticalScrollIndicator={false} 
            contentContainerStyle={styles.scrollContent}
          >
            {/* Case Info Card */}
            <View style={[styles.card, shadows.level1]}>
              <Text style={styles.cardTitle}>{caseData?.customerName || caseData?.borrowerName || 'N/A'}</Text>
              <Text style={styles.cardSubtitle}>{caseData?.loanNumber}</Text>
              <Text style={[styles.cardSubtitle, { marginTop: spacing.sm }]}>{selectedAddress}</Text>
            </View>

            {/* Disp */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Disposition *</Text>
              {renderDropdown(disp, dispOptions, setDisp)}
            </View>

            {/* Contactability */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Contactability *</Text>
              {renderDropdown(contactability, contactabilityOptions, setContactability)}
            </View>

            {/* Residence Status */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Residence Status *</Text>
              {renderDropdown(residenceStatus, residenceStatusOptions, setResidenceStatus)}
            </View>

            {/* Classification Code */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Classification Code *</Text>
              {renderDropdown(classificationCode, classificationCodeOptions, setClassificationCode)}
            </View>

            {/* Reason for Default */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Reason for Default</Text>
              {renderDropdown(reasonForDefault, reasonForDefaultOptions, setReasonForDefault)}
            </View>

            {/* Office Status */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Office Status</Text>
              {renderDropdown(officeStatus, officeStatusOptions, setOfficeStatus)}
            </View>

            {/* Projection */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Projection</Text>
              {renderDropdown(projection, projectionOptions, setProjection)}
            </View>

            {/* Customer Profile */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Customer Profile</Text>
              <TextInput 
                style={styles.textInput} 
                placeholder="Enter customer profile" 
                placeholderTextColor={colors.textTertiary}
                value={customerProfile} 
                onChangeText={setCustomerProfile} 
              />
            </View>

            {/* Amount */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Amount</Text>
              <TextInput 
                style={styles.textInput} 
                placeholder="Enter amount" 
                placeholderTextColor={colors.textTertiary}
                value={amount} 
                onChangeText={setAmount} 
                keyboardType="decimal-pad" 
              />
            </View>

            {/* PTP Date */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>PTP Date</Text>
              <TextInput 
                style={styles.textInput} 
                placeholder="YYYY-MM-DD" 
                placeholderTextColor={colors.textTertiary}
                value={ptpDate} 
                onChangeText={setPtpDate} 
              />
            </View>

            {/* Field Feedback */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Field Feedback</Text>
              <TextInput 
                style={[styles.textInput, { minHeight: normalize(80) }]} 
                placeholder="Enter feedback" 
                placeholderTextColor={colors.textTertiary}
                value={fieldUpdateFeedback} 
                onChangeText={setFieldUpdateFeedback} 
                multiline 
                numberOfLines={3} 
              />
            </View>

            {/* Photo */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Photo Evidence *</Text>
              {customerPhoto ? (
                <View style={styles.photoContainer}>
                  <Image source={{ uri: customerPhoto.uri }} style={styles.photoImage} />
                  <TouchableOpacity 
                    style={[styles.button, styles.buttonSecondary]} 
                    onPress={() => setCustomerPhoto(null)}
                  >
                    <Icon name="camera-refresh" size={normalize(18)} color={colors.primary} />
                    <Text style={[styles.buttonText, { color: colors.primary }]}>Retake Photo</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity 
                  style={[styles.button, styles.buttonCamera]} 
                  onPress={handlePickPhoto}
                >
                  <Icon name="camera" size={normalize(20)} color={colors.surface} />
                  <Text style={[styles.buttonText, { color: colors.surface }]}>Take Photo</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

          {/* Footer Buttons */}
          <View style={[styles.footer, shadows.level1]}>
            <TouchableOpacity 
              style={[styles.footerButton, styles.buttonSecondary]} 
              onPress={onClose} 
              disabled={submitting}
              activeOpacity={0.75}
            >
              <Text style={[styles.buttonText, { color: colors.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.footerButton, styles.buttonPrimary]} 
              onPress={handleSubmit} 
              disabled={submitting}
              activeOpacity={0.75}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={colors.surface} />
              ) : (
                <>
                  <Icon name="check" size={normalize(18)} color={colors.surface} />
                  <Text style={[styles.buttonText, { color: colors.surface }]}>Submit Visit</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // --------------------------
  // SAFE AREA & CONTAINER
  // --------------------------
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // --------------------------
  // HEADER
  // --------------------------
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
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
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },

  // --------------------------
  // CARD
  // --------------------------
  card: {
    backgroundColor: colors.surface,
    borderRadius: normalize(12),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },

  cardTitle: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: colors.textPrimary,
  },

  cardSubtitle: {
    fontSize: normalize(12),
    fontWeight: '500',
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },

  // --------------------------
  // FORM FIELDS
  // --------------------------
  fieldContainer: {
    marginBottom: spacing.lg,
  },

  fieldLabel: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  // --------------------------
  // DROPDOWN
  // --------------------------
  dropdownOption: {
    marginRight: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: normalize(8),
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },

  dropdownOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },

  dropdownOptionText: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: colors.textSecondary,
  },

  dropdownOptionTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },

  // --------------------------
  // TEXT INPUT
  // --------------------------
  textInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: normalize(8),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: normalize(14),
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },

  // --------------------------
  // PHOTO
  // --------------------------
  photoContainer: {
    alignItems: 'center',
  },

  photoImage: {
    width: '100%',
    height: normalize(200),
    borderRadius: normalize(10),
    marginBottom: spacing.md,
    backgroundColor: colors.background,
  },

  // --------------------------
  // BUTTONS
  // --------------------------
  button: {
    height: normalize(44),
    minHeight: 48,
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },

  footerButton: {
    flex: 1,
    height: normalize(48),
    borderRadius: normalize(12),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },

  buttonPrimary: {
    backgroundColor: colors.primary,
  },

  buttonSecondary: {
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },

  buttonSuccess: {
    backgroundColor: colors.success,
  },

  buttonCamera: {
    backgroundColor: colors.error,
  },

  buttonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  // --------------------------
  // FOOTER
  // --------------------------
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    backgroundColor: colors.surface,
  },
});