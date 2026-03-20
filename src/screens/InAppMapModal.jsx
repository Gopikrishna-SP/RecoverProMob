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
  Linking,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';
import Constants from 'expo-constants';

const ORS_API_KEY = Constants.expoConfig?.extra?.orsApiKey ?? '';

const { width } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const colors = {
  primary: '#2563eb',
  success: '#16a34a',
  successLight: '#ecfdf5',
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textTertiary: '#94a3b8',
  background: '#f1f5f9',
  surface: '#ffffff',
  border: '#e5e7eb',
  borderLight: '#f1f5f9',
};

const spacing = {
  xs: normalize(8),
  sm: normalize(12),
  md: normalize(16),
  lg: normalize(24),
};

const shadows = {
  level3: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: normalize(6) },
    shadowOpacity: 0.08,
    shadowRadius: normalize(12),
    elevation: 6,
  },
};

const openAppSettings = () => {
  if (Platform.OS === 'ios') {
    Linking.openURL('app-settings:');
  } else {
    Linking.openSettings();
  }
};

const buildMapHTML = () => `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true, attributionControl: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);

    var destinationMarker = null;
    var userMarker = null;
    var routeLayer = null;

    var destIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
    });

    var userIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34],
    });

    function handleMessage(event) {
      try {
        var data = JSON.parse(event.data);

        if (data.type === 'SET_DESTINATION') {
          if (destinationMarker) map.removeLayer(destinationMarker);
          destinationMarker = L.marker([data.lat, data.lng], { icon: destIcon })
            .addTo(map).bindPopup('Destination').openPopup();
          map.setView([data.lat, data.lng], 15);
        }

        if (data.type === 'SET_USER') {
          if (userMarker) map.removeLayer(userMarker);
          userMarker = L.marker([data.lat, data.lng], { icon: userIcon })
            .addTo(map).bindPopup('You are here');
        }

        if (data.type === 'SET_ROUTE') {
          if (routeLayer) map.removeLayer(routeLayer);
          var coords = data.coordinates.map(function(c) { return [c.latitude, c.longitude]; });
          routeLayer = L.polyline(coords, { color: '#2563eb', weight: 4 }).addTo(map);
          map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
        }

        if (data.type === 'FIT_BOTH') {
          if (destinationMarker && userMarker) {
            var group = L.featureGroup([destinationMarker, userMarker]);
            map.fitBounds(group.getBounds(), { padding: [60, 60] });
          }
        }
      } catch(e) {}
    }

    document.addEventListener('message', handleMessage);
    window.addEventListener('message', handleMessage);
  </script>
</body>
</html>
`;

