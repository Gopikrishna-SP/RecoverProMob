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
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const colors = {
  primary: '#00A550',
  primaryLight: '#eff6ff',
  success: '#16a34a',
  successLight: '#ecfdf5',
  error: '#ef4444',
  errorLight: '#fef2f2',
  warning: '#f59e0b',
  warningLight: '#fef3c7',
  info: '#3b82f6',
  infoLight: '#eff6ff',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textTertiary: '#94a3b8',
  textDisabled: '#cbd5e1',
  background: '#f1f5f9',
  surface: '#ffffff',
  border: '#e5e7eb',
  borderLight: '#f1f5f9',
};

const spacing = {
  xxs: normalize(4),
  xs: normalize(8),
  sm: normalize(12),
  md: normalize(16),
  lg: normalize(24),
  xl: normalize(32),
  xxl: normalize(40),
};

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

const questionFlow = [
  {
    key: 'disp',
    question: 'What is the payment outcome?',
    options: [
      { label: '💰 Paid', value: 'PAID' },
      { label: '🟡 Promise To Pay', value: 'PTP' },
      { label: '📅 Follow Up', value: 'FOLLOW_UP' },
      { label: '❌ Not Contactable / Skip', value: 'NC_SKIP' },
      { label: '⏸️ RTP', value: 'RTP' },
    ],
    required: true,
  },
  {
    key: 'contactability',
    question: 'Were you able to contact the customer?',
    options: [
      { label: '🏠 Met at Home', value: 'CONTACTED_AT_RESIDENCE' },
      { label: '🏢 Met at Office', value: 'CONTACTED_AT_OFFICE' },
      { label: '📞 Phone Only', value: 'CONTACTABLE_ON_PHONE_ONLY' },
      { label: '🔄 Both Places', value: 'CONTACTABLE_AT_BOTH_PLACES' },
      { label: '❌ Not Reachable', value: 'NON_CONTACTABLE' },
    ],
    required: true,
  },
  {
    key: 'residenceStatus',
    question: 'What was the residence status?',
    options: [
      { label: '✅ Available', value: 'AVAILABLE' },
      { label: '🏠 Residing', value: 'RESIDING' },
      { label: '👨‍👩‍👧 Family Members Only', value: 'ONLY_FAMILY_MEMBERS_RESIDING' },
      { label: '🔒 Locked', value: 'LOCKED' },
      { label: '🚚 Shifted', value: 'SHIFTED_NEW_ADDRESS_NOT_AVAILABLE' },
      { label: '❓ Address Not Found', value: 'ADDRESS_NOT_TRACED' },
    ],
    required: true,
  },
  {
    key: 'classificationCode',
    question: 'What is the classification?',
    options: [
      { label: '💼 Workable - In House Field', value: 'WORKABLE_1_INHOUSE_FIELD' },
      { label: '⚖️ Workable - Hard Accounts', value: 'WORKABLE_3_HARD_ACCOUNTS_LEGAL_AGGRESSIVE' },
      { label: '❌ Not Workable', value: 'NON_WORKABLE_NC_SKIP' },
    ],
    required: true,
  },
  {
    key: 'officeStatus',
    question: 'What is the office/business status?',
    options: [
      { label: '🏢 Active Business', value: 'ACTIVE_BUSINESS_SAME_PLACE' },
      { label: '🏃 Business Running', value: 'BUSINESS_RUNNING_SAME_PLACE' },
      { label: '✅ Active', value: 'ACTIVE' },
      { label: '🚫 Business Closed', value: 'BUSINESS_CLOSED' },
      { label: '❓ Address Not Traced', value: 'ADDRESS_NOT_TRACED' },
    ],
    required: false,
  },
  {
    key: 'reasonForDefault',
    question: 'What is the reason for default?',
    options: [
      { label: '🚪 Business Closed', value: 'BUSINESS_CLOSED' },
      { label: '🏃 Customer Absconding', value: 'CUSTOMER_ABSCONDING' },
      { label: '📉 Business Slow Down', value: 'BUSINESS_SLOW_DOWN' },
      { label: '💸 Temporary Financial Problem', value: 'TEMPORARY_FINANCIAL_PROBLEM' },
      { label: '🚨 Absconding NC Skip', value: 'CUSTOMER_ABSCONDING_NC_SKIP' },
      { label: '😤 Intentional Defaulter', value: 'INTENTIONAL_DEFAULTER' },
    ],
    required: false,
  },
  {
    key: 'projection',
    question: 'What is your recovery projection?',
    options: [
      { label: '✅ Recoverable', value: 'RECOVERABLE' },
      { label: '❌ Non-Recoverable', value: 'NON_RECOVERABLE' },
      { label: '❓ Uncertain', value: 'UNCERTAIN' },
    ],
    required: false,
  },
];

