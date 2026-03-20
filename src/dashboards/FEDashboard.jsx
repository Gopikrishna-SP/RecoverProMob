import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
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
import logger from '../utils/logger';
import { getErrorMessage } from '../utils/errorHandler';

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
// COLLAPSIBLE HEADER CONSTANTS
// ==========================
const HEADER_HEIGHT = normalize(170);

// ==========================
// CARD SNAP CONSTANTS
// ==========================
// WelcomeHeader gradient (~181px) + DragHandle container (~24px)
// Tweak this value if a green sliver is still visible after first snap
const HEADER_FULL_HEIGHT = normalize(242); // header ~205 + dragHandle container ~24

// card padding (16) + header section + grid + address + button + marginBottom (16) ≈ 240px
const CARD_HEIGHT = normalize(240);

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
// UNIFIED COLOR PALETTE
// ==========================
const colors = {
  primary: '#475569',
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

  adminRed: '#ef4444',
  foGreen: '#10b981',
  vendorAmber: '#f59e0b',
  defaultGreen: '#16a34a',
};

// ==========================
// DEBOUNCE UTILITY
// ==========================
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ==========================
// TYPEWRITER HOOK
// ==========================
function useTypewriter(text, speed = 60) {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text]);
  return displayed;
}

// ==========================
// WELCOME HEADER COMPONENT
// ==========================
function WelcomeHeader({ firstName, currentDate }) {
  // FIX #2 & #10 — greeting computed once via useMemo, typewriter only on name
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning,';
    if (hour < 18) return 'Good afternoon,';
    return 'Good evening,';
  }, []);

  const nameText = useTypewriter(firstName, 80);

  const dateDay = currentDate.getDate();
  const dateMonthYear = (() => {
    const options = { month: 'short', year: 'numeric' };
    const monthYear = currentDate.toLocaleDateString('en-IN', options);
    const day = currentDate.toLocaleDateString('en-IN', { weekday: 'short' }).toUpperCase();
    return `${monthYear} · ${day}`;
  })();

  return (
    <LinearGradient
      colors={['#00A550', '#009845']}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.headerSection}
    >
      <View>
        <Text style={styles.welcomeLabel}>{greeting}</Text>
      </View>
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{nameText}</Text>
        <Text style={styles.greetingSubtitle}>
          Here's what's happening with your assignments
        </Text>
      </View>
      <View style={styles.dateTimeContainer}>
        <View style={styles.dateInfo}>
          <Text style={styles.dateNumber}>{dateDay}</Text>
          <Text style={styles.dateLabel}>{dateMonthYear}</Text>
        </View>
        <View style={styles.dateIconContainer}>
          <Icon name="calendar-outline" size={normalize(24)} color="#ffffff" />
        </View>
      </View>
    </LinearGradient>
  );
}