export default function InAppMapModal({ visible, address, caseData, onClose, onSubmit }) {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef(null);

  const [mapCoordinates, setMapCoordinates] = useState(null);
  const [gpsData, setGpsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [fullscreenMap, setFullscreenMap] = useState(false);

  const pendingMessages = useRef([]);

  const sendToMap = (data) => {
    const msg = JSON.stringify(data);
    if (mapReady && webViewRef.current) {
      webViewRef.current.postMessage(msg);
    } else {
      pendingMessages.current.push(msg);
    }
  };

  const onMapReady = () => {
    setMapReady(true);
    pendingMessages.current.forEach((msg) => webViewRef.current?.postMessage(msg));
    pendingMessages.current = [];
  };

  useEffect(() => {
    if (visible && address) {
      geocodeAddress();
      getCurrentLocation();
    }
    if (!visible) {
      setGpsData(null);
      setMapCoordinates(null);
      setMapReady(false);
      pendingMessages.current = [];
    }
  }, [visible, address]);

  useEffect(() => {
    if (mapCoordinates) {
      sendToMap({ type: 'SET_DESTINATION', lat: mapCoordinates.latitude, lng: mapCoordinates.longitude });
    }
  }, [mapCoordinates, mapReady]);

  useEffect(() => {
    if (gpsData) {
      sendToMap({ type: 'SET_USER', lat: gpsData.latitude, lng: gpsData.longitude });
      if (mapCoordinates) {
        sendToMap({ type: 'FIT_BOTH' });
        fetchRoute(gpsData, mapCoordinates);
      }
    }
  }, [gpsData, mapReady]);

  const fetchRoute = async (gps, dest) => {
    try {
      if (!gps || !dest || !ORS_API_KEY) return;
      const url =
        `https://api.openrouteservice.org/v2/directions/driving-car` +
        `?api_key=${ORS_API_KEY}` +
        `&start=${gps.longitude},${gps.latitude}` +
        `&end=${dest.longitude},${dest.latitude}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.features?.length > 0) {
        const coordinates = data.features[0].geometry.coordinates.map(
          ([lng, lat]) => ({ latitude: lat, longitude: lng })
        );
        sendToMap({ type: 'SET_ROUTE', coordinates });
      }
    } catch (err) {
      console.error('Route error:', err);
    }
  };

  const geocodeAddress = async () => {
    try {
      setLoading(true);
      const geocoded = await Location.geocodeAsync(address);
      if (geocoded?.length > 0) {
        const { latitude, longitude } = geocoded[0];
        setMapCoordinates({ latitude, longitude });
      } else {
        Alert.alert('Error', 'Could not find address on map.');
      }
    } catch (err) {
      Alert.alert('Error', 'Could not find address on map.');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const { status: existingStatus, canAskAgain } = await Location.getForegroundPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        if (!canAskAgain) {
          Alert.alert('Location Required', 'Enable location in Settings.',
            [{ text: 'Cancel', style: 'cancel' }, { text: 'Open Settings', onPress: openAppSettings }]);
          return;
        }
        const { status } = await Location.requestForegroundPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        Alert.alert('Location Unavailable', 'Map will still show the destination.');
        return;
      }

      try {
        const lastKnown = await Location.getLastKnownPositionAsync({ maxAge: 3 * 60 * 1000, requiredAccuracy: 100 });
        if (lastKnown) {
          setGpsData({ latitude: lastKnown.coords.latitude, longitude: lastKnown.coords.longitude });
          refreshLocationInBackground();
          return;
        }
      } catch (_) {}

      let location = null;
      try {
        location = await Promise.race([
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
          new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 10000)),
        ]);
      } catch {
        try {
          location = await Promise.race([
            Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 8000)),
          ]);
        } catch {
          Alert.alert('Location Unavailable', 'Check GPS settings on your device.');
          return;
        }
      }

      if (location) {
        setGpsData({ latitude: location.coords.latitude, longitude: location.coords.longitude });
      }
    } catch (err) {
      console.error('GPS error:', err);
    } finally {
      setLocationLoading(false);
    }
  };

  const refreshLocationInBackground = async () => {
    try {
      const fresh = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('BG_TIMEOUT')), 15000)),
      ]);
      if (fresh) setGpsData({ latitude: fresh.coords.latitude, longitude: fresh.coords.longitude });
    } catch (_) {}
  };

  const handleSubmit = () => {
    if (!mapCoordinates) { Alert.alert('Error', 'Map not ready'); return; }
    onSubmit?.({
      address,
      coordinates: mapCoordinates,
      gps: gpsData || { ...mapCoordinates, accuracy: null, altitude: null, timestamp: new Date().toISOString() },
    });
    onClose?.();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent={false} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen" statusBarTranslucent>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <SafeAreaView style={styles.safeContainer} edges={fullscreenMap ? ['left', 'right'] : ['left', 'right', 'bottom']}>
        <View style={{ flex: 1 }}>

          {/* Leaflet Map — no Google key needed */}
          <WebView
            ref={webViewRef}
            style={styles.map}
            source={{ html: buildMapHTML() }}
            onLoadEnd={onMapReady}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            originWhitelist={['*']}
            mixedContentMode="always"
            scrollEnabled={false}
          />

          {/* Loading overlay */}
          {loading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Loading map...</Text>
            </View>
          )}

          {/* Header buttons */}
          <View style={[styles.headerOverlay, { top: insets.top + spacing.sm }]}>
            <View style={{ flex: 1 }} />
            <TouchableOpacity style={styles.iconButton} onPress={() => setFullscreenMap(!fullscreenMap)} activeOpacity={0.7}>
              <Icon name={fullscreenMap ? 'fullscreen-exit' : 'fullscreen'} size={normalize(20)} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={getCurrentLocation} activeOpacity={0.7} disabled={locationLoading}>
              {locationLoading
                ? <ActivityIndicator size="small" color={colors.primary} />
                : <Icon name="crosshairs-gps" size={normalize(20)} color={colors.primary} />}
            </TouchableOpacity>
          </View>

          {/* Address Card */}
          {!fullscreenMap && (
            <View style={styles.addressCardContainer}>
              <View style={[styles.addressCard, shadows.level3]}>
                <View style={styles.addressCardHeader}>
                  <Icon name="map-marker" size={normalize(18)} color={colors.primary} />
                  <Text style={styles.addressCardTitle} numberOfLines={1}>{address?.substring(0, 40)}</Text>
                  {gpsData && (
                    <View style={styles.gpsBadge}>
                      <Icon name="satellite-variant" size={normalize(12)} color={colors.success} />
                      <Text style={styles.gpsText}>GPS</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.addressCardText} numberOfLines={2}>{address}</Text>
              </View>
            </View>
          )}

          {/* Footer */}
          {!fullscreenMap && (
            <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
              <TouchableOpacity style={[styles.button, styles.buttonSecondary]} onPress={onClose} activeOpacity={0.75}>
                <Text style={[styles.buttonText, { color: colors.primary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.buttonPrimary, (!mapCoordinates || loading) && styles.buttonDisabled]}
                onPress={handleSubmit} activeOpacity={0.75} disabled={loading || !mapCoordinates}
              >
                {loading
                  ? <ActivityIndicator size="small" color={colors.surface} />
                  : <Text style={[styles.buttonText, { color: colors.surface }]}>Reached Destination</Text>}
              </TouchableOpacity>
            </View>
          )}

        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: colors.background },
  map: { flex: 1 },
  loadingOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.background, gap: spacing.md,
  },
  loadingText: { fontSize: normalize(14), fontWeight: '500', color: colors.textTertiary },
  headerOverlay: {
    position: 'absolute', left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center',
    paddingHorizontal: spacing.lg, zIndex: 10, gap: spacing.sm,
  },
  iconButton: {
    width: normalize(44), height: normalize(44), borderRadius: normalize(10),
    backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center',
    ...shadows.level3,
  },
  addressCardContainer: {
    position: 'absolute', bottom: normalize(100), left: 0, right: 0,
    paddingHorizontal: spacing.lg, zIndex: 11,
  },
  addressCard: { backgroundColor: colors.surface, borderRadius: normalize(14), padding: spacing.md },
  addressCardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  addressCardTitle: { flex: 1, fontSize: normalize(14), fontWeight: '700', color: colors.textPrimary },
  gpsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 4, paddingHorizontal: spacing.xs,
    backgroundColor: colors.successLight, borderRadius: normalize(6),
  },
  gpsText: { fontSize: normalize(10), fontWeight: '600', color: colors.success },
  addressCardText: { fontSize: normalize(13), color: colors.textSecondary, lineHeight: normalize(18) },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', gap: spacing.md,
    paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg,
    backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.borderLight,
  },
  button: { flex: 1, height: normalize(48), borderRadius: normalize(12), justifyContent: 'center', alignItems: 'center' },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonSecondary: { backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.border },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { fontSize: normalize(14), fontWeight: '600', letterSpacing: 0.3 },
});