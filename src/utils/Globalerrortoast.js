/**
 * Global Error Toast
 * Displays error notifications using a toast-like overlay
 * Auto-dismisses after duration
 */

import React, { useEffect } from 'react';
import { Modal, View, Text, StyleSheet, Animated } from 'react-native';
import { useGlobalError } from '../context/GlobalErrorContext';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'transparent',
  },
  toastContainer: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  toastMessage: {
    color: '#7f1d1d',
    fontSize: 14,
    fontWeight: '500',
  },
  iconContainer: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#dc2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export function GlobalErrorToast() {
  const { error, hideError } = useGlobalError();
  const [visible, setVisible] = React.useState(false);

  useEffect(() => {
    if (error) {
      setVisible(true);
    }
  }, [error]);

  const handleHide = () => {
    setVisible(false);
    if (error) {
      hideError(error.id);
    }
  };

  if (!error || !visible) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleHide}
    >
      <View style={styles.overlay}>
        <View style={styles.toastContainer}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>!</Text>
          </View>
          <Text
            style={styles.toastMessage}
            numberOfLines={3}
          >
            {error.message}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

export default GlobalErrorToast;