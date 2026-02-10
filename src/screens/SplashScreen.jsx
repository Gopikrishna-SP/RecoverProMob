import { useEffect, useRef, useState } from 'react';
import {
    Animated,
    StyleSheet,
    View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import SplashScreenLib from 'react-native-splash-screen';

const SplashScreen = ({ onComplete = () => {} }) => {
  const [fadeOut, setFadeOut] = useState(false);
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim1 = useRef(new Animated.Value(0.4)).current;
  const pulseAnim2 = useRef(new Animated.Value(0.4)).current;
  const pulseAnim3 = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    // Hide native splash screen
    SplashScreenLib.hide();

    // Logo scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.delay(1400),
    ]).start();

    // Text fade animation
    Animated.sequence([
      Animated.delay(200),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulse animation for dots
    const createPulseAnimation = (animValue) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0.4,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createPulseAnimation(pulseAnim1).start();
    createPulseAnimation(pulseAnim2).start();
    createPulseAnimation(pulseAnim3).start();

    // Auto dismiss splash after 3 seconds
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => {
        onComplete && onComplete();
      }, 500);
    }, 3000);

    return () => clearTimeout(timer);
  }, [scaleAnim, fadeAnim, pulseAnim1, pulseAnim2, pulseAnim3, onComplete]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeOut ? 0 : 1,
        },
      ]}
    >
      <LinearGradient
        colors={[
          '#00A550',
          '#00C86B',
          '#00E680',
          '#1FD9B8',
          '#00D4FF',
          '#0099FF',
          '#6366FF',
          '#8B5CF6',
          '#EC4899',
          '#F97316',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* Animated Background Orbs */}
        <View style={[styles.orb, styles.orb1]} />
        <View style={[styles.orb, styles.orb2]} />
        <View style={[styles.orb, styles.orb3]} />

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* Logo Container */}
          <Animated.View
            style={[
              styles.logoWrapper,
              {
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.logoContainer} />
          </Animated.View>

          {/* Text Container */}
          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <View style={styles.brandNamePlaceholder} />
            <View style={styles.taglinePlaceholder} />
          </Animated.View>

          {/* Loading Dots */}
          <View style={styles.dotsContainer}>
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: pulseAnim1,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: pulseAnim2,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.dot,
                {
                  opacity: pulseAnim3,
                },
              ]}
            />
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },

  // Animated background orbs
  orb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  orb1: {
    width: 400,
    height: 400,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    top: -100,
    right: -100,
  },
  orb2: {
    width: 300,
    height: 300,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    bottom: -80,
    left: -80,
  },
  orb3: {
    width: 350,
    height: 350,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    top: '40%',
    left: '10%',
  },

  // Content container
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  // Logo styles
  logoWrapper: {
    marginBottom: 40,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 15,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },

  // Text styles
  textContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  brandNamePlaceholder: {
    height: 48,
    marginBottom: 12,
  },
  taglinePlaceholder: {
    height: 18,
  },

  // Loading dots
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 50,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#FFF',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 3,
  },
});

export default SplashScreen;