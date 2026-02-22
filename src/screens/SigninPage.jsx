import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Dimensions,
  Image,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';



export default function SigninPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cachedEmail, setCachedEmail] = useState('');
  const [error, setError] = useState(null);
  const { login } = useAuth();

  useEffect(() => {
    // Load cached email if available
    loadCachedEmail();
  }, []);

  const loadCachedEmail = async () => {
    try {
      const cached = await AsyncStorage.getItem('userEmail');
      if (cached) {
        setCachedEmail(cached);
        setEmail(cached); // Pre-fill email
      }
    } catch (err) {
      console.error('Error loading cached email:', err);
    }
  };

  const validateInputs = () => {
    // Email validation
    if (!email || !email.trim()) {
      setError('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }

    // Password validation
    if (!password) {
      setError('Password is required');
      return false;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    try {
      setError(null);

      // Validate inputs
      if (!validateInputs()) {
        return;
      }

      setLoading(true);

      console.log('🔐 Attempting login...');

      // API: POST /auth/signin (via AuthContext)
      await login(email.trim(), password);

      // If we reach here, login was successful
      // Navigation is handled automatically by RootNavigator
      console.log('✅ Login successful, navigating to dashboard');
    } catch (err) {
      console.error('❌ Login error:', err);

      let errorMsg = 'Login failed';

      // Handle different error types
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.response?.status === 401) {
        errorMsg = 'Invalid email or password';
      } else if (err.response?.status === 403) {
        errorMsg = 'Your account is not active or you lack permissions';
      } else if (err.response?.status === 500) {
        errorMsg = 'Server error. Please try again later';
      } else if (!err.response) {
        errorMsg = 'Network error. Check your connection and ensure backend is running at ' + 'https://spectacular-light-production-e117.up.railway.app';
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);
      Alert.alert('Login Failed', errorMsg, [{ text: 'OK', style: 'default' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Password Reset',
      'Please contact your administrator to reset your password',
      [{ text: 'OK', style: 'default' }]
    );
  };

  const handleClearCache = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userEmail');
      setCachedEmail('');
      setEmail('');
      setPassword('');
      setError(null);
      Alert.alert('Success', 'Cache cleared. Please sign in again.', [
        { text: 'OK', style: 'default' },
      ]);
    } catch (err) {
      Alert.alert('Error', 'Failed to clear cache', [{ text: 'OK', style: 'default' }]);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoSection}>
          <View style={styles.logoBox}>
            <Image source={require('../../assets/images/log.png')} style={styles.logoImage} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to access your recovery workspace
          </Text>

          {/* Error Message */}
          {error && (
            <View style={styles.errorBox}>
              <Icon name="alert-circle" size={16} color="#dc2626" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Email Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Work Email</Text>
            <View style={styles.inputContainer}>
              <Icon
                name="email-outline"
                size={18}
                color="#94a3b8"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#94a3b8"
                selectionColor="#00A550"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                }}
              />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Icon
                name="lock-outline"
                size={18}
                color="#94a3b8"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#94a3b8"
                selectionColor="#00A550"
                secureTextEntry={!showPassword}
                editable={!loading}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError(null);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                disabled={loading}
              >
                <Icon
                  name={showPassword ? 'eye' : 'eye-off'}
                  size={18}
                  color="#94a3b8"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={handleForgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotPassword}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            style={[styles.signInBtn, loading && styles.signInBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.signInBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>
          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerOr}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.googleBtn}
            activeOpacity={0.85}
          >
            <Image
              source={require('../../assets/images/google-icon.png')}
              style={styles.googleIcon}
            />
            <Text style={styles.googleBtnText}>Sign in with Google</Text>
          </TouchableOpacity>




        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


const { width, height } = Dimensions.get('screen');

const guidelineBaseWidth = 375;
const scale = (size) => (width / guidelineBaseWidth) * size;
const normalize = (size) => Math.round(scale(size));

const isSmallDevice = width < 360;
const isLargeDevice = width > 410;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start', // 🔥 important change
    paddingHorizontal: normalize(20),
    paddingTop: normalize(isSmallDevice ? 24 : 32),
    paddingBottom: normalize(30),
  },

  /* ---------------- LOGO ---------------- */

  logoSection: {
    alignItems: 'center',
    marginBottom: normalize(20),
  },

  logoBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoImage: {
    width: width * 0.32,
    height: width * 0.32,
    resizeMode: 'contain',
  },

  /* ---------------- CARD ---------------- */

  card: {
    backgroundColor: '#fff',
    borderRadius: normalize(18),
    paddingHorizontal: normalize(22),
    paddingVertical: normalize(28),
    borderWidth: 1,
    borderColor: '#e5e7eb',

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },

  title: {
    fontSize: normalize(isLargeDevice ? 26 : 24),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: normalize(8),
  },

  subtitle: {
    fontSize: normalize(14),
    color: '#64748b',
    marginBottom: normalize(22),
  },

  /* ---------------- ERROR ---------------- */

  errorBox: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: normalize(10),
    padding: normalize(12),
    marginBottom: normalize(18),
    flexDirection: 'row',
    alignItems: 'center',
  },

  errorText: {
    color: '#dc2626',
    fontSize: normalize(13),
    flex: 1,
    fontWeight: '500',
    marginLeft: normalize(8),
  },

  /* ---------------- FORM ---------------- */

  formGroup: {
    marginBottom: normalize(18),
  },

  label: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    marginBottom: normalize(8),
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1.2,
    borderColor: '#e2e8f0',
    borderRadius: normalize(12),
    paddingHorizontal: normalize(14),
    minHeight: normalize(50),
  },

  inputIcon: {
    marginRight: normalize(10),
  },

  input: {
    flex: 1,
    fontSize: normalize(16),
    color: '#334155',
    paddingVertical: Platform.OS === 'ios' ? normalize(14) : normalize(10),
  },

  eyeIcon: {
    padding: normalize(6),
  },

  /* ---------------- ACTIONS ---------------- */

  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: normalize(22),
  },

  forgotPassword: {
    fontSize: normalize(13),
    color: '#2563eb',
    fontWeight: '600',
  },

  /* ---------------- PRIMARY BUTTON ---------------- */

  signInBtn: {
    backgroundColor: '#00A550',
    borderRadius: normalize(14),
    minHeight: normalize(52),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: normalize(18),
  },

  signInBtnDisabled: {
    opacity: 0.6,
  },

  signInBtnText: {
    color: '#fff',
    fontSize: normalize(15),
    fontWeight: '700',
  },

  /* ---------------- DIVIDER ---------------- */

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: normalize(18),
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },

  dividerOr: {
    paddingHorizontal: normalize(12),
    fontSize: normalize(12),
    color: '#94a3b8',
    fontWeight: '500',
  },

  /* ---------------- GOOGLE BUTTON ---------------- */

  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: normalize(14),
    minHeight: normalize(52),
    backgroundColor: '#ffffff',
    marginBottom: normalize(22),
  },

  googleIcon: {
    width: normalize(20),
    height: normalize(20),
    marginRight: normalize(10),
    resizeMode: 'contain',
  },

  googleBtnText: {
    fontSize: normalize(15),
    fontWeight: '600',
    color: '#0f172a',
  },

  /* ---------------- FOOTER ---------------- */

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: normalize(24),
  },

  dividerText: {
    paddingHorizontal: normalize(12),
    fontSize: normalize(12),
    color: '#94a3b8',
  },

  footer: {
    textAlign: 'center',
    fontSize: normalize(13),
    color: '#94a3b8',
    lineHeight: normalize(18),
  },

  footerLink: {
    color: '#2563eb',
    fontWeight: '600',
  },
});
