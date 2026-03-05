import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';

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
  level3: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: normalize(6) },
    shadowOpacity: 0.08,
    shadowRadius: normalize(12),
    elevation: 6,
  },
};

export default function InAppMapModal({ visible, address, caseData, onClose, onSubmit }) {
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const [mapCoordinates, setMapCoordinates] = useState(null);
  const [mapRegion, setMapRegion] = useState(null);
  const [gpsData, setGpsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fullscreenMap, setFullscreenMap] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  useEffect(() => {
    if (visible && address) {
      geocodeAddress();
      getCurrentLocation();
    }
  }, [visible, address]);

  useEffect(() => {
    // Fetch route when both current location and destination are available
    if (gpsData && mapCoordinates) {
      fetchRoute();
    }
  }, [gpsData, mapCoordinates]);

  const fetchRoute = async () => {
  try {
    if (!gpsData || !mapCoordinates) return;

    const origin = `${gpsData.longitude},${gpsData.latitude}`;
    const destination = `${mapCoordinates.longitude},${mapCoordinates.latitude}`;

    const url = `https://router.project-osrm.org/route/v1/driving/${origin};${destination}?overview=full&geometries=geojson`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.code === 'Ok' && data.routes?.length > 0) {
      const coordinates = data.routes[0].geometry.coordinates.map(coord => ({
        latitude: coord[1],
        longitude: coord[0],
      }));
      setRouteCoordinates(coordinates);
    } else {
      console.warn('No route found');
    }
  } catch (err) {
    console.error('Route fetch error:', err);
  }
};

  // Decode polyline from Google Directions API
  const decodePolyline = (encoded) => {
    let points = [];
    let index = 0,
      lat = 0,
      lng = 0;

    while (index < encoded.length) {
      let result = 0,
        shift = 0;
      let byte;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      let dlat = result & 1 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      result = 0;
      shift = 0;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      let dlng = result & 1 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return points;
  };

  const geocodeAddress = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🗺️ Geocoding address:', address);
      const geocoded = await Location.geocodeAsync(address);

      if (geocoded && geocoded.length > 0) {
        const { latitude, longitude } = geocoded[0];
        const coords = { latitude, longitude };

        setMapCoordinates(coords);
        setMapRegion({
          latitude,
          longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });

        console.log('✅ Geocoded:', address);

        setTimeout(() => {
          mapRef.current?.animateToRegion(
            {
              latitude,
              longitude,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            },
            1000
          );
        }, 100);
      } else {
        setError('Could not locate address on map');
      }
    } catch (err) {
      console.error('❌ Geocoding error:', err);
      setError('Failed to load map');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        setGpsData({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          altitude: location.coords.altitude,
          timestamp: new Date().toISOString(),
        });

        console.log('📍 GPS location captured');
      }
    } catch (err) {
      console.error('GPS error:', err);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = () => {
    if (!mapCoordinates) {
      Alert.alert('Error', 'Map not ready');
      return;
    }

    console.log('📤 Reached destination, submitting...');
    const submitData = {
      address,
      coordinates: mapCoordinates,
      gps: gpsData || {
        latitude: mapCoordinates.latitude,
        longitude: mapCoordinates.longitude,
        accuracy: null,
        altitude: null,
        timestamp: new Date().toISOString(),
      },
    };
    onSubmit?.(submitData);
    onClose?.();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle="fullScreen"
      statusBarTranslucent
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safeContainer} edges={fullscreenMap ? ['left', 'right'] : ['left', 'right', 'bottom']}>
        <View style={{ flex: 1 }}>
          {/* Map - Takes full space */}
          {mapCoordinates ? (
            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={mapRegion}
              showsUserLocation={true}
              showsMyLocationButton={false}
            >
              {gpsData && (
                <Marker
                  coordinate={{
                    latitude: gpsData.latitude,
                    longitude: gpsData.longitude,
                  }}
                  title="Current Location"
                  pinColor="#00A550"
                />
              )}
              {mapCoordinates && (
                <Marker
                  coordinate={{
                    latitude: mapCoordinates.latitude,
                    longitude: mapCoordinates.longitude,
                  }}
                  title="Destination"
                  description={address}
                />
              )}
              {routeCoordinates.length > 0 && (
                <Polyline
                  coordinates={routeCoordinates}
                  strokeColor="#2563eb"
                  strokeWidth={4}
                  geodesic={true}
                />
              )}
            </MapView>
          ) : (
            <View style={styles.mapPlaceholder}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.mapPlaceholderText}>Loading map...</Text>
            </View>
          )}

          {/* Header Overlay - Fixed positioning */}
          <View style={[styles.headerOverlay, { paddingTop: spacing.md }]}>

            <View style={{ flex: 1 }} />
            <TouchableOpacity
              style={styles.fullscreenButton}
              onPress={() => setFullscreenMap(!fullscreenMap)}
              activeOpacity={0.7}
            >
              <Icon 
                name={fullscreenMap ? 'fullscreen-exit' : 'fullscreen'} 
                size={normalize(20)} 
                color={colors.primary} 
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={getCurrentLocation}
              activeOpacity={0.7}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Icon name="crosshairs-gps" size={normalize(20)} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>

          {/* Address Card - Hide in fullscreen */}
          {!fullscreenMap && (
            <View style={[styles.addressCardContainer, { paddingBottom: spacing.lg }]}>
              <View style={[styles.addressCard, shadows.level3]}>
                <View style={styles.addressCardHeader}>
                  <View style={styles.addressCardTitleGroup}>
                    <Icon name="map-marker" size={normalize(18)} color={colors.primary} />
                    <Text style={styles.addressCardTitle} numberOfLines={1}>
                      {address?.substring(0, 40)}
                    </Text>
                  </View>
                  {gpsData && (
                    <View style={styles.gpsStatusBadge}>
                      <Icon name="satellite-variant" size={normalize(12)} color={colors.success} />
                      <Text style={styles.gpsStatusText}>GPS</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.addressCardText} numberOfLines={3}>
                  {address}
                </Text>
              </View>
            </View>
          )}

          {/* Footer - Hide in fullscreen */}
          {!fullscreenMap && (
            <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
              <TouchableOpacity
                style={[styles.button, styles.buttonSecondary]}
                onPress={onClose}
                activeOpacity={0.75}
              >
                <Text style={[styles.buttonText, { color: colors.primary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonPrimary]}
                onPress={handleSubmit}
                activeOpacity={0.75}
                disabled={loading || !mapCoordinates}
              >
                {loading ? (
                  <ActivityIndicator size="small" color={colors.surface} />
                ) : (
                  <>
                    <Text style={[styles.buttonText, { color: colors.surface }]}>
                      Reached Destination
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Fullscreen Footer - Show only in fullscreen */}
          {fullscreenMap && (
            <View style={[styles.footerFullscreen, { paddingBottom: insets.bottom + spacing.md }]}>
              
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // --------------------------
  // SAFE AREA
  // --------------------------
  safeContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // --------------------------
  // MAP
  // --------------------------
  map: {
    flex: 1,
  },

  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },

  mapPlaceholderText: {
    fontSize: normalize(14),
    fontWeight: '500',
    color: colors.textTertiary,
  },

  // --------------------------
  // HEADER OVERLAY
  // --------------------------
  headerOverlay: {
    position: 'absolute',
    top: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    zIndex: 10,
    gap: spacing.sm,
  },

  headerButton: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(10),
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  fullscreenButton: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(10),
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.level3,
  },

  locationButton: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(10),
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.level3,
  },

  // --------------------------
  // ADDRESS CARD
  // --------------------------
  addressCardContainer: {
    position: 'absolute',
    bottom: normalize(120), // Increased to avoid overlap with footer
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    zIndex: 11,
  },

  addressCard: {
    backgroundColor: colors.surface,
    borderRadius: normalize(14),
    padding: spacing.lg,
    ...shadows.level2,
  },

  addressCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },

  addressCardTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  addressCardTitle: {
    fontSize: normalize(14),
    fontWeight: '700',
    color: colors.textPrimary,
  },

  gpsStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.successLight,
    borderRadius: normalize(6),
  },

  gpsStatusText: {
    fontSize: normalize(10),
    fontWeight: '600',
    color: colors.success,
  },

  addressCardText: {
    fontSize: normalize(13),
    fontWeight: '500',
    color: colors.textSecondary,
    lineHeight: normalize(18),
  },

  // --------------------------
  // FOOTER
  // --------------------------
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },

  footerFullscreen: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    backgroundColor: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(10px)',
  },

  button: {
    flex: 1,
    height: normalize(44),
    minHeight: 48,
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
});