// ==========================
// SEARCH BAR COMPONENT
// ==========================
function SearchBar({ searchQuery, setSearchQuery, searchFocused, setSearchFocused, searchAnim }) {
  return (
    <Animated.View
      style={[
        styles.searchInputWrapper,
        {
          borderColor: searchAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['#e2e8f0', colors.primary],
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
          Animated.timing(searchAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
        }}
        onBlur={() => {
          setSearchFocused(false);
          Animated.timing(searchAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
        }}
        clearButtonMode="while-editing"
      />
    </Animated.View>
  );
}

// ==========================
// MAIN DASHBOARD
// ==========================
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

  // FIX #7 — debounced search
  const debouncedSearch = useRef(
    debounce((query, allCases) => {
      const lower = query.toLowerCase();
      const filtered = allCases.filter((item) =>
        item.borrowerName?.toLowerCase().includes(lower) ||
        item.caseId?.toLowerCase().includes(lower) ||
        item.loanNumber?.toLowerCase().includes(lower) ||
        item.phone?.toLowerCase().includes(lower)
      );
      setFilteredCases(filtered);
    }, 300)
  ).current;

  // Modal states
  const [caseDetailVisible, setCaseDetailVisible] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [addressListVisible, setAddressListVisible] = useState(false);
  const [mapModalVisible, setMapModalVisible] = useState(false);
  const [visitDetailsVisible, setVisitDetailsVisible] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);

  useEffect(() => {
    if (apiClient) {
      fetchCases();
      fetchUserProfile();
    }
  }, [apiClient]);

  // FIX #7 — trigger debounced search on query or cases change
  useEffect(() => {
    debouncedSearch(searchQuery, cases);
  }, [searchQuery, cases]);

  const fetchUserProfile = async () => {
    try {
      if (!apiClient) return;
      const response = await apiClient.get('/profile');
      if (response && response.data) {
        setFirstName(response.data.firstName || 'User');
        setLastName(response.data.lastName || '');
      }
    } catch (err) {
      logger.warn('Profile fetch error', { message: err.message });
      setFirstName('User');
      setLastName('');
    }
  };

  const fetchCases = async () => {
    let isMounted = true;
    try {
      setLoading(true);
      setError(null);

      if (!apiClient) throw new Error('API client not configured');

      const response = await apiClient.get('/fe/dashboard/cases');
      if (!isMounted) return;

      const caseData = Array.isArray(response?.data) ? response.data : [];

      if (caseData.length === 0) {
        setError('No cases assigned to you yet');
      } else {
        setError(null);
      }

      setCases(caseData);
      setFilteredCases(caseData);
    } catch (err) {
      if (isMounted) {
        const userMessage = getErrorMessage(err);
        logger.error('Error fetching cases', { message: err.message });
        setError(userMessage);
      }
    } finally {
      if (isMounted) setLoading(false);
    }
    return () => { isMounted = false; };
  };

  // FIX #6 — normalize status before lookup
  const getStatusConfig = (rawStatus) => {
    const status = (rawStatus || '').toLowerCase();
    const configs = {
      visited:    { backgroundColor: colors.successLight, textColor: colors.foGreen,     icon: 'check-circle'    },
      assigned:   { backgroundColor: colors.warningLight, textColor: colors.vendorAmber, icon: 'alert-circle'    },
      pending:    { backgroundColor: '#fce7f3',           textColor: '#be185d',          icon: 'clock'           },
      inprogress: { backgroundColor: colors.infoLight,    textColor: colors.primary,     icon: 'progress-clock'  },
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
      Animated.timing(anim, { toValue: 1, duration: 80, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 80, useNativeDriver: true }),
    ]).start(() => { if (callback) callback(); });
  };

  const openCaseDetail = (caseItem) => {
    setSelectedCase(caseItem);
    setCaseDetailVisible(true);
  };

  const openAddressList = (caseItem) => {
    setSelectedCase(caseItem);
    setAddressListVisible(true);
  };

  // FIX #8 — modal transition with delay
  const handleAddressSelected = (address) => {
    setSelectedAddress(address);
    setAddressListVisible(false);
    setTimeout(() => setMapModalVisible(true), 300);
  };

  const handleMapSubmit = (mapData) => {
    setMapModalVisible(false);
    if (mapData && mapData.address) setSelectedAddress(mapData.address);
    setTimeout(() => setVisitDetailsVisible(true), 300);
  };

  const handleVisitSubmit = async (visitData) => {
    if (!visitData || !visitData.caseId || !visitData.loanNumber) {
      Alert.alert('Error', 'Invalid visit data. Please try again.');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('caseId', visitData.caseId);
      formData.append('loanNumber', visitData.loanNumber);
      formData.append('borrowerName', visitData.borrowerName || '');
      formData.append('address', visitData.address || '');
      formData.append('visitStatus', visitData.visitStatus || '');
      formData.append('remarks', visitData.remarks || '');
      formData.append('gpsLatitude', visitData.gps?.latitude || 0);
      formData.append('gpsLongitude', visitData.gps?.longitude || 0);
      formData.append('gpsAccuracy', visitData.gps?.accuracy || 0);
      formData.append('gpsAltitude', visitData.gps?.altitude || 0);
      formData.append('gpsTimestamp', visitData.gps?.timestamp || '');
      formData.append('visitedAt', visitData.visitedAt || new Date().toISOString());

      if (visitData.photo && typeof visitData.photo === 'object') {
        formData.append('photo', {
          uri: visitData.photo.uri,
          type: visitData.photo.type || 'image/jpeg',
          name: visitData.photo.filename || `visit_${Date.now()}.jpg`,
        });
      }

      const response = await apiClient.post('/fe/cases/visit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response && response.data) {
        Alert.alert('Success', 'Visit details submitted successfully');
        setVisitDetailsVisible(false);
        fetchCases();
      } else {
        Alert.alert('Error', 'Failed to submit visit details');
      }
    } catch (err) {
      const userMessage = getErrorMessage(err);
      logger.error('Submit error', { message: err.message });
      Alert.alert('Error', userMessage);
    }
  };

  // data[0] = HEADER → WelcomeHeader + DragHandle (scrolls away, goes behind cards)
  // data[1] = SEARCH → SearchBar (sticky, pinned by stickyHeaderIndices={[1]})
  // data[2+] = cases → CaseCards
  //
  // KEY INSIGHT: stickyHeaderIndices counts from data[0], NOT from ListHeaderComponent.
  // By keeping WelcomeHeader IN the data array (not in ListHeaderComponent), it scrolls
  // as a normal item and visually slides behind the sticky search bar + cards.
  const listData = useMemo(
    () => [
      { type: 'HEADER', id: '__header__' },
      { type: 'SEARCH', id: '__search__' },
      ...filteredCases,
    ],
    [filteredCases]
  );

  // Explicit snap positions so both header collapse + card advance are pixel-perfect:
  // • [0] = HEADER_FULL_HEIGHT  → first scroll snaps header fully off screen
  // • [n] = HEADER_FULL_HEIGHT + n * CARD_HEIGHT  → each subsequent scroll = exactly 1 card
  const snapOffsets = useMemo(() => {
    const offsets = [HEADER_FULL_HEIGHT];
    for (let i = 0; i < filteredCases.length; i++) {
      offsets.push(HEADER_FULL_HEIGHT + i * CARD_HEIGHT);
    }
    return offsets;
  }, [filteredCases.length]);

  const renderItem = useCallback(({ item }) => {
    if (item.type === 'HEADER') {
      return (
        <>
          <WelcomeHeader firstName={firstName} currentDate={currentDate} />
          <View style={styles.dragHandleContainer}>
            <View style={styles.dragHandle} />
          </View>
        </>
      );
    }
    if (item.type === 'SEARCH') {
      return (
        <View style={styles.stickySearchOuter}>
          <SearchBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchFocused={searchFocused}
            setSearchFocused={setSearchFocused}
            searchAnim={searchAnim}
          />
        </View>
      );
    }
    return (
      <CaseCardItem
        caseItem={item}
        onPressDetail={() => openCaseDetail(item)}
        onPressAddresses={() => openAddressList(item)}
        getStatusConfig={getStatusConfig}
        cardAnim={getCardAnimation(item._id)}
        onCardPress={onCardPress}
      />
    );
  }, [searchQuery, searchFocused, searchAnim, firstName, currentDate, filteredCases]);

  const ListFooterComponent = () => (
    <>
      {error && filteredCases.length === 0 && (
        <View style={styles.errorBox}>
          <Icon name="alert-circle" size={normalize(18)} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchCases} activeOpacity={0.7}>
            <Icon name="refresh" size={normalize(16)} color={colors.surface} />
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
      {!error && filteredCases.length === 0 && (
        <View style={styles.emptyCard}>
          <Icon name="inbox-outline" size={normalize(48)} color={colors.textTertiary} />
          <Text style={styles.emptyText}>
            {searchQuery ? 'No cases match your search' : 'No cases found'}
          </Text>
        </View>
      )}
    </>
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
      <StatusBar barStyle="dark-content" backgroundColor="#00A550" translucent={false} />
      <View style={styles.container}>
        <FlatList
          data={listData}
          renderItem={renderItem}
          keyExtractor={(item) =>
            item.type === 'HEADER'
              ? '__header__'
              : item.type === 'SEARCH'
              ? '__search__'
              : item._id?.toString() || item.loanNumber
          }

          stickyHeaderIndices={[1]}

          // SMOOTH COLLAPSE + SPRING SNAP — fast deceleration snaps to nearest offset
          decelerationRate="fast"

          // EXPLICIT SNAP POSITIONS:
          //   offset[0] = HEADER_FULL_HEIGHT  → first flick collapses header entirely
          //   offset[n] = HEADER_FULL_HEIGHT + n*CARD_HEIGHT  → one full card per scroll
          snapToOffsets={snapOffsets}

          // PREMIUM FEEL — no rubber-band bounce
          bounces={false}

          ListFooterComponent={<ListFooterComponent />}
          initialNumToRender={12}
          maxToRenderPerBatch={10}
          removeClippedSubviews
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          scrollEventThrottle={16}
          style={styles.flatList}
        />
      </View>

      {/* Modals */}
      <CaseDetailModal
        visible={caseDetailVisible}
        caseData={selectedCase}
        onClose={() => setCaseDetailVisible(false)}
        onAddressSelect={(address) => {
          setCaseDetailVisible(false);
          setSelectedAddress(address);
          setTimeout(() => setMapModalVisible(true), 300);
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

// ==========================
// CASE CARD COMPONENT
// ==========================
function CaseCardItem({ caseItem, onPressDetail, onPressAddresses, getStatusConfig, cardAnim, onCardPress }) {
  if (!caseItem) return null;

  // FIX #6 — status normalized inside getStatusConfig
  const statusConfig = getStatusConfig(caseItem.status);

  return (
    <TouchableOpacity activeOpacity={1} onPress={() => onCardPress(cardAnim, onPressDetail)}>
      <Animated.View
        style={[
          styles.caseCard,
          {
            transform: [{
              // FIX #3 — scale 0.96 instead of 0.98 for cleaner press feedback
              scale: cardAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0.96],
              }),
            }],
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleGroup}>
            <Text style={styles.cardTitle}>{caseItem.borrowerName || 'N/A'}</Text>
            <Text style={styles.cardSubtitle}>{caseItem.loanNumber || 'N/A'}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusConfig.backgroundColor }]}>
            <Icon name={statusConfig.icon} size={normalize(12)} color={statusConfig.textColor} />
            <Text style={[styles.statusText, { color: statusConfig.textColor }]}>
              {(caseItem.status || 'N/A').toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.detailsGrid}>
          <DetailItem icon="currency-inr" label="Amount"   value={caseItem.loanAmount || '₹0'} />
          <DetailItem icon="phone"        label="Phone"    value={caseItem.phone || 'N/A'}     />
          <DetailItem icon="map-marker"   label="Location" value={caseItem.location || 'N/A'}  />
        </View>

        {/* FIX #9 — minHeight on address box */}
        <View style={styles.addressBox}>
          <Icon name="home" size={normalize(16)} color={colors.textSecondary} />
          <Text style={styles.addressText} numberOfLines={2}>
            {caseItem.address || 'N/A'}
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <ActionButton icon="arrow-right" label="Visit" onPress={onPressAddresses} variant="primary" />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ==========================
// DETAIL ITEM
// ==========================
function DetailItem({ icon, label, value }) {
  return (
    <View style={styles.detailItem}>
      <View style={styles.detailIconBox}>
        <Icon name={icon} size={normalize(16)} color={colors.primary} />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

// ==========================
// ACTION BUTTON
// ==========================
function ActionButton({ icon, label, onPress, variant = 'primary' }) {
  const isPrimary = variant === 'primary';
  return (
    <TouchableOpacity
      style={[styles.actionButton, isPrimary ? styles.actionButtonPrimary : styles.actionButtonSecondary]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Icon name={icon} size={normalize(16)} color={isPrimary ? colors.surface : colors.primary} />
      <Text style={[styles.actionButtonText, isPrimary && styles.actionButtonTextPrimary]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ==========================
// STYLES
// ==========================
const { width } = Dimensions.get('screen');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    // NOTE: overflow:hidden is intentionally removed — it breaks stickyHeaderIndices
  },

  /* =========================
     WELCOME HEADER
     zIndex: 1 — sits below sticky search bar (zIndex 50)
     so it slides visually behind it as the user scrolls
  ========================= */

  headerSection: {
    paddingHorizontal: normalize(20),
    paddingTop: normalize(20),
    paddingBottom: normalize(20),
    zIndex: 1,
  },

  /* =========================
     DRAG HANDLE
     Lives at the bottom of WelcomeHeader row, signals scrollability
  ========================= */

  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: normalize(10),
    backgroundColor: '#009845',
  },

  dragHandle: {
    width: normalize(36),
    height: normalize(4),
    borderRadius: normalize(2),
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },

  /* =========================
     STICKY SEARCH BAR
     data[1] pinned by stickyHeaderIndices={[1]}
     zIndex 50 + elevation 10 → paints above WelcomeHeader
     as it slides behind on both iOS and Android
  ========================= */

  stickySearchOuter: {
    backgroundColor: '#ffffff',
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(10),
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    zIndex: 50,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },

  welcomeLabel: {
    fontSize: normalize(11),
    color: 'rgba(255, 255, 255, 0.75)',
    fontWeight: '700',
    marginBottom: normalize(6),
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
     FLATLIST
  ========================= */

  flatList: {
    flex: 1,
  },

  listContent: {
    paddingTop: normalize(12),
    paddingBottom: normalize(32),
    backgroundColor: '#f1f5f9',
  },

  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: normalize(44),
    borderRadius: normalize(12),
    backgroundColor: '#ffffff',
    paddingHorizontal: normalize(14),
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 1,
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
    marginVertical: normalize(12),
    minHeight: normalize(224),   // ensures snap interval stays aligned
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
    minHeight: normalize(40),   // FIX #9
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
    backgroundColor: '#f1f5f9',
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