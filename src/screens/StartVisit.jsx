import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
    const [cameraOpen, setCameraOpen] = useState(false);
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
    const isMountedRef = useRef(true);

    // ============================================================
    // LIFECYCLE LOGGING
    // ============================================================
    useEffect(() => {
        const timestamp = new Date().toISOString();
        console.log(`\n🟢 [COMPONENT_LIFECYCLE] Component MOUNTED - ${timestamp}`);
        console.log(`📋 [COMPONENT_LIFECYCLE] Allocation:`, allocation?.loanNumber);
        
        return () => {
            const unmountTime = new Date().toISOString();
            console.log(`\n🔴 [COMPONENT_LIFECYCLE] Component UNMOUNTED - ${unmountTime}`);
            isMountedRef.current = false;
        };
    }, []);

    // ============================================================
    // SCREEN CHANGE LOGGING
    // ============================================================
    useEffect(() => {
        console.log(`\n📱 [SCREEN_CHANGE] Screen changed to: "${screen}" at ${new Date().toISOString()}`);
        if (cameraOpen) {
            console.warn(`⚠️ [SCREEN_CHANGE] WARNING: Camera was open when screen changed to "${screen}"`);
        }
    }, [screen]);

    // ============================================================
    // PHOTO STATE LOGGING
    // ============================================================
    useEffect(() => {
        if (customerPhoto) {
            console.log(`✅ [PHOTO_STATE] Photo captured:`, {
                uri: customerPhoto.uri,
                fileName: customerPhoto.fileName,
                size: `${customerPhoto.width}x${customerPhoto.height}`,
                timestamp: new Date().toISOString(),
            });
        } else {
            console.log(`🗑️ [PHOTO_STATE] Photo cleared at ${new Date().toISOString()}`);
        }
    }, [customerPhoto]);

    // ============================================================
    // FORM DATA LOGGING
    // ============================================================
    useEffect(() => {
        console.log(`📝 [FORM_DATA] Form data updated:`, {
            disp: formData.disp,
            contactability: formData.contactability,
            timestamp: new Date().toISOString(),
        });
    }, [formData]);

    // ============================================================
    // FETCH CASE DETAILS ON MOUNT
    // ============================================================
    useEffect(() => {
        console.log(`\n🔄 [FETCH] Fetching case details for loan: ${allocation?.loanNumber}`);
        fetchCaseDetails();
    }, [allocation?.loanNumber]);

    useEffect(() => {
        if (screen === 'addresses') {
            console.log(`\n🔄 [FETCH] Screen changed to addresses, fetching address list`);
            fetchAddresses();
        }
    }, [screen]);

    // ============================================================
    // FETCH FUNCTIONS
    // ============================================================
    const fetchCaseDetails = async () => {
        const startTime = new Date().toISOString();
        console.log(`\n⏱️ [API_CALL] fetchCaseDetails started at ${startTime}`);
        
        setLoading(true);
        setError(null);
        try {
            console.log(`📡 [API_CALL] Requesting: GET /fe/cases`);
            const response = await apiClient.get(`/fe/cases`);
            const allCases = response.data;
            console.log(`✅ [API_CALL] Received ${allCases?.length} cases from API`);
            
            const matchedCase = allCases.find(c => c.loanNumber === allocation?.loanNumber);
            
            if (matchedCase) {
                console.log(`✅ [FETCH] Case details found for loan: ${allocation?.loanNumber}`);
                setCaseDetails(matchedCase);
            } else {
                console.warn(`⚠️ [FETCH] Case not found for loan: ${allocation?.loanNumber}`);
                setError('Case details not found');
                setCaseDetails(null);
            }
        } catch (err) {
            console.error(`❌ [FETCH] Error fetching case details:`, err.message);
            setError('Error loading case details');
            setCaseDetails(null);
        } finally {
            setLoading(false);
            const endTime = new Date().toISOString();
            console.log(`⏱️ [API_CALL] fetchCaseDetails ended at ${endTime}\n`);
        }
    };

    const fetchAddresses = async () => {
        const startTime = new Date().toISOString();
        console.log(`\n⏱️ [API_CALL] fetchAddresses started at ${startTime}`);
        
        setLoading(true);
        setError(null);
        try {
            console.log(`📡 [API_CALL] Requesting: GET /fe/cases/${allocation.loanNumber}/addresses`);
            const response = await apiClient.get(`/fe/cases/${allocation.loanNumber}/addresses`);
            const addressList = Array.isArray(response.data) ? response.data : [];
            console.log(`✅ [API_CALL] Received ${addressList.length} addresses`);

            const formattedAddresses = addressList.map((addr, idx) => ({
                id: idx,
                address: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
                visitAddress: typeof addr === 'string' ? addr : addr.address || addr.visitAddress || '',
            }));

            if (formattedAddresses.length > 0) {
                console.log(`✅ [FETCH] Formatted ${formattedAddresses.length} addresses`);
                setAddresses(formattedAddresses);
            } else {
                console.warn(`⚠️ [FETCH] No addresses found`);
                setError('No addresses found for this loan');
            }
        } catch (err) {
            console.error(`❌ [FETCH] Error fetching addresses:`, err.message);
            setError('Error fetching addresses. Please try again');
        } finally {
            setLoading(false);
            const endTime = new Date().toISOString();
            console.log(`⏱️ [API_CALL] fetchAddresses ended at ${endTime}\n`);
        }
    };

    // ============================================================
    // CAMERA HANDLER - FULL DEBUG VERSION
    // ============================================================
    const handlePickPhoto = useCallback(async () => {
        const callTimestamp = new Date().toISOString();
        console.log(`\n${'='.repeat(60)}`);
        console.log(`🎥 [CAMERA] handlePickPhoto CALLED at ${callTimestamp}`);
        console.log(`📊 [CAMERA] Component mounted: ${isMountedRef.current}`);
        console.log(`📊 [CAMERA] Current screen: ${screen}`);
        console.log(`${'='.repeat(60)}\n`);

        if (!isMountedRef.current) {
            console.warn(`⚠️ [CAMERA] Component not mounted, aborting camera operation`);
            return;
        }

        setCameraOpen(true);
        console.log(`📌 [CAMERA] Set cameraOpen to TRUE`);

        try {
            console.log(`🔐 [CAMERA] Requesting camera permissions...`);
            const permissionStartTime = new Date().toISOString();
            
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            
            const permissionEndTime = new Date().toISOString();
            console.log(`🔐 [CAMERA] Permission status: "${status}" (took ${new Date(permissionEndTime) - new Date(permissionStartTime)}ms)`);

            if (status !== 'granted') {
                console.warn(`❌ [CAMERA] Camera permission DENIED by user`);
                setCameraOpen(false);
                Alert.alert('Permission Denied', 'Camera permission is required to take photos');
                return;
            }

            console.log(`✅ [CAMERA] Permission GRANTED`);
            console.log(`📸 [CAMERA] Launching camera...\n`);
            
            const cameraStartTime = new Date().toISOString();
            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                quality: 0.8,
                allowsEditing: false,
                // aspect: [4, 3],  // ❌ REMOVED - was causing issues
                exif: false,
            });

            const cameraEndTime = new Date().toISOString();
            const cameraDuration = new Date(cameraEndTime) - new Date(cameraStartTime);
            console.log(`⏱️ [CAMERA] Camera session duration: ${cameraDuration}ms`);
            console.log(`📊 [CAMERA] Result received:`);
            console.log(`   - Canceled: ${result.canceled}`);
            console.log(`   - Assets count: ${result.assets?.length || 0}`);

            if (result.canceled) {
                console.log(`ℹ️ [CAMERA] User CANCELLED camera`);
                setCameraOpen(false);
                return;
            }

            if (!result.assets || result.assets.length === 0) {
                console.warn(`❌ [CAMERA] No assets in result`);
                setCameraOpen(false);
                setError('No photo was captured');
                return;
            }

            const asset = result.assets[0];
            console.log(`📸 [CAMERA] Asset details:`, {
                uri: asset.uri?.substring(0, 50) + '...',
                width: asset.width,
                height: asset.height,
                type: asset.type,
            });

            if (!asset.uri) {
                console.warn(`❌ [CAMERA] Asset URI is missing`);
                setCameraOpen(false);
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

            console.log(`💾 [CAMERA] Creating photoRef and updating state...`);
            photoRef.current = photoObj;
            
            if (isMountedRef.current) {
                setCustomerPhoto(photoObj);
                setError(null);
                console.log(`✅ [CAMERA] State updated successfully`);
            } else {
                console.warn(`⚠️ [CAMERA] Component unmounted before state update`);
            }

            setCameraOpen(false);
            console.log(`\n${'='.repeat(60)}`);
            console.log(`✅ [CAMERA] PHOTO CAPTURE COMPLETED SUCCESSFULLY`);
            console.log(`🎥 File: ${photoObj.fileName}`);
            console.log(`📐 Dimensions: ${photoObj.width}x${photoObj.height}`);
            console.log(`${'='.repeat(60)}\n`);

        } catch (cameraError) {
            console.error(`\n${'='.repeat(60)}`);
            console.error(`❌ [CAMERA] CAMERA ERROR OCCURRED`);
            console.error(`Error Message: ${cameraError.message}`);
            console.error(`Error Code: ${cameraError.code}`);
            console.error(`Error Name: ${cameraError.name}`);
            console.error(`Stack:`, cameraError.stack);
            console.error(`${'='.repeat(60)}\n`);
            
            setCameraOpen(false);
            setError(`Camera error: ${cameraError.message}`);
            Alert.alert('Camera Error', cameraError.message);
        }
    }, [screen]);

    // ============================================================
    // GOOGLE MAPS HANDLER
    // ============================================================
    const openGoogleMaps = (address) => {
        console.log(`\n🗺️ [MAPS] Opening Google Maps for address:`, address?.substring(0, 50));
        const encodedAddress = encodeURIComponent(address);
        const url = `https://maps.google.com/?q=${encodedAddress}`;
        Linking.openURL(url).catch(() => {
            console.error(`❌ [MAPS] Failed to open Google Maps`);
            Alert.alert('Error', 'Could not open Google Maps');
        });
    };

    // ============================================================
    // GPS HANDLER WITH REVERSE GEOCODING
    // ============================================================
    const captureGPSLocation = async () => {
        const gpsStartTime = new Date().toISOString();
        console.log(`\n📍 [GPS] GPS capture started at ${gpsStartTime}`);
        
        setGpsLoading(true);
        setError(null);

        try {
            console.log(`🔐 [GPS] Requesting location permissions...`);
            const { status } = await Location.requestForegroundPermissionsAsync();
            
            if (status !== 'granted') {
                console.warn(`❌ [GPS] Location permission DENIED`);
                Alert.alert('Permission denied', 'Location permission is required');
                setGpsLoading(false);
                return;
            }

            console.log(`✅ [GPS] Location permission GRANTED`);
            console.log(`📡 [GPS] Getting current position...`);
            
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            const gps = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                accuracy: location.coords.accuracy,
                altitude: location.coords.altitude,
                timestamp: new Date().toISOString(), // 🔥 Capture timestamp
            };

            console.log(`✅ [GPS] Location captured:`, {
                latitude: gps.latitude.toFixed(4),
                longitude: gps.longitude.toFixed(4),
                accuracy: gps.accuracy?.toFixed(1) + 'm',
                timestamp: gps.timestamp,
            });

            // 🔥 REVERSE GEOCODING - Get address from coordinates
            console.log(`🗺️ [GPS] Attempting reverse geocoding...`);
            try {
                const reverseGeocode = await Location.reverseGeocodeAsync({
                    latitude: gps.latitude,
                    longitude: gps.longitude,
                });

                if (reverseGeocode && reverseGeocode.length > 0) {
                    const address = reverseGeocode[0];
                    const addressString = [
                        address.street,
                        address.city,
                        address.region,
                        address.country,
                        address.postalCode
                    ].filter(Boolean).join(', ');

                    gps.address = addressString;
                    console.log(`✅ [GPS] Address obtained:`, addressString.substring(0, 100) + '...');
                } else {
                    console.warn(`⚠️ [GPS] No address found from reverse geocoding`);
                    gps.address = null;
                }
            } catch (geocodeError) {
                console.warn(`⚠️ [GPS] Reverse geocoding failed:`, geocodeError.message);
                gps.address = null; // Continue without address if geocoding fails
            }

            setGpsLocation(gps);

            Alert.alert(
                'Success',
                `GPS captured\nLat: ${gps.latitude.toFixed(4)}\nLon: ${gps.longitude.toFixed(4)}\nAccuracy: ${gps.accuracy?.toFixed(1) || 'N/A'}m${gps.address ? '\nAddress: ' + gps.address.substring(0, 50) + '...' : ''}`
            );

            const gpsEndTime = new Date().toISOString();
            console.log(`⏱️ [GPS] GPS capture ended at ${gpsEndTime}\n`);

        } catch (err) {
            console.error(`❌ [GPS] Error:`, err.message);
            setError('Could not capture GPS location');
            Alert.alert('Error', 'Failed to capture GPS location: ' + err.message);
        } finally {
            setGpsLoading(false);
        }
    };

    // ============================================================
    // SUBMIT VISIT HANDLER
    // ============================================================
    const submitVisit = async () => {
        const submitStartTime = new Date().toISOString();
        console.log(`\n${'='.repeat(60)}`);
        console.log(`📤 [SUBMIT] Visit submission started at ${submitStartTime}`);
        console.log(`${'='.repeat(60)}\n`);

        // Validation
        if (!customerPhoto) {
            console.warn(`❌ [SUBMIT] Validation failed: No photo captured`);
            Alert.alert('Error', 'Please capture a photo');
            return;
        }

        if (!formData.disp || !formData.contactability || !formData.residenceStatus || !formData.classificationCode) {
            console.warn(`❌ [SUBMIT] Validation failed: Missing required fields`);
            console.log(`   - disp: ${formData.disp || 'MISSING'}`);
            console.log(`   - contactability: ${formData.contactability || 'MISSING'}`);
            console.log(`   - residenceStatus: ${formData.residenceStatus || 'MISSING'}`);
            console.log(`   - classificationCode: ${formData.classificationCode || 'MISSING'}`);
            Alert.alert('Error', 'Please fill all required fields');
            return;
        }

        console.log(`✅ [SUBMIT] All validations passed`);

        setSubmitting(true);
        try {
            console.log(`🔐 [SUBMIT] Retrieving auth token...`);
            const token = await AsyncStorage.getItem('authToken');
            if (!token) {
                console.error(`❌ [SUBMIT] Auth token not found`);
                throw new Error('Authentication token not found');
            }
            console.log(`✅ [SUBMIT] Auth token retrieved`);

            console.log(`📝 [SUBMIT] Building FormData...`);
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
                console.log(`📍 [SUBMIT] Adding GPS data...`);
                formDataObj.append('latitude', gpsLocation.latitude.toString());
                formDataObj.append('longitude', gpsLocation.longitude.toString());
                formDataObj.append('gpsAccuracy', gpsLocation.accuracy?.toString() || '');
                formDataObj.append('gpsAltitude', gpsLocation.altitude?.toString() || '');
                if (gpsLocation.address) {
                    console.log(`🗺️ [SUBMIT] Adding GPS address: ${gpsLocation.address.substring(0, 50)}...`);
                    formDataObj.append('gpsAddress', gpsLocation.address);
                }
            }

            if (customerPhoto) {
                console.log(`🖼️ [SUBMIT] Adding photo...`);
                formDataObj.append('image', {
                    uri: customerPhoto.uri,
                    name: customerPhoto.fileName || 'visit-photo.jpg',
                    type: 'image/jpeg',
                });
            }

            console.log(`\n📡 [SUBMIT] Sending request to API...`);
            const API_BASE_URL = 'https://spectacular-light-production-e117.up.railway.app/api';
            const submitResponse = await fetch(`${API_BASE_URL}/visit-logs`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'X-Visit-Source': 'MOBILE',
                },
                body: formDataObj,
            });

            console.log(`📬 [SUBMIT] Response received:`);
            console.log(`   - Status: ${submitResponse.status}`);
            console.log(`   - StatusText: ${submitResponse.statusText}`);

            if (submitResponse.ok) {
                console.log(`✅ [SUBMIT] Visit submitted SUCCESSFULLY`);
                setSuccess('Visit submitted successfully!');
                
                const submitEndTime = new Date().toISOString();
                console.log(`${'='.repeat(60)}`);
                console.log(`✅ SUBMISSION COMPLETED at ${submitEndTime}`);
                console.log(`${'='.repeat(60)}\n`);
                
                setTimeout(() => {
                    console.log(`🔄 [SUBMIT] Navigating back to previous screen`);
                    onBack();
                }, 2000);
            } else {
                const errorData = await submitResponse.text();
                console.error(`❌ [SUBMIT] API returned error:`, errorData);
                throw new Error(errorData || 'Failed to submit visit');
            }
        } catch (err) {
            console.error(`\n${'='.repeat(60)}`);
            console.error(`❌ [SUBMIT] SUBMISSION FAILED`);
            console.error(`Error: ${err.message}`);
            console.error(`${'='.repeat(60)}\n`);
            
            setError(err.message);
            Alert.alert('Error', err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // ============================================================
    // RENDER: LOADING SCREEN
    // ============================================================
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

    // ============================================================
    // RENDER: CASE DETAILS SCREEN
    // ============================================================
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

    // ============================================================
    // RENDER: ADDRESSES SCREEN
    // ============================================================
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
                                            console.log(`\n🎯 [NAVIGATION] Starting visit for address: ${addr.address?.substring(0, 50)}`);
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

    // ============================================================
    // RENDER: FORM SCREEN
    // ============================================================
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Field Visit Form</Text>
                <TouchableOpacity style={styles.backBtn} onPress={() => {
                    console.log(`\n🔙 [NAVIGATION] Navigating back to addresses screen`);
                    setScreen('addresses');
                }}>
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Disposition: ${val}`);
                                    setFormData({ ...formData, disp: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Contactability: ${val}`);
                                    setFormData({ ...formData, contactability: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Residence Status: ${val}`);
                                    setFormData({ ...formData, residenceStatus: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Office Status: ${val}`);
                                    setFormData({ ...formData, officeStatus: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Classification Code: ${val}`);
                                    setFormData({ ...formData, classificationCode: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Projection: ${val}`);
                                    setFormData({ ...formData, projection: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Reason For Default: ${val}`);
                                    setFormData({ ...formData, reasonForDefault: val });
                                }}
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
                                onPress={() => {
                                    console.log(`✏️ [FORM] Selected Customer Profile: ${val}`);
                                    setFormData({ ...formData, customerProfile: val });
                                }}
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
                                onChangeText={text => {
                                    console.log(`✏️ [FORM] PTP Date changed: ${text}`);
                                    setFormData({ ...formData, ptpDate: text });
                                }}
                            />
                        </View>
                        <View style={styles.inputHalf}>
                            <Text style={styles.inputLabel}>Amount</Text>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Amount"
                                keyboardType="numeric"
                                value={formData.amount}
                                onChangeText={text => {
                                    console.log(`✏️ [FORM] Amount changed: ${text}`);
                                    setFormData({ ...formData, amount: text });
                                }}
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
                        onChangeText={text => {
                            console.log(`✏️ [FORM] Feedback changed: ${text.substring(0, 30)}...`);
                            setFormData({ ...formData, fieldUpdateFeedback: text });
                        }}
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
                                {gpsLocation.address && (
                                    <Text style={[styles.gpsCardValue, { marginTop: 8, color: '#0f172a', fontSize: 12 }]}>
                                        📍 {gpsLocation.address.substring(0, 80)}
                                    </Text>
                                )}
                            </View>
                            <TouchableOpacity onPress={() => {
                                console.log(`🔄 [GPS] Recapturing GPS location...`);
                                captureGPSLocation();
                            }} disabled={gpsLoading}>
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