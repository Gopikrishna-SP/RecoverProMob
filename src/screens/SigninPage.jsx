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
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Logo from '../components/Logo';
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
            <Logo size={36} showText={true} />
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
                placeholderTextColor="#cbd5e1"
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
                placeholderTextColor="#cbd5e1"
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

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Need Help?</Text>
            <View style={styles.dividerLine} />
          </View>

          <Text style={styles.footer}>
            Having issues?{' '}
            <Text style={styles.footerLink}>Contact your administrator</Text>
          </Text>

          {/* Dev: Clear Cache Button (for testing) */}
          {__DEV__ && (
            <TouchableOpacity
              style={styles.devButton}
              onPress={handleClearCache}
              disabled={loading}
            >
              <Icon name="restart" size={14} color="#f97316" />
              <Text style={styles.devButtonText}>Clear Cache (Dev Only)</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBox: {
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
    flex: 1,
    fontWeight: '500',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    fontSize: 16,
    color: '#334155',
  },
  eyeIcon: {
    padding: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  forgotPassword: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '600',
  },
  signInBtn: {
    backgroundColor: '#00A550',
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  signInBtnDisabled: {
    opacity: 0.6,
  },
  signInBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    paddingHorizontal: 12,
    fontSize: 12,
    color: '#94a3b8',
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: '#94a3b8',
  },
  footerLink: {
    color: '#2563eb',
    fontWeight: '600',
  },
  devButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff8e1',
    borderWidth: 1,
    borderColor: '#fcd34d',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  devButtonText: {
    fontSize: 12,
    color: '#f97316',
    fontWeight: '600',
  },
});