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
                placeholder="••••••••••••••••"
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


const { width: SCREEN_WIDTH } = Dimensions.get('window');

const BASE_WIDTH = 375;

// Stable clamped scaling (prevents stretch on 414+)
const scale = (size) => {
  const scaled = (SCREEN_WIDTH / BASE_WIDTH) * size;
  return Math.min(Math.max(scaled, size * 0.9), size * 1.15);
};

const normalize = (size) =>
  Math.round(scale(size));

const spacing = (multiplier) =>
  normalize(8 * multiplier);

// Responsive helpers
const isSmallDevice = SCREEN_WIDTH <= 360;
const isLargeDevice = SCREEN_WIDTH >= 412;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: spacing(2.5),
    paddingTop: spacing(isSmallDevice ? 3 : 4),
    paddingBottom: spacing(4),
  },

  /* ---------------- LOGO ---------------- */

  logoSection: {
    alignItems: 'center',
    marginBottom: spacing(3),
  },

  logoBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoImage: {
    width: normalize(120),
    height: normalize(120),
    resizeMode: 'contain',
  },

  /* ---------------- CARD ---------------- */

  card: {
    backgroundColor: '#fff',
    borderRadius: normalize(20),
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(3.5),
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.06)',

    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: normalize(10) },
    shadowOpacity: 0.08,
    shadowRadius: normalize(20),
    elevation: 6,
  },

  title: {
    fontSize: normalize(isLargeDevice ? 26 : 24),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: spacing(1),
    letterSpacing: 0.2,
  },

  subtitle: {
    fontSize: normalize(14),
    color: '#64748b',
    marginBottom: spacing(3),
  },

  /* ---------------- ERROR ---------------- */

  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: normalize(12),
    padding: spacing(1.5),
    marginBottom: spacing(2.5),
    flexDirection: 'row',
    alignItems: 'center',
  },

  errorText: {
    color: '#dc2626',
    fontSize: normalize(13),
    flex: 1,
    fontWeight: '500',
    marginLeft: spacing(1),
  },

  /* ---------------- FORM ---------------- */

  formGroup: {
    marginBottom: spacing(2.5),
  },

  label: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    marginBottom: spacing(1),
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: normalize(1),
    borderColor: '#e2e8f0',
    borderRadius: normalize(14),
    paddingHorizontal: spacing(1.75),
    minHeight: normalize(54),
  },

  inputIcon: {
    marginRight: spacing(1.25),
  },

  input: {
    flex: 1,
    fontSize: normalize(16),
    color: '#334155',
    paddingVertical: Platform.OS === 'ios'
      ? spacing(1.5)
      : spacing(1),
  },

  eyeIcon: {
    minWidth: normalize(44),
    minHeight: normalize(44),
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* ---------------- ACTIONS ---------------- */

  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: spacing(3),
  },

  forgotPassword: {
    fontSize: normalize(13),
    color: '#2563eb',
    fontWeight: '600',
  },

  /* ---------------- PRIMARY BUTTON ---------------- */

  signInBtn: {
    backgroundColor: '#00A550',
    borderRadius: normalize(16),
    minHeight: normalize(56),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing(2.5),

    shadowColor: '#00A550',
    shadowOffset: { width: 0, height: normalize(8) },
    shadowOpacity: 0.25,
    shadowRadius: normalize(18),
    elevation: 6,
  },

  signInBtnDisabled: {
    opacity: 0.6,
  },

  signInBtnText: {
    color: '#fff',
    fontSize: normalize(16),
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  /* ---------------- DIVIDER ---------------- */

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing(2.5),
  },

  dividerLine: {
    flex: 1,
    height: normalize(1),
    backgroundColor: '#e5e7eb',
  },

  dividerOr: {
    paddingHorizontal: spacing(1.5),
    fontSize: normalize(12),
    color: '#94a3b8',
    fontWeight: '500',
  },

  /* ---------------- GOOGLE BUTTON ---------------- */

  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: normalize(1),
    borderColor: '#e5e7eb',
    borderRadius: normalize(16),
    minHeight: normalize(56),
    backgroundColor: '#ffffff',
  },

  googleIcon: {
    width: normalize(20),
    height: normalize(20),
    marginRight: spacing(1.25),
    resizeMode: 'contain',
  },

  googleBtnText: {
    fontSize: normalize(15),
    fontWeight: '600',
    color: '#0f172a',
  },

  /* ---------------- FOOTER ---------------- */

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
