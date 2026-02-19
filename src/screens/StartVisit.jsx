import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator, Alert, Dimensions, Image,
    Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { fieldExecutiveService, visitLogService } from '../context/Api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const ENUMS = {
    disp: ['PAID', 'RTP', 'NC_SKIP', 'PTP', 'FOLLOW_UP'],
    reasonForDefault: ['BUSINESS_CLOSED', 'CUSTOMER_ABSCONDING', 'BUSINESS_SLOW_DOWN', 'TEMPORARY_FINANCIAL_PROBLEM', 'CUSTOMER_ABSCONDING_NC_SKIP', 'INTENTIONAL_DEFAULTER'],
    contactability: ['CONTACTED_AT_RESIDENCE', 'CONTACTABLE_AT_BOTH_PLACES', 'NON_CONTACTABLE', 'CONTACTED_AT_OFFICE', 'CONTACTABLE_ON_PHONE_ONLY'],
    residenceStatus: ['AVAILABLE', 'LOCKED', 'SHIFTED_NEW_ADDRESS_NOT_AVAILABLE', 'AVAILABLE_AND_RESIDING', 'RESIDING', 'ADDRESS_NOT_TRACED', 'ONLY_FAMILY_MEMBERS_RESIDING'],
    officeStatus: ['ADDRESS_NOT_TRACED', 'BUSINESS_CLOSED', 'ACTIVE_BUSINESS_SAME_PLACE', 'BUSINESS_RUNNING_SAME_PLACE', 'ACTIVE'],
    classificationCode: ['WORKABLE_1_INHOUSE_FIELD', 'WORKABLE_3_HARD_ACCOUNTS_LEGAL_AGGRESSIVE', 'NON_WORKABLE_NC_SKIP'],
    projection: ['PAID', 'PAYMENT_EXPECTED', 'PARTIAL_PAYMENT', 'NO_PAYMENT'],
    customerProfile: ['COOPERATIVE', 'AGGRESSIVE', 'NEUTRAL'],
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#f8fafc' },
    header: { paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e5e7eb', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '700', color: '#0f172a' },
    backBtn: { paddingHorizontal: 8, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 4 },
    backBtnText: { fontSize: 14, fontWeight: '600', color: '#64748b' },

    scrollContainer: { paddingHorizontal: 16, paddingVertical: 20 },
    loanBanner: { backgroundColor: '#3b82f6', borderRadius: 12, paddingVertical: 18, paddingHorizontal: 16, marginBottom: 24 },
    loanBannerLabel: { fontSize: 11, fontWeight: '600', color: '#e0e7ff', marginBottom: 6 },
    loanNumber: { fontSize: 20, fontWeight: '700', color: '#ffffff' },

    detailRow: { flexDirection: 'row', gap: 16, marginBottom: 16 },
    detailCard: { flex: 1, backgroundColor: '#ffffff', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', padding: 14 },
    detailLabel: { fontSize: 10, fontWeight: '600', color: '#64748b', marginBottom: 8 },
    detailValue: { fontSize: 13, fontWeight: '600', color: '#1e293b' },

    detailBanner: { backgroundColor: '#f1f5f9', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14, marginVertical: 18, borderLeftWidth: 4, borderLeftColor: '#3b82f6' },
    detailBannerText: { fontSize: 13, fontWeight: '700', color: '#0f172a' },

    addressContainer: { paddingHorizontal: 16, paddingVertical: 20 },
    addressBannerLabel: { fontSize: 11, fontWeight: '600', color: '#e0e7ff', marginBottom: 6 },
    addressBanner: { backgroundColor: '#3b82f6', borderRadius: 12, paddingVertical: 16, paddingHorizontal: 16, marginBottom: 20 },
    addressBannerText: { fontSize: 18, fontWeight: '700', color: '#ffffff' },
    addressItem: { backgroundColor: '#ffffff', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', paddingVertical: 14, paddingHorizontal: 14, marginBottom: 14 },
    addressContent: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    addressIcon: { paddingTop: 2 },
    addressText: { flex: 1 },
    addressLabel: { fontSize: 10, fontWeight: '600', color: '#64748b', marginBottom: 6 },
    addressValue: { fontSize: 14, fontWeight: '500', color: '#0f172a' },
    addressButtons: { flexDirection: 'row', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
    addressBtn: { flex: 1, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, alignItems: 'center', flexDirection: 'row', gap: 6, justifyContent: 'center' },
    addressBtnGo: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    addressBtnStart: { backgroundColor: '#10b981', borderColor: '#10b981' },
    addressBtnText: { fontSize: 12, fontWeight: '600', color: '#ffffff' },

    formContainer: { paddingHorizontal: 16, paddingVertical: 20 },
    formSection: { marginBottom: 28 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a', marginBottom: 14, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
    buttonGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    enumBtn: { paddingVertical: 10, paddingHorizontal: 14, backgroundColor: '#eff6ff', borderWidth: 1, borderColor: '#bfdbfe', borderRadius: 8, flex: 1, minWidth: 80, alignItems: 'center' },
    enumBtnActive: { backgroundColor: '#3b82f6', borderColor: '#3b82f6' },
    enumBtnText: { fontSize: 12, fontWeight: '600', color: '#2563eb' },
    enumBtnActiveText: { color: '#ffffff' },

    inputField: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, paddingVertical: 12, paddingHorizontal: 14, fontSize: 13, color: '#334155', marginBottom: 14 },
    inputRow: { flexDirection: 'row', gap: 14, marginBottom: 14 },
    inputHalf: { flex: 1 },
    inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748b', marginBottom: 8 },

    photoBtnContainer: { backgroundColor: '#eff6ff', borderWidth: 2, borderColor: '#bfdbfe', borderRadius: 12, paddingVertical: 40, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
    photoBtnText: { fontSize: 15, fontWeight: '600', color: '#2563eb', marginTop: 12 },
    photoPreview: { width: '100%', height: 200, borderRadius: 12, marginBottom: 10 },
    photoStatus: { position: 'absolute', top: 12, right: 12, backgroundColor: 'rgba(16, 185, 129, 0.2)', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 },
    photoStatusText: { fontSize: 10, fontWeight: '600', color: '#059669' },

    gpsCard: { backgroundColor: '#eff6ff', borderWidth: 1, borderColor: '#bfdbfe', borderRadius: 8, paddingVertical: 14, paddingHorizontal: 14, marginBottom: 14, flexDirection: 'row', gap: 12 },
    gpsCardContent: { flex: 1 },
    gpsCardLabel: { fontSize: 11, fontWeight: '600', color: '#64748b', marginBottom: 6 },
    gpsCardValue: { fontSize: 13, fontWeight: '500', color: '#0f172a' },
    gpsCardIcon: { justifyContent: 'center' },

    footerBtn: { backgroundColor: '#10b981', borderRadius: 8, paddingVertical: 16, alignItems: 'center', marginVertical: 20, flexDirection: 'row', justifyContent: 'center', gap: 10 },
    footerBtnText: { fontSize: 15, fontWeight: '600', color: '#ffffff' },
    footerBtnDisabled: { opacity: 0.6 },

    errorMsg: { backgroundColor: 'rgba(220, 38, 38, 0.1)', borderWidth: 1, borderColor: 'rgba(220, 38, 38, 0.3)', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
    errorText: { fontSize: 12, color: '#dc2626', flex: 1 },
    successMsg: { backgroundColor: 'rgba(16, 185, 129, 0.1)', borderWidth: 1, borderColor: 'rgba(16, 185, 129, 0.3)', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
    successText: { fontSize: 12, color: '#059669', flex: 1 },

    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default function StartVisit({ allocation, onBack }) {
    const { apiClient } = useAuth();
    const [screen, setScreen] = useState('details'); // 'details' | 'addresses' | 'form'
    const [caseDetails, setCaseDetails] = useState(null);
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [customerPhoto, setCustomerPhoto] = useState(null);
    const [gpsLocation, setGpsLocation] = useState(null);
    const [gpsLoading, setGpsLoading] = useState(false);
    const [formData, setFormData] = useState({
        disp: null,
        contactability: null,
        residenceStatus: null,
        officeStatus: null,
        classificationCode: null,
        reasonForDefault: null,
        projection: null,
        customerProfile: null,
        amount: '',
        ptpDate: '',
        fieldUpdateFeedback: '',
    });

    const photoRef = useRef(null);

    // Fetch case details on component mount
    useEffect(() => {
        fetchCaseDetails();
    }, [allocation?.loanNumber]);

    useEffect(() => {
        if (screen === 'addresses') {
            fetchAddresses();
        }
    }, [screen]);

    const fetchCaseDetails = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch full case details from backend
            const response = await apiClient.get(`/fe/cases`);
            const allCases = response.data;
            
            // Find the matching case by loan number
            const matchedCase = allCases.find(c => c.loanNumber === allocation?.loanNumber);
            
            if (matchedCase) {
                setCaseDetails(matchedCase);
            } else {
                setError('Case details not found');
                setCaseDetails(null);
            }
        } catch (err) {
            console.error('Fetch case details error:', err);
            setError('Error loading case details');
            setCaseDetails(null);
        } finally {
            setLoading(false);
        }
    };

    const fetchAddresses = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiClient.get(`/fe/cases/${allocation.loanNumber}/addresses`);
            const addressList = Array.isArray(response.data) ? response.data : [];

            const formattedAddresses = addressList.map((addr, idx) => ({
                id: idx,
                address: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
                visitAddress: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
            }));

            if (formattedAddresses.length > 0) {
                setAddresses(formattedAddresses);
            } else {
                setError('No addresses found for this loan');
            }
        } catch (err) {
            setError('Error fetching addresses. Please try again');
            console.error('Fetch addresses error:', err);
        } finally {
            setLoading(false);
        }
    };

    const openGoogleMaps = (address) => {
        const encodedAddress = encodeURIComponent(address);
        const url = `https://maps.google.com/?q=${encodedAddress}`;
        Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open Google Maps'));
    };

    const handlePickPhoto = async () => {
        try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Camera permission is required to take photos');
                return;
            }

            try {
                const result = await ImagePicker.launchCameraAsync({
                    mediaTypes: ['images'],
                    quality: 0.8,
                    allowsEditing: false,
                    aspect: [4, 3],
                    exif: false,
                });

                if (result.canceled) {
                    return;
                }

                if (!result.assets || result.assets.length === 0) {
                    setError('No photo was captured');
                    return;
                }

                const asset = result.assets[0];

                if (!asset.uri) {
                    setError('Invalid photo data');
                    return;
                }

                const photoObj = {
                    uri: asset.uri,
                    fileName: 'visit-photo.jpg',
                    type: 'image/jpeg',
                    width: asset.width,
                    height: asset.height,
                };

                photoRef.current = photoObj;
                setCustomerPhoto(photoObj);
                setError(null);

                console.log('Photo captured successfully:', photoObj.uri);
            } catch (cameraError) {
                console.error('Camera launch error:', cameraError);
                setError(`Camera error: ${cameraError.message}`);
            }
        } catch (err) {
            console.error('Photo picker error:', err);
            setError(`Failed to access camera: ${err.message}`);
        }
    };

    const captureGPSLocation = async () => {
        setGpsLoading(true);
        setError(null);

        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Location permission is required');
                return;
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const gps = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                accuracy: location.coords.accuracy,
            };

            setGpsLocation(gps);

            Alert.alert(
                'Success',
                `GPS captured\nLat: ${gps.latitude.toFixed(4)}\nLon: ${gps.longitude.toFixed(4)}`
            );
        } catch (err) {
            console.error('GPS error:', err);
            setError('Could not capture GPS location');
            Alert.alert('Error', 'Failed to capture GPS location');
        } finally {
            setGpsLoading(false);
        }
    };

    const submitVisit = async () => {
        if (!customerPhoto) {
            Alert.alert('Error', 'Please capture a photo');
            return;
        }
        if (!formData.disp || !formData.contactability || !formData.residenceStatus || !formData.classificationCode) {
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        setSubmitting(true);
        try {
            const token = await AsyncStorage.getItem('authToken');
            if (!token) throw new Error('Authentication token not found');

            const formDataObj = new FormData();
            formDataObj.append('loanNumber', allocation.loanNumber);
            if (allocation?.id) {
                formDataObj.append('allocationId', allocation.id);
            }
            formDataObj.append('visitDate', new Date().toISOString().split('T')[0]);
            if (selectedAddress?.id !== undefined) {
                formDataObj.append('visitAddressId', selectedAddress.id);
            }
            formDataObj.append('disp', formData.disp);
            formDataObj.append('contactability', formData.contactability);
            formDataObj.append('residenceStatus', formData.residenceStatus);
            formDataObj.append('classificationCode', formData.classificationCode);
            formDataObj.append('officeStatus', formData.officeStatus || '');
            formDataObj.append('reasonForDefault', formData.reasonForDefault || '');
            formDataObj.append('projection', formData.projection || '');
            formDataObj.append('customerProfile', formData.customerProfile || '');
            formDataObj.append('amount', formData.amount || '');
            formDataObj.append('ptpDate', formData.ptpDate || '');
            formDataObj.append('fieldUpdateFeedback', formData.fieldUpdateFeedback || '');

            if (gpsLocation) {
                formDataObj.append('latitude', gpsLocation.latitude.toString());
                formDataObj.append('longitude', gpsLocation.longitude.toString());
                formDataObj.append('gpsAccuracy', gpsLocation.accuracy?.toString() || '');
            }

            if (customerPhoto) {
                formDataObj.append('image', {
                    uri: customerPhoto.uri,
                    name: customerPhoto.fileName || 'visit-photo.jpg',
                    type: 'image/jpeg',
                });
            }

            const API_BASE_URL = 'https://spectacular-light-production-e117.up.railway.app/api';

            const submitResponse = await fetch(`${API_BASE_URL}/visit-logs`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-Visit-Source': 'MOBILE',
                },
                body: formDataObj,
            });

            if (submitResponse.ok) {
                setSuccess('Visit submitted successfully!');
                setTimeout(() => onBack(), 2000);
            } else {
                const errorData = await submitResponse.text();
                throw new Error(errorData || 'Failed to submit visit');
            }
        } catch (err) {
            setError(err.message);
            Alert.alert('Error', err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // LOADING SCREEN
    if (loading && !caseDetails) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text style={{ marginTop: 12, color: '#64748b' }}>Loading case details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // CASE DETAILS SCREEN
    if (screen === 'details') {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={onBack}>
                        <Icon name="chevron-left" size={20} color="#64748b" />
                        <Text style={styles.backBtnText}>Back</Text>
                    </TouchableOpacity>
                </View>
                <ScrollView style={styles.scrollContainer}>
                    <View style={styles.loanBanner}>
                        <Text style={styles.loanBannerLabel}>LOAN NUMBER</Text>
                        <Text style={styles.loanNumber}>{caseDetails?.loanNumber || 'N/A'}</Text>
                    </View>

                    {error && <View style={styles.errorMsg}><Icon name="alert-circle" size={16} color="#dc2626" /><Text style={styles.errorText}>{error}</Text></View>}

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>SEGMENT</Text>
                            <Text style={styles.detailValue}>{caseDetails?.segment || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>LOCATION</Text>
                            <Text style={styles.detailValue}>{caseDetails?.location || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>LOAN NUMBER</Text>
                            <Text style={styles.detailValue}>{caseDetails?.loanNumber || 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>CUSTOMER NAME</Text>
                            <Text style={styles.detailValue}>{caseDetails?.customerName || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>MOBILE</Text>
                            <Text style={styles.detailValue}>{caseDetails?.mobile || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>POS IN CR</Text>
                            <Text style={styles.detailValue}>₹{caseDetails?.posInCr?.toFixed(2) || '0'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>POS AMOUNT</Text>
                            <Text style={styles.detailValue}>₹{caseDetails?.posAmount?.toFixed(2) || '0'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>EMI</Text>
                            <Text style={styles.detailValue}>₹{caseDetails?.emi || '0'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>EMI OVERDUE</Text>
                            <Text style={styles.detailValue}>{caseDetails?.emiOverdue || '0'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>EMI DUE COUNT</Text>
                            <Text style={styles.detailValue}>{caseDetails?.emiDueCount || '0'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>BKT TAG</Text>
                            <Text style={styles.detailValue}>{caseDetails?.bktTag || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>OPENING BUCKET</Text>
                            <Text style={styles.detailValue}>{caseDetails?.openingBucket || 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>SECURITIZATION</Text>
                            <Text style={styles.detailValue}>{caseDetails?.securitization || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>ASHV DA/PTC</Text>
                            <Text style={styles.detailValue}>{caseDetails?.ashvDaPtc || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>WARRANT</Text>
                            <Text style={styles.detailValue}>{caseDetails?.warrant || 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>CO-APPLICANT NAME</Text>
                            <Text style={styles.detailValue}>{caseDetails?.coApplicant1Name || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard}>
                            <Text style={styles.detailLabel}>CO-APPLICANT MOBILE</Text>
                            <Text style={styles.detailValue}>{caseDetails?.coApplicant1Mobile || 'N/A'}</Text>
                        </View>
                        <View style={styles.detailCard} />
                    </View>


                    <TouchableOpacity style={styles.footerBtn} onPress={() => setScreen('addresses')}>
                        <Icon name="map-marker" size={18} color="#ffffff" />
                        <Text style={styles.footerBtnText}>View Addresses</Text>
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        );
    }

    // ADDRESSES SCREEN
    if (screen === 'addresses') {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => setScreen('details')}>
                        <Icon name="chevron-left" size={20} color="#64748b" />
                        <Text style={styles.backBtnText}>Back</Text>
                    </TouchableOpacity>
                </View>
                <ScrollView style={styles.addressContainer}>
                    <View style={styles.addressBanner}>
                        <Text style={styles.addressBannerLabel}>LOAN NUMBER</Text>
                        <Text style={styles.addressBannerText}>{caseDetails?.loanNumber || 'N/A'}</Text>
                    </View>

                    {error && <View style={styles.errorMsg}><Icon name="alert-circle" size={16} color="#dc2626" /><Text style={styles.errorText}>{error}</Text></View>}

                    {loading ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color="#3b82f6" />
                            <Text style={{ marginTop: 12, color: '#64748b' }}>Loading addresses...</Text>
                        </View>
                    ) : addresses.length > 0 ? (
                        addresses.map((addr, idx) => (
                            <View key={idx} style={styles.addressItem}>
                                <View style={styles.addressContent}>
                                    <View style={styles.addressIcon}>
                                        <Icon name="map-marker" size={20} color="#3b82f6" />
                                    </View>
                                    <View style={styles.addressText}>
                                        <Text style={styles.addressLabel}>ADDRESS</Text>
                                        <Text style={styles.addressValue}>{addr.address || addr.visitAddress || 'N/A'}</Text>
                                    </View>
                                </View>
                                <View style={styles.addressButtons}>
                                    <TouchableOpacity
                                        style={[styles.addressBtn, styles.addressBtnGo]}
                                        onPress={() => openGoogleMaps(addr.address || addr.visitAddress)}
                                    >
                                        <Icon name="navigation" size={14} color="#ffffff" />
                                        <Text style={styles.addressBtnText}>Go</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.addressBtn, styles.addressBtnStart]}
                                        onPress={() => {
                                            setSelectedAddress(addr);
                                            setScreen('form');
                                        }}
                                    >
                                        <Icon name="play-circle" size={14} color="#ffffff" />
                                        <Text style={styles.addressBtnText}>Start</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.loadingContainer}>
                            <Icon name="map-marker-off" size={40} color="#cbd5e1" />
                            <Text style={{ marginTop: 12, color: '#94a3b8', fontSize: 14 }}>No addresses found</Text>
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
        );
    }

    // FORM SCREEN
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Field Visit Form</Text>
                <TouchableOpacity style={styles.backBtn} onPress={() => setScreen('addresses')}>
                    <Icon name="chevron-left" size={20} color="#64748b" />
                    <Text style={styles.backBtnText}>Back</Text>
                </TouchableOpacity>
            </View>
            <ScrollView style={styles.formContainer}>
                {error && <View style={styles.errorMsg}><Icon name="alert-circle" size={16} color="#dc2626" /><Text style={styles.errorText}>{error}</Text></View>}
                {success && <View style={styles.successMsg}><Icon name="check-circle" size={16} color="#059669" /><Text style={styles.successText}>{success}</Text></View>}

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Disposition *</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.disp.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.disp === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, disp: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.disp === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Contactability *</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.contactability.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.contactability === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, contactability: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.contactability === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Residence Status *</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.residenceStatus.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.residenceStatus === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, residenceStatus: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.residenceStatus === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Office Status</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.officeStatus.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.officeStatus === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, officeStatus: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.officeStatus === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Classification Code *</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.classificationCode.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.classificationCode === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, classificationCode: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.classificationCode === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Projection</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.projection.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.projection === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, projection: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.projection === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Reason For Default</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.reasonForDefault.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.reasonForDefault === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, reasonForDefault: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.reasonForDefault === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Customer Profile</Text>
                    <View style={styles.buttonGroup}>
                        {ENUMS.customerProfile.map(val => (
                            <TouchableOpacity
                                key={val}
                                style={[styles.enumBtn, formData.customerProfile === val && styles.enumBtnActive]}
                                onPress={() => setFormData({ ...formData, customerProfile: val })}
                            >
                                <Text style={[styles.enumBtnText, formData.customerProfile === val && styles.enumBtnActiveText]}>{val}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <View style={styles.formSection}>
                    <View style={styles.inputRow}>
                        <View style={styles.inputHalf}>
                            <Text style={styles.inputLabel}>PTP Date</Text>
                            <TextInput
                                style={styles.inputField}
                                placeholder="DD/MM/YYYY"
                                value={formData.ptpDate}
                                onChangeText={text => setFormData({ ...formData, ptpDate: text })}
                            />
                        </View>
                        <View style={styles.inputHalf}>
                            <Text style={styles.inputLabel}>Amount</Text>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Amount"
                                keyboardType="numeric"
                                value={formData.amount}
                                onChangeText={text => setFormData({ ...formData, amount: text })}
                            />
                        </View>
                    </View>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.inputLabel}>Field Feedback</Text>
                    <TextInput
                        style={[styles.inputField, { minHeight: 80, textAlignVertical: 'top' }]}
                        placeholder="Observations"
                        multiline
                        value={formData.fieldUpdateFeedback}
                        onChangeText={text => setFormData({ ...formData, fieldUpdateFeedback: text })}
                    />
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>Visit Photo *</Text>
                    <TouchableOpacity style={styles.photoBtnContainer} onPress={handlePickPhoto}>
                        {customerPhoto ? (
                            <>
                                <Image source={{ uri: customerPhoto.uri }} style={styles.photoPreview} />
                                <View style={styles.photoStatus}>
                                    <Icon name="check-circle" size={12} color="#059669" />
                                    <Text style={styles.photoStatusText}>Done</Text>
                                </View>
                            </>
                        ) : (
                            <>
                                <Icon name="camera" size={32} color="#2563eb" />
                                <Text style={styles.photoBtnText}>Take Photo</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.formSection}>
                    <Text style={styles.sectionTitle}>GPS Location</Text>
                    {gpsLocation ? (
                        <View style={styles.gpsCard}>
                            <View style={styles.gpsCardIcon}>
                                <Icon name="map-marker" size={20} color="#10b981" />
                            </View>
                            <View style={styles.gpsCardContent}>
                                <Text style={styles.gpsCardLabel}>GPS CAPTURED</Text>
                                <Text style={styles.gpsCardValue}>Lat: {gpsLocation.latitude.toFixed(4)}</Text>
                                <Text style={styles.gpsCardValue}>Lon: {gpsLocation.longitude.toFixed(4)}</Text>
                                <Text style={styles.gpsCardValue}>Accuracy: {gpsLocation.accuracy?.toFixed(1) || 'N/A'}m</Text>
                            </View>
                            <TouchableOpacity onPress={() => captureGPSLocation()} disabled={gpsLoading}>
                                <Icon name="refresh" size={20} color="#3b82f6" />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.footerBtn, gpsLoading && styles.footerBtnDisabled]}
                            onPress={captureGPSLocation}
                            disabled={gpsLoading}
                        >
                            {gpsLoading ? (
                                <>
                                    <ActivityIndicator color="#ffffff" size="small" />
                                    <Text style={styles.footerBtnText}>Capturing GPS...</Text>
                                </>
                            ) : (
                                <>
                                    <Icon name="map-marker" size={18} color="#ffffff" />
                                    <Text style={styles.footerBtnText}>Capture GPS Location</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    )}
                </View>

                <TouchableOpacity
                    style={[styles.footerBtn, submitting && styles.footerBtnDisabled]}
                    onPress={submitVisit}
                    disabled={submitting || !customerPhoto}
                >
                    {submitting ? (
                        <>
                            <ActivityIndicator color="#ffffff" size="small" />
                            <Text style={styles.footerBtnText}>Submitting...</Text>
                        </>
                    ) : (
                        <>
                            <Icon name="check-circle" size={18} color="#ffffff" />
                            <Text style={styles.footerBtnText}>Submit Visit</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}