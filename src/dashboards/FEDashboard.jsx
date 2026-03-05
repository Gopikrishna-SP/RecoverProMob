import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  StatusBar,
  TextInput,
  Animated,
} from 'react-native';

import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../context/AuthContext';

import CaseDetailModal from '../screens/CaseDetailModal';
import AddressListModal from '../screens/AddressListModal';
import InAppMapModal from '../screens/InAppMapModal';
import SubmitVisitModal from '../screens/SubmitVisitModal';

// ==========================
// RESPONSIVE FOUNDATION
// ==========================
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('screen');
const BASE_WIDTH = 375;

const getDeviceWidth = () => Math.min(SCREEN_WIDTH, SCREEN_HEIGHT);
const scale = (size) => (getDeviceWidth() / BASE_WIDTH) * size;
const normalize = (size) => Math.round(scale(size));

// ==========================
// 8PT DESIGN SYSTEM
// ==========================
const SPACING = {
  xxs: normalize(4),
  xs: normalize(8),
  sm: normalize(12),
  md: normalize(16),
  lg: normalize(24),
  xl: normalize(32),
  xxl: normalize(40),
};

const RADIUS = {
  sm: normalize(12),
  md: normalize(16),
  lg: normalize(20),
};

const TYPO = {
  h1: normalize(22),
  h2: normalize(18),
  body: normalize(14),
  caption: normalize(12),
};

