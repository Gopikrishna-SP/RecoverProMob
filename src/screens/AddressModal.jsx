import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { fieldExecutiveService } from '../context/Api';

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f8fafc' },
  header: { paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
  backBtn: { paddingHorizontal: 8, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
  backBtnText: { fontSize: 14, fontWeight: '600', color: '#64748b' },
  
  container: { paddingHorizontal: 16, paddingVertical: 16 },
  loanBanner: { backgroundColor: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: 12, paddingVertical: 20, paddingHorizontal: 16, marginBottom: 24 },
  loanBannerLabel: { fontSize: 11, fontWeight: '600', color: '#e0e7ff', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  loanNumber: { fontSize: 28, fontWeight: '700', color: '#ffffff' },
  
  addressesList: { gap: 12 },
  addressCard: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16 },
  addressInfo: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  addressIcon: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#eff6ff', justifyContent: 'center', alignItems: 'center' },
  addressContent: { flex: 1 },
  addressLabel: { fontSize: 10, fontWeight: '600', color: '#64748b', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  addressText: { fontSize: 14, fontWeight: '500', color: '#334155', lineHeight: 20 },
  
  addressActions: { flexDirection: 'row', gap: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  actionBtn: { flex: 1, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 },
  actionPrimary: { backgroundColor: '#3b82f6' },
  actionText: { fontSize: 12, fontWeight: '600', color: '#ffffff' },
  
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontSize: 14, color: '#64748b' },
  
  errorMessage: { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 12, marginBottom: 16 },
  errorText: { fontSize: 13, color: '#dc2626' },
  
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { color: '#cbd5e1', marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#94a3b8', fontWeight: '500' },
});

export default function AddressesModal({ loanNumber, onBack, onStartVisit, isVendor = false }) {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAddresses();
  }, [loanNumber]);

  const fetchAddresses = async () => {
    setLoading(true);
    setError(null);
    setAddresses([]);

    try {
      // ✅ Use fieldExecutiveService instead of direct fetch
      const response = await fieldExecutiveService.getVisitAddresses(loanNumber);

      const data = response.data;
      const addressList = Array.isArray(data) ? data : [];
      
      // Convert to address objects
      const formattedAddresses = addressList.map((addr, idx) => ({
        id: idx,
        address: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
        visitAddress: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
      }));
      
      setAddresses(formattedAddresses);
      if (formattedAddresses.length === 0) {
        setError('No addresses found for this loan');
      }
    } catch (err) {
      setError('Error fetching addresses. Please try again');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartVisit = (address) => {
    if (onStartVisit) {
      onStartVisit(loanNumber, address);
    }
  };

  const handleNavigate = (address) => {
    const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(address)}`;
    Linking.openURL(mapsUrl).catch(() => {
      Alert.alert('Error', 'Could not open Google Maps');
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Visit Addresses</Text>
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Icon name="chevron-left" size={20} color="#64748b" />
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Loading addresses...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Visit Addresses</Text>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Icon name="chevron-left" size={20} color="#64748b" />
          <Text style={styles.backBtnText}>Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.loanBanner}>
          <Text style={styles.loanBannerLabel}>Loan Number</Text>
          <Text style={styles.loanNumber}>{loanNumber}</Text>
        </View>

        {error && (
          <View style={styles.errorMessage}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {addresses.length > 0 ? (
          <View style={styles.addressesList}>
            {addresses.map((address, idx) => (
              <View key={idx} style={styles.addressCard}>
                <View style={styles.addressInfo}>
                  <View style={styles.addressIcon}>
                    <Icon name="map-marker" size={20} color="#2563eb" />
                  </View>
                  <View style={styles.addressContent}>
                    <Text style={styles.addressLabel}>Address</Text>
                    <Text style={styles.addressText}>{address.address || address.visitAddress}</Text>
                  </View>
                </View>
                <View style={styles.addressActions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionPrimary]}
                    onPress={() => handleStartVisit(address.address || address.visitAddress)}
                  >
                    <Icon name="camera" size={14} color="#ffffff" />
                    <Text style={styles.actionText}>Start</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.actionPrimary]}
                    onPress={() => handleNavigate(address.address || address.visitAddress)}
                  >
                    <Icon name="navigation" size={14} color="#ffffff" />
                    <Text style={styles.actionText}>Go</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Icon name="map-marker-off" size={40} color="#cbd5e1" style={styles.emptyIcon} />
            <Text style={styles.emptyText}>No addresses available for this loan</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}