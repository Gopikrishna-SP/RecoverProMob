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
import { Animated } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';

function ShimmerText({ style, children }) {
  const anim = React.useRef(new Animated.Value(-1)).current;
  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(10000),
        Animated.timing(anim, {
          toValue: 1,
          duration: 2500,
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: -1,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <MaskedView maskElement={
      <Text style={[style, { backgroundColor: 'transparent' }]}>{children}</Text>
    }>
      <View style={{ backgroundColor: style.color ?? '#0f172a' }}>
        <Text style={[style, { opacity: 0 }]}>{children}</Text>
      </View>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            transform: [{
              translateX: anim.interpolate({
                inputRange: [-1, 1],
                outputRange: [-300, 300],
              })
            }]
          }
        ]}
      >
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.75)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </MaskedView>
  );
}

export default function SigninPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cachedEmail, setCachedEmail] = useState('');
  const [error, setError] = useState(null);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockoutTime, setLockoutTime] = useState(0);
  const { login } = useAuth();

  const MAX_LOGIN_ATTEMPTS = 5;
  const LOCKOUT_DURATION = 15 * 60 * 1000;

  useEffect(() => {
    loadCachedEmail();
    checkLockoutStatus();
  }, []);

  useEffect(() => {
    let interval;
    if (isLocked && lockoutTime > 0) {
      interval = setInterval(() => {
        setLockoutTime((prev) => {
          if (prev <= 1000) {
            setIsLocked(false);
            setLoginAttempts(0);
            setError(null);
            return 0;
          }
          return prev - 1000;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLocked, lockoutTime]);

  const checkLockoutStatus = async () => {
    try {
      const lockData = await AsyncStorage.getItem('loginLockout');
      if (lockData) {
        const { timestamp, attempts } = JSON.parse(lockData);
        const elapsed = Date.now() - timestamp;
        if (elapsed < LOCKOUT_DURATION) {
          setIsLocked(true);
          setLoginAttempts(attempts);
          setLockoutTime(LOCKOUT_DURATION - elapsed);
          setError(`Too many attempts. Try again in ${Math.ceil((LOCKOUT_DURATION - elapsed) / 1000)}s`);
          return;
        }
        await AsyncStorage.removeItem('loginLockout');
      }
    } catch (err) {
      console.error('Lockout check error:', err);
    }
  };

  const loadCachedEmail = async () => {
    try {
      const cached = await AsyncStorage.getItem('userEmail');
      if (cached && typeof cached === 'string' && cached.length > 0) {
        setCachedEmail(cached);
        setEmail(cached);
      }
    } catch (err) {
      console.error('Cache load error:', err);
    }
  };

  const validateInputs = () => {
    if (!email || !email.trim()) {
      setError('Email is required');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Invalid email format');
      return false;
    }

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

  const handleLoginFailure = async () => {
    const newAttempts = loginAttempts + 1;
    setLoginAttempts(newAttempts);

    if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
      setIsLocked(true);
      setLockoutTime(LOCKOUT_DURATION);
      setError(`Account locked. Try again in 15 minutes.`);

      await AsyncStorage.setItem(
        'loginLockout',
        JSON.stringify({
          timestamp: Date.now(),
          attempts: newAttempts,
        })
      );
    }
  };

  const handleLogin = async () => {
    try {
      if (isLocked) {
        setError(`Account locked. Try again in ${Math.ceil(lockoutTime / 1000)}s`);
        return;
      }

      setError(null);

      if (!validateInputs()) {
        return;
      }

      setLoading(true);

      const trimmedEmail = email.trim().toLowerCase();
      // FIX: Do NOT trim password — spaces may be intentional
      const rawPassword = password;

      await login(trimmedEmail, rawPassword);
      setLoginAttempts(0);
      await AsyncStorage.removeItem('loginLockout');

    } catch (err) {
      await handleLoginFailure();
      const errorMsg = err.response?.data?.message || 'Login failed';
      setError(errorMsg);
      Alert.alert('Login Failed', errorMsg, [{ text: 'OK' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Password Reset',
      'Contact your administrator to reset your password',
      [{ text: 'OK' }]
    );
  };

  // FIX: Use AsyncStorage consistently — SecureStore was storing nothing
  // because AuthContext saves the token to AsyncStorage, not SecureStore.
  const handleClearCache = async () => {
    try {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('userEmail');
      await AsyncStorage.removeItem('loginLockout');
      setCachedEmail('');
      setEmail('');
      setPassword('');
      setError(null);
      setLoginAttempts(0);
      setIsLocked(false);
      Alert.alert('Success', 'Cache cleared. Please sign in.', [{ text: 'OK' }]);
    } catch (err) {
      Alert.alert('Error', 'Failed to clear cache', [{ text: 'OK' }]);
    }
  };

  // FIX: Google Sign-In is not yet implemented — show a clear message
  // instead of silently doing nothing.
  const handleGoogleSignIn = () => {
    Alert.alert(
      'Coming Soon',
      'Google Sign-In is not yet available.',
      [{ text: 'OK' }]
    );
  };

  const formatLockoutTime = (ms) => {
    const seconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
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

        <View style={styles.contentWrapper}>
          <ShimmerText style={styles.title}>Welcome Back</ShimmerText>
          <ShimmerText style={styles.subtitle}>Sign in to access your workspace</ShimmerText>

          {error && (
            <View style={[styles.errorBox, isLocked && styles.errorBoxWarning]}>
              <Icon name="alert-circle" size={16} color={isLocked ? '#ff9800' : '#dc2626'} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.formGroup}>
            <Text style={styles.label}>Work Email</Text>
            <View style={styles.inputContainer}>
              <Icon name="email-outline" size={18} color="#94a3b8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="your@email.com"
                placeholderTextColor="#94a3b8"
                selectionColor="#00A550"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading && !isLocked}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                }}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Icon name="lock-outline" size={18} color="#94a3b8" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="••••••••••••••••"
                placeholderTextColor="#94a3b8"
                selectionColor="#00A550"
                secureTextEntry={!showPassword}
                editable={!loading && !isLocked}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setError(null);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                disabled={loading || isLocked}
              >
                <Icon name={showPassword ? 'eye' : 'eye-off'} size={18} color="#94a3b8" />
              </TouchableOpacity>
            </View>
          </View>

          {isLocked && (
            <View style={styles.lockoutWarning}>
              <Icon name="lock" size={16} color="#ff9800" />
              <Text style={styles.lockoutText}>
                Account locked: {formatLockoutTime(lockoutTime)}
              </Text>
            </View>
          )}

          <View style={styles.actionsRow}>
            <TouchableOpacity onPress={handleForgotPassword} disabled={loading || isLocked}>
              <Text style={styles.forgotPassword}>Forgot password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.signInBtn, (loading || isLocked) && styles.signInBtnDisabled]}
            onPress={handleLogin}
            disabled={loading || isLocked}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.signInBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerOr}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* FIX: onPress now wired up instead of silently doing nothing */}
          <TouchableOpacity
            style={styles.googleBtn}
            onPress={handleGoogleSignIn}
            disabled={loading || isLocked}
          >
            <Image
              source={require('../../assets/images/google-icon.png')}
              style={styles.googleIcon}
            />
            <Text style={styles.googleBtnText}>Sign in with Google</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {cachedEmail && (
        <TouchableOpacity style={styles.clearCacheBtn} onPress={handleClearCache}>
          <Text style={styles.clearCacheBtnText}>Clear Cache</Text>
        </TouchableOpacity>
      )}
    </KeyboardAvoidingView>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 375;

const normalize = (value) => {
  const ratio = SCREEN_WIDTH / BASE_WIDTH;
  const scaled = value * ratio;
  return Math.round(Math.max(value * 0.85, Math.min(scaled, value * 1.2)));
};

const spacing = (multiplier = 1) => normalize(8 * multiplier);
const isSmallDevice = SCREEN_WIDTH <= 360;
const isLargeDevice = SCREEN_WIDTH > 390;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: spacing(isSmallDevice ? 2 : 2.5),
    paddingTop: spacing(isSmallDevice ? 3 : 4),
    paddingBottom: spacing(4),
  },
  contentWrapper: { flex: 1 },
  logoSection: { alignItems: 'center', marginBottom: spacing(isSmallDevice ? 2.5 : 3) },
  logoBox: { justifyContent: 'center', alignItems: 'center' },
  logoImage: {
    width: normalize(isSmallDevice ? 100 : 120),
    height: normalize(isSmallDevice ? 100 : 120),
    resizeMode: 'contain',
  },
  title: {
    fontSize: normalize(isSmallDevice ? 22 : isLargeDevice ? 26 : 24),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: spacing(1),
  },
  subtitle: {
    fontSize: normalize(isSmallDevice ? 13 : 14),
    color: '#64748b',
    marginBottom: spacing(isSmallDevice ? 2.5 : 3),
  },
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
  errorBoxWarning: {
    backgroundColor: '#FFF3E0',
    borderColor: '#FFE0B2',
  },
  errorText: {
    color: '#dc2626',
    fontSize: normalize(12),
    flex: 1,
    fontWeight: '500',
    marginLeft: spacing(1.25),
  },
  formGroup: { marginBottom: spacing(2.5) },
  label: {
    fontSize: normalize(11),
    fontWeight: '700',
    color: '#64748b',
    marginBottom: spacing(1),
    textTransform: 'uppercase',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: normalize(1),
    borderColor: '#e2e8f0',
    borderRadius: normalize(14),
    paddingHorizontal: spacing(1.75),
    minHeight: normalize(isSmallDevice ? 48 : 54),
  },
  inputIcon: { marginRight: spacing(1.25) },
  input: {
    flex: 1,
    fontSize: normalize(16),
    color: '#334155',
    paddingVertical: spacing(1.5),
    fontWeight: '500',
  },
  eyeIcon: {
    minWidth: normalize(44),
    minHeight: normalize(44),
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockoutWarning: {
    backgroundColor: '#FFF3E0',
    borderRadius: normalize(8),
    padding: spacing(1.5),
    marginBottom: spacing(2),
    flexDirection: 'row',
    alignItems: 'center',
  },
  lockoutText: {
    color: '#ff9800',
    fontSize: normalize(13),
    fontWeight: '600',
    marginLeft: spacing(1),
  },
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
  signInBtn: {
    backgroundColor: '#00A550',
    borderRadius: normalize(16),
    minHeight: normalize(isSmallDevice ? 48 : 56),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing(2.5),
    elevation: 6,
  },
  signInBtnDisabled: { opacity: 0.6 },
  signInBtnText: {
    color: '#fff',
    fontSize: normalize(16),
    fontWeight: '700',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing(2.5),
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  dividerOr: {
    paddingHorizontal: spacing(1.5),
    fontSize: normalize(12),
    color: '#94a3b8',
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: normalize(16),
    minHeight: normalize(isSmallDevice ? 48 : 56),
    backgroundColor: '#ffffff',
  },
  googleIcon: {
    width: normalize(20),
    height: normalize(20),
    marginRight: spacing(1.25),
  },
  googleBtnText: {
    fontSize: normalize(15),
    fontWeight: '600',
    color: '#0f172a',
  },
  clearCacheBtn: {
    backgroundColor: '#f3f4f6',
    padding: spacing(2),
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    alignItems: 'center',
  },
  clearCacheBtnText: {
    color: '#64748b',
    fontSize: normalize(12),
    fontWeight: '500',
  },
});