const ELEVATION = {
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

// ==========================
// UNIFIED COLOR PALETTE (ProfilePage + FEDashboard)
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

export default function FEDashboard() {
  const { apiClient } = useAuth();
  const [cases, setCases] = useState([]);
  const [filteredCases, setFilteredCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [currentDate] = useState(new Date());
  const [firstName, setFirstName] = useState('User');
  const [lastName, setLastName] = useState('');
  const searchAnim = useRef(new Animated.Value(0)).current;
  const cardAnimationsRef = useRef({});

  // Modal states
  const [caseDetailVisible, setCaseDetailVisible] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [addressListVisible, setAddressListVisible] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [visitDetailsVisible, setVisitDetailsVisible] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);

  useEffect(() => {
    fetchCases();
    fetchUserProfile();
  }, [apiClient]);

  useEffect(() => {
    handleSearch(searchQuery);
  }, [searchQuery, cases]);

  const fetchUserProfile = async () => {
    try {
      if (!apiClient) return;
      const response = await apiClient.get('/profile');
      setFirstName(response.data.firstName || 'User');
      setLastName(response.data.lastName || '');
    } catch (err) {
      console.warn('Profile fetch error:', err.message);
      setFirstName('User');
      setLastName('');
    }
  };

  const fetchCases = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!apiClient) {
        throw new Error('API client not configured');
      }

      const response = await apiClient.get('/fe/dashboard/cases');
      const caseData = Array.isArray(response.data) ? response.data : [];

      console.log('✅ Cases fetched:', caseData.length);
      setCases(caseData);
      setFilteredCases(caseData);

      if (caseData.length === 0) {
        setError('No cases found');
      }
    } catch (err) {
      console.error('❌ Error fetching cases:', err);
      setError(err.response?.data?.message || 'Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    const lower = query.toLowerCase();
    const filtered = cases.filter((item) => {
      return (
        item.borrowerName?.toLowerCase().includes(lower) ||
        item.caseId?.toLowerCase().includes(lower) ||
        item.loanNumber?.toLowerCase().includes(lower) ||
        item.phone?.toLowerCase().includes(lower)
      );
    });
    setFilteredCases(filtered);
  };

  const openCaseDetail = (caseItem) => {
    setSelectedCase(caseItem);
    setCaseDetailVisible(true);
  };

  const openAddressList = (caseItem) => {
    setSelectedCase(caseItem);
    setAddressListVisible(true);
  };

  const handleAddressSelected = (address) => {
    setSelectedAddress(address);
    setAddressListVisible(false);
    setMapModalVisible(true);
  };

  const handleMapSubmit = (mapData) => {
    console.log('📍 Map data received:', mapData);
    setMapModalVisible(false);
    if (mapData && mapData.address) {
      setSelectedAddress(mapData.address);
    }
    setTimeout(() => {
      setVisitDetailsVisible(true);
    }, 400);
  };

  const handleVisitSubmit = async (visitData) => {
    try {
      const formData = new FormData();
      formData.append('caseId', visitData.caseId);
      formData.append('loanNumber', visitData.loanNumber);
      formData.append('borrowerName', visitData.borrowerName);
      formData.append('address', visitData.address);
      formData.append('visitStatus', visitData.visitStatus);
      formData.append('remarks', visitData.remarks);
      formData.append('gpsLatitude', visitData.gps.latitude);
      formData.append('gpsLongitude', visitData.gps.longitude);
      formData.append('gpsAccuracy', visitData.gps.accuracy);
      formData.append('gpsAltitude', visitData.gps.altitude);
      formData.append('gpsTimestamp', visitData.gps.timestamp);
      formData.append('visitedAt', visitData.visitedAt);

      if (visitData.photo) {
        formData.append('photo', {
          uri: visitData.photo.uri,
          type: visitData.photo.type || 'image/jpeg',
          name: visitData.photo.filename || `visit_${Date.now()}.jpg`,
        });
      }

      const response = await apiClient.post('/fe/cases/visit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('✅ Visit submitted:', response.data);
      Alert.alert('Success', 'Visit details submitted successfully');
      setVisitDetailsVisible(false);
      fetchCases();
    } catch (err) {
      console.error('❌ Submit error:', err);
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit visit');
    }
  };

  const getStatusConfig = (status) => {
    const configs = {
      visited: { backgroundColor: colors.successLight, textColor: colors.foGreen, icon: 'check-circle' },
      assigned: { backgroundColor: colors.warningLight, textColor: colors.vendorAmber, icon: 'alert-circle' },
      pending: { backgroundColor: '#fce7f3', textColor: '#be185d', icon: 'clock' },
      inprogress: { backgroundColor: colors.infoLight, textColor: colors.primary, icon: 'progress-clock' },
    };
    return configs[status] || configs.inprogress;
  };

  const getCardAnimation = (caseId) => {
    if (!cardAnimationsRef.current[caseId]) {
      cardAnimationsRef.current[caseId] = new Animated.Value(0);
    }
    return cardAnimationsRef.current[caseId];
  };

  const onCardPress = (anim, callback) => {
    Animated.sequence([
      Animated.timing(anim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(anim, {
        toValue: 0,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (callback) callback();
    });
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
      colors={['#00A550', '#009845']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.headerSection}
    >
      <View><Text style={styles.welcomeLabel}>{getTimeGreeting()}</Text></View>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{firstName}</Text>
        <Text style={styles.greetingSubtitle}>
          Here's what's happening with your assignments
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
        <Text style={styles.loadingText}>Loading cases...</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <WelcomeHeader />

          {/* Search */}
          <View style={styles.searchSection}>
            <Animated.View
              style={[
                styles.searchInputWrapper,
                {
                  borderColor: searchAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#eef2f7', colors.primary],
                  }),
                },
              ]}
            >
              <Icon
                name="magnify"
                size={normalize(20)}
                color={searchFocused ? colors.primary : colors.textTertiary}
              />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name, ID, loan, phone..."
                placeholderTextColor={colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  Animated.timing(searchAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: false,
                  }).start();
                }}
                onBlur={() => {
                  setSearchFocused(false);
                  Animated.timing(searchAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: false,
                  }).start();
                }}
                clearButtonMode="while-editing"
              />
            </Animated.View>
          </View>

          {/* Error State */}
          {error && filteredCases.length === 0 && (
            <View style={styles.errorBox}>
              <Icon name="alert-circle" size={normalize(18)} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={fetchCases}
                activeOpacity={0.7}
              >
                <Icon name="refresh" size={normalize(16)} color={colors.surface} />
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Cases List */}
          {filteredCases.length === 0 && !error ? (
            <View style={styles.emptyCard}>
              <Icon
                name="inbox-outline"
                size={normalize(48)}
                color={colors.textTertiary}
              />
              <Text style={styles.emptyText}>
                {searchQuery ? 'No cases match your search' : 'No cases found'}
              </Text>
            </View>
          ) : (
            filteredCases.map((caseItem) => (
              <CaseCardItem
                key={caseItem.loanNumber}
                caseItem={caseItem}
                onPressDetail={() => openCaseDetail(caseItem)}
                onPressAddresses={() => openAddressList(caseItem)}
                getStatusConfig={getStatusConfig}
                cardAnim={getCardAnimation(caseItem._id)}
                onCardPress={onCardPress}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Modals */}
      <CaseDetailModal
        visible={caseDetailVisible}
        caseData={selectedCase}
        onClose={() => setCaseDetailVisible(false)}
        onAddressSelect={(address) => {
          setCaseDetailVisible(false);
          setSelectedAddress(address);
          setMapModalVisible(true);
        }}
      />

      <AddressListModal
        visible={addressListVisible}
        caseData={selectedCase}
        onClose={() => setAddressListVisible(false)}
        onSelectAddress={handleAddressSelected}
      />

      <InAppMapModal
        visible={mapModalVisible}
        address={selectedAddress}
        caseData={selectedCase}
        onClose={() => setMapModalVisible(false)}
        onSubmit={handleMapSubmit}
      />

      <SubmitVisitModal
        visible={visitDetailsVisible}
        caseData={selectedCase}
        selectedAddress={selectedAddress}
        onClose={() => setVisitDetailsVisible(false)}
        onSubmit={handleVisitSubmit}
      />
    </>
  );
}

function CaseCardItem({
  caseItem,
  onPressDetail,
  onPressAddresses,
  getStatusConfig,
  cardAnim,
  onCardPress,
}) {
  const statusConfig = getStatusConfig(caseItem.status);

  return (
    <TouchableOpacity activeOpacity={1} onPress={() => onCardPress(cardAnim, onPressDetail)}>
      <Animated.View
        style={[
          styles.caseCard,
          {
            transform: [
              {
                scale: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 0.98],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleGroup}>
            <Text style={styles.cardTitle}>{caseItem.borrowerName}</Text>
            <Text style={styles.cardSubtitle}>{caseItem.loanNumber}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.backgroundColor }]}>
            <Icon name={statusConfig.icon} size={normalize(12)} color={statusConfig.textColor} />
            <Text style={[styles.statusText, { color: statusConfig.textColor }]}>
              {caseItem.status}
            </Text>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <DetailItem icon="currency-inr" label="Amount" value={caseItem.loanAmount || '₹0'} />
          <DetailItem icon="phone" label="Phone" value={caseItem.phone || 'N/A'} />
          <DetailItem icon="map-marker" label="Location" value={caseItem.location || 'N/A'} />
        </View>

        <View style={styles.addressBox}>
          <Icon name="home" size={normalize(16)} color={colors.textSecondary} />
          <Text style={styles.addressText} numberOfLines={2}>
            {caseItem.address || 'N/A'}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <ActionButton
            icon="arrow-right"
            label="Visit"
            onPress={onPressAddresses}
            variant="primary"
          />

        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

function DetailItem({ icon, label, value }) {
  return (
    <View style={styles.detailItem}>
      <View style={styles.detailIconBox}>
        <Icon name={icon} size={normalize(16)} color={colors.primary} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function ActionButton({ icon, label, onPress, variant = 'primary' }) {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[
        styles.actionButton,
        isPrimary ? styles.actionButtonPrimary : styles.actionButtonSecondary,
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Icon
        name={icon}
        size={normalize(16)}
        color={isPrimary ? colors.surface : colors.primary}
      />
      <Text style={[styles.actionButtonText, isPrimary && styles.actionButtonTextPrimary]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ==========================
// ENTERPRISE STYLES
// ==========================
// ==========================
// FEDASH – MODERN COMPACT UI
// ==========================
const { width } = Dimensions.get('screen');
const guidelineBaseWidth = 375;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: normalize(16),
    paddingBottom: normalize(32),
  },

  /* =========================
     HEADER
  ========================= */

  headerSection: {
    paddingHorizontal: normalize(20),
    paddingTop: normalize(20),
    paddingBottom: normalize(20),
    marginHorizontal: normalize(16),
    marginBottom: normalize(60),
    borderRadius: normalize(14),
    overflow: 'hidden',
  },

  welcomeLabel: {
    fontSize: normalize(11),
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '700',
    marginBottom: normalize(8),
    letterSpacing: 3,
    textTransform: 'uppercase',
  },

  greetingContainer: {
    marginBottom: normalize(12),
  },

  greetingText: {
    fontSize: normalize(32),
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.3,
  },

  greetingSubtitle: {
    fontSize: normalize(12),
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
    marginTop: normalize(4),
    letterSpacing: 0.3,
  },

  dateTimeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: normalize(12),
    padding: normalize(12),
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
    fontSize: normalize(22),
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: normalize(28),
  },

  dateLabel: {
    fontSize: normalize(11),
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: normalize(2),
    fontWeight: '400',
  },

  dateIconContainer: {
    opacity: 0.8,
  },

  /* =========================
     SEARCH
  ========================= */

  searchSection: {
    paddingHorizontal: normalize(16),
    marginBottom: normalize(16),
  },

  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: normalize(44),
    borderRadius: normalize(12),
    backgroundColor: '#ffffff',
    paddingHorizontal: normalize(14),
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.05)',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  searchInput: {
    flex: 1,
    marginLeft: normalize(8),
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#0f172a',
  },

  /* =========================
     CASE CARD
  ========================= */

  caseCard: {
    marginHorizontal: normalize(16),
    marginBottom: normalize(16),
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    padding: normalize(16),
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.05)',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: normalize(12),
  },

  titleGroup: {
    flex: 1,
    paddingRight: normalize(8),
  },

  cardTitle: {
    fontSize: normalize(16),
    fontWeight: '700',
    color: '#0f172a',
  },

  cardSubtitle: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: '#64748b',
    marginTop: normalize(4),
  },

  /* =========================
     STATUS BADGE
  ========================= */

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: normalize(4),
    paddingHorizontal: normalize(8),
    borderRadius: normalize(8),
  },

  statusText: {
    fontSize: normalize(11),
    fontWeight: '600',
    marginLeft: normalize(4),
    textTransform: 'uppercase',
  },

  /* =========================
     DETAILS GRID
  ========================= */

  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: normalize(12),
  },

  detailItem: {
    width: (width - normalize(16) * 2 - normalize(12)) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: normalize(12),
  },

  detailIconBox: {
    width: normalize(36),
    height: normalize(36),
    borderRadius: normalize(8),
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: normalize(8),
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: normalize(11),
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: normalize(2),
    textTransform: 'uppercase',
  },

  detailValue: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#0f172a',
  },

  /* =========================
     ADDRESS BOX
  ========================= */

  addressBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: normalize(10),
    paddingHorizontal: normalize(12),
    backgroundColor: '#f8fafc',
    borderRadius: normalize(8),
    marginBottom: normalize(12),
  },

  addressText: {
    flex: 1,
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#64748b',
    lineHeight: normalize(20),
    marginLeft: normalize(8),
  },

  /* =========================
     ACTION BUTTONS
  ========================= */

  actionButtons: {
    flexDirection: 'row',
    marginTop: normalize(4),
  },

  actionButton: {
    flex: 1,
    minHeight: normalize(44),
    borderRadius: normalize(8),
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },

  actionButtonPrimary: {
    backgroundColor: '#0AA550',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  actionButtonSecondary: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.05)',
  },

  actionButtonText: {
    fontSize: normalize(14),
    fontWeight: '600',
    marginLeft: normalize(6),
    color: '#1e40af',
  },

  actionButtonTextPrimary: {
    color: '#ffffff',
  },

  /* =========================
     STATES
  ========================= */

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f2f5f9',
  },

  loadingText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#64748b',
    marginTop: normalize(10),
  },

  emptyCard: {
    marginHorizontal: normalize(16),
    paddingVertical: normalize(48),
    paddingHorizontal: normalize(24),
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.05)',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  emptyText: {
    marginTop: normalize(12),
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#64748b',
    textAlign: 'center',
  },

  errorBox: {
    marginHorizontal: normalize(16),
    marginBottom: normalize(16),
    paddingVertical: normalize(14),
    paddingHorizontal: normalize(14),
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    borderLeftWidth: 3,
    borderLeftColor: '#dc2626',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },

  errorText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: '#dc2626',
    textAlign: 'center',
  },

  retryBtn: {
    marginTop: normalize(12),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: normalize(18),
    paddingVertical: normalize(10),
    backgroundColor: '#1e40af',
    borderRadius: normalize(8),
    alignSelf: 'center',
    minHeight: normalize(44),
  },

  retryText: {
    marginLeft: normalize(6),
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#ffffff',
  },
});