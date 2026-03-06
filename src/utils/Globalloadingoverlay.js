/**
 * Global Loading Overlay
 * Displays full-screen loading indicator for app-wide operations
 * Prevents user interaction while loading
 */

import React from 'react';
import { Modal, View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useGlobalLoading } from '../context/GlobalLoadingContext';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    minWidth: 200,
  },
  spinner: {
    marginBottom: 16,
  },
  message: {
    marginTop: 12,
    fontSize: 14,
    color: '#334155',
    textAlign: 'center',
  },
});

export function GlobalLoadingOverlay() {
  const { isLoading, loadingMessage } = useGlobalLoading();

  if (!isLoading) {
    return null;
  }

  return (
    <Modal
      visible={isLoading}
      transparent
      animationType="fade"
      hardwareAccelerated={false}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <ActivityIndicator
            size="large"
            color="#2563eb"
            style={styles.spinner}
          />
          {loadingMessage && (
            <Text style={styles.message}>{loadingMessage}</Text>
          )}
        </View>
      </View>
    </Modal>
  );
}

export default GlobalLoadingOverlay;