export default function SubmitVisitModal({
  visible,
  caseData,
  selectedAddress,
  onClose,
  onSubmit,
}) {
  // ✅ FIX 1: Get apiClient from AuthContext instead of using raw fetch
  const { apiClient } = useAuth();

  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({});
  const [cameraVisible, setCameraVisible] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [facing, setFacing] = useState('back');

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
      resetForm();
      captureGPS();
      requestCameraPermission();
    }
  }, [visible]);

  const resetForm = () => {
    setCurrentStep(0);
    setFormData({});
    setCustomerProfile('');
    setAmount('');
    setPtpDate('');
    setFieldUpdateFeedback('');
    setCustomerPhoto(null);
    setError(null);
  };

  const requestCameraPermission = async () => {
    try {
      const { status } = await requestPermission();
      if (status !== 'granted') {
        Alert.alert('Camera Permission', 'Camera permission is required to take photos');
      }
    } catch (err) {
      console.error('Camera permission error:', err);
    }
  };

  const captureGPS = async () => {
    try {
      setGpsLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        console.warn('Location permission denied');
        setGpsLoading(false);
        return;
      }

      // ✅ FIX 2: Removed unsupported `timeout` option from getCurrentPositionAsync
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      let gpsAddress = null;
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        if (reverseGeocode && reverseGeocode.length > 0) {
          const addr = reverseGeocode[0];
          gpsAddress = `${addr.street || ''}, ${addr.city || ''}, ${addr.region || ''} ${addr.postalCode || ''}`.trim();
        }
      } catch (err) {
        console.warn('Reverse geocode failed:', err);
      }

      setGpsLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        altitude: location.coords.altitude || null,
        address: gpsAddress,
      });
    } catch (err) {
      console.error('GPS error:', err);
      Alert.alert('Location Error', 'Could not capture GPS location. Location will be optional.');
    } finally {
      setGpsLoading(false);
    }
  };

  const handleOptionSelect = (optionValue) => {
    const updated = { ...formData, [questionFlow[currentStep].key]: optionValue };
    setFormData(updated);

    if (currentStep < questionFlow.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(questionFlow.length);
    }
  };

  const handlePickPhoto = async () => {
    if (!permission?.granted) {
      Alert.alert('Camera Permission Required', 'Please enable camera permissions');
      return;
    }
    setCameraVisible(true);
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
      });

      if (photo) {
        setCustomerPhoto(photo.uri);
        setCameraVisible(false);
        console.log('Photo captured:', photo.uri);
      }
    } catch (err) {
      console.error('Take picture error:', err);
      Alert.alert('Error', 'Failed to take picture');
    }
  };

  const handleSubmitVisit = async () => {
    try {
      if (!formData.disp || !formData.contactability || !formData.residenceStatus || !formData.classificationCode) {
        setError('Please complete all required questions');
        return;
      }

      // ✅ FIX 3: Consistent loanNumber extraction
      const loanNumber = caseData?.loanNumber || caseData?.loan_number;

      if (!loanNumber) {
        setError('Loan number is required');
        return;
      }

      if (!apiClient) {
        setError('API client not available. Please login again.');
        return;
      }

      setSubmitting(true);
      setError(null);

      const payload = new FormData();

      payload.append('loanNumber', loanNumber);
      payload.append('disp', formData.disp);
      payload.append('contactability', formData.contactability);
      payload.append('residenceStatus', formData.residenceStatus);
      payload.append('classificationCode', formData.classificationCode);

      if (formData.officeStatus) payload.append('officeStatus', formData.officeStatus);
      if (formData.reasonForDefault) payload.append('reasonForDefault', formData.reasonForDefault);
      if (formData.projection) payload.append('projection', formData.projection);
      if (customerProfile) payload.append('customerProfile', customerProfile);
      if (amount) payload.append('amount', parseFloat(amount));
      if (ptpDate) payload.append('ptpDate', ptpDate);
      if (fieldUpdateFeedback) payload.append('fieldUpdateFeedback', fieldUpdateFeedback);

      const today = new Date().toISOString().split('T')[0];
      payload.append('visitDate', today);

      if (gpsLocation) {
        payload.append('latitude', gpsLocation.latitude);
        payload.append('longitude', gpsLocation.longitude);
        payload.append('gpsAccuracy', gpsLocation.accuracy);
        if (gpsLocation.altitude) payload.append('gpsAltitude', gpsLocation.altitude);
        if (gpsLocation.address) payload.append('gpsAddress', gpsLocation.address);
      }

      // ✅ FIX 4: selectedAddress is a plain string from the API, not an object
      // allocationId should come from caseData instead
      if (caseData?.allocationId) {
        payload.append('allocationId', caseData.allocationId);
      } else if (caseData?.allocation_id) {
        payload.append('allocationId', caseData.allocation_id);
      }

      if (customerPhoto) {
        payload.append('image', {
          uri: customerPhoto,
          name: `visit_${loanNumber}_${Date.now()}.jpg`,
          type: 'image/jpeg',
        });
      }

      console.log('Submitting visit log for loan:', loanNumber);

      // ✅ FIX 5: Use apiClient (axios) properly — no .ok/.text() fetch-style checks
      const response = await apiClient.post('/visit-logs', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'X-Visit-Source': 'MOBILE_APP',
        },
      });

      // ✅ FIX 6: axios response data is directly in response.data
      const responseData = response.data;
      console.log('Visit log created successfully:', responseData);

      if (onSubmit) {
        onSubmit(responseData);
      }

      Alert.alert('✅ Success', 'Visit log submitted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            resetForm();
            if (onClose) onClose();
          },
        },
      ]);

    } catch (err) {
      console.error('Error submitting visit log:', err);
      // ✅ FIX 7: Axios errors contain response in err.response.data
      const errorMsg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to submit visit log. Please try again.';
      setError(errorMsg);
      Alert.alert('Error', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleCamera = () => {
    setFacing(facing === 'back' ? 'front' : 'back');
  };

  const renderQuestionStep = () => {
    if (currentStep >= questionFlow.length) {
      return null;
    }

    const question = questionFlow[currentStep];
    return (
      <View>
        <Text style={styles.questionText}>{question.question}</Text>
        <View style={styles.optionsContainer}>
          {question.options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.optionButton,
                formData[question.key] === option.value
                  ? styles.optionButtonSelected
                  : styles.optionButtonDefault,
              ]}
              onPress={() => handleOptionSelect(option.value)}
            >
              <Text
                style={[
                  styles.optionButtonText,
                  formData[question.key] === option.value
                    ? styles.optionButtonTextSelected
                    : styles.optionButtonTextDefault,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderAdditionalFieldsStep = () => {
    if (currentStep !== questionFlow.length) {
      return null;
    }

    return (
      <ScrollView style={styles.scrollView}>
        <View style={styles.scrollContent}>
          <Text style={styles.questionText}>Review & Add Details</Text>

          <View style={[styles.card, styles.summaryCard]}>
            <Text style={styles.cardTitle}>✅ Summary</Text>
            <Text style={styles.cardSubtitle}>Your responses</Text>
            <View style={styles.summaryGrid}>
              {Object.entries(formData).map(([key, value]) => (
                <View key={key} style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>{key.toUpperCase()}</Text>
                  <Text style={styles.summaryValue}>{value || 'Not selected'}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>📸 Visit Photo</Text>
            {customerPhoto ? (
              <View style={styles.photoContainer}>
                <Image source={{ uri: customerPhoto }} style={styles.photoImage} />
                <TouchableOpacity
                  style={[styles.button, styles.buttonSecondary]}
                  onPress={() => setCustomerPhoto(null)}
                >
                  <Icon name="trash-can" size={18} color={colors.error} />
                  <Text style={[styles.buttonText, { color: colors.error }]}>Remove Photo</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.button, styles.buttonPrimary]}
                onPress={handlePickPhoto}
                disabled={submitting}
              >
                <Icon name="camera" size={18} color={colors.surface} />
                <Text style={[styles.buttonText, { color: colors.surface }]}>Take Photo</Text>
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>👤 Customer Profile</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter customer profile details"
              value={customerProfile}
              onChangeText={setCustomerProfile}
              editable={!submitting}
              placeholderTextColor={colors.textDisabled}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>💰 Amount</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              editable={!submitting}
              placeholderTextColor={colors.textDisabled}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>📅 Promise To Pay Date</Text>
            <TextInput
              style={styles.textInput}
              placeholder="YYYY-MM-DD"
              value={ptpDate}
              onChangeText={setPtpDate}
              editable={!submitting}
              placeholderTextColor={colors.textDisabled}
            />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>💬 Field Update Feedback</Text>
            <TextInput
              style={[styles.textInput, styles.textInputMultiline]}
              placeholder="Enter feedback"
              value={fieldUpdateFeedback}
              onChangeText={setFieldUpdateFeedback}
              multiline
              numberOfLines={4}
              editable={!submitting}
              placeholderTextColor={colors.textDisabled}
            />
          </View>

          {gpsLocation && (
            <View style={[styles.card, { borderColor: colors.info, backgroundColor: colors.infoLight }]}>
              <Text style={{ color: colors.info, fontWeight: '600', marginBottom: spacing.sm }}>
                📍 GPS Location Captured
              </Text>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                Lat: {gpsLocation.latitude.toFixed(6)}, Lon: {gpsLocation.longitude.toFixed(6)}
              </Text>
              {gpsLocation.address && (
                <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: spacing.xs }}>
                  {gpsLocation.address}
                </Text>
              )}
            </View>
          )}

          {error && (
            <View style={[styles.card, { borderColor: colors.error, backgroundColor: colors.errorLight }]}>
              <Text style={{ color: colors.error, fontWeight: '600' }}>⚠️ {error}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

        {cameraVisible ? (
          <View style={styles.camera}>
            <CameraView
              ref={cameraRef}
              facing={facing}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={styles.cameraHeader}>
              <TouchableOpacity
                style={styles.cameraCloseButton}
                onPress={() => setCameraVisible(false)}
              >
                <Icon name="close" size={24} color={colors.surface} />
              </TouchableOpacity>
            </View>
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={[styles.button, styles.buttonSecondary]}
                onPress={toggleCamera}
              >
                <Icon name="camera-flip" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cameraTakePictureButton}
                onPress={takePicture}
              >
                <Icon name="camera" size={32} color={colors.surface} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => {
                  if (currentStep > 0) {
                    setCurrentStep(currentStep - 1);
                  } else {
                    onClose();
                  }
                }}
              >
                <Icon name="arrow-left" size={24} color={colors.primary} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Visit Log</Text>
              <View style={styles.backButton} />
            </View>

            {currentStep < questionFlow.length ? (
              <ScrollView style={styles.scrollView}>
                <View style={styles.scrollContent}>
                  {renderQuestionStep()}
                  <View style={styles.stepIndicator}>
                    <Text style={styles.stepText}>
                      Step {currentStep + 1} of {questionFlow.length}
                    </Text>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${((currentStep + 1) / questionFlow.length) * 100}%`,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              </ScrollView>
            ) : (
              renderAdditionalFieldsStep()
            )}

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.footerButton, styles.buttonSecondary]}
                onPress={() => {
                  if (currentStep > 0) {
                    setCurrentStep(currentStep - 1);
                  } else {
                    onClose();
                  }
                }}
                disabled={submitting}
              >
                <Text style={[styles.buttonText, { color: colors.textPrimary }]}>
                  {currentStep === 0 ? 'Cancel' : 'Back'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.footerButton, styles.buttonPrimary]}
                onPress={
                  currentStep < questionFlow.length - 1
                    ? () => setCurrentStep(currentStep + 1)
                    : currentStep === questionFlow.length - 1
                    ? () => setCurrentStep(currentStep + 1)
                    : handleSubmitVisit
                }
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={colors.surface} size="small" />
                ) : (
                  <>
                    <Text style={[styles.buttonText, { color: colors.surface }]}>
                      {currentStep >= questionFlow.length ? 'Submit' : 'Next'}
                    </Text>
                    <Icon
                      name={currentStep >= questionFlow.length ? 'check' : 'arrow-right'}
                      size={18}
                      color={colors.surface}
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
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

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },

  questionText: {
    fontSize: normalize(28),
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
  },

  optionsContainer: {
    marginBottom: spacing.xl,
  },

  optionButton: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    borderRadius: normalize(16),
    marginBottom: spacing.md,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: normalize(70),
  },

  optionButtonDefault: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },

  optionButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  optionButtonText: {
    fontSize: normalize(18),
    fontWeight: '600',
    textAlign: 'center',
  },

  optionButtonTextDefault: {
    color: colors.textPrimary,
  },

  optionButtonTextSelected: {
    color: colors.surface,
  },

  stepIndicator: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },

  stepText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },

  progressBar: {
    width: '100%',
    height: normalize(6),
    backgroundColor: colors.background,
    borderRadius: normalize(3),
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },

  card: {
    backgroundColor: colors.surface,
    borderRadius: normalize(12),
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },

  summaryCard: {
    backgroundColor: colors.successLight,
    borderColor: colors.success,
  },

  cardTitle: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: colors.success,
    marginBottom: spacing.sm,
  },

  cardSubtitle: {
    fontSize: normalize(12),
    fontWeight: '500',
    color: colors.textTertiary,
    marginBottom: spacing.md,
  },

  summaryGrid: {
    marginTop: spacing.md,
  },

  summaryItem: {
    marginBottom: spacing.sm,
  },

  summaryLabel: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },

  summaryValue: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: colors.textPrimary,
  },

  fieldContainer: {
    marginBottom: spacing.lg,
  },

  fieldLabel: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },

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

  textInputMultiline: {
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },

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

  buttonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    letterSpacing: 0.3,
  },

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

  camera: {
    flex: 1,
    justifyContent: 'flex-end',
  },

  cameraHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    zIndex: 10,
  },

  cameraCloseButton: {
    width: normalize(40),
    height: normalize(40),
    borderRadius: normalize(8),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cameraControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },

  cameraTakePictureButton: {
    width: normalize(70),
    height: normalize(70),
    borderRadius: normalize(35),
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});