/**
 * App Update Modal
 * Displays app update availability and handles download/install flow
 * - Safe error display (no stack traces)
 * - Progress tracking
 * - Force update vs optional update
 */

import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
} from 'react-native';
import logger from '../utils/logger';
import errorHandler from '../utils/errorHandler';

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 24,
    width: '100%',
    maxWidth: 360,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 12,
    lineHeight: 20,
  },
  version: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 16,
  },
  progressContainer: {
    alignItems: 'center',
    marginVertical: 20,
    paddingVertical: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
  },
  progressText: {
    marginTop: 12,
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  errorText: {
    color: '#7f1d1d',
    fontSize: 12,
    lineHeight: 16,
  },
  buttonContainer: {
    marginTop: 16,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '500',
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default function AppUpdateModal({
  visible,
  info,
  downloading,
  progress,
  onUpdate,
  onLater,
  onInstall,
  downloaded,
  error,
}) {
  // Log modal visibility changes
  useEffect(() => {
    if (visible && info) {
      logger.debug('Update modal shown', {
        version: info?.version,
        forceUpdate: info?.force_update,
      });
    }
  }, [visible, info]);

  // Log errors
  useEffect(() => {
    if (error) {
      logger.error('Update modal error', { error });
    }
  }, [error]);

  // Validate progress value
  const validProgress = typeof progress === 'number' && progress >= 0 && progress <= 1 
    ? progress 
    : 0;

  // Validate info object
  const validInfo = info && typeof info === 'object' ? info : {};

  // Safe error message
  const safeError = error ? errorHandler.getErrorMessage(error) : null;

  const isForceUpdate = validInfo?.force_update === true;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          scrollEnabled={false}
        >
          <View style={styles.container}>
            {/* Header */}
            <Text style={styles.title}>Update Available</Text>

            {/* Message */}
            {validInfo?.message && typeof validInfo.message === 'string' && (
              <Text style={styles.message}>{validInfo.message}</Text>
            )}

            {/* Version Info */}
            {validInfo?.version && typeof validInfo.version === 'string' && (
              <Text style={styles.version}>
                Version {validInfo.version}
                {isForceUpdate && ' (Required Update)'}
              </Text>
            )}

            {/* Error Display */}
            {safeError && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{safeError}</Text>
              </View>
            )}

            {/* Progress Display */}
            {downloading && (
              <View style={styles.progressContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.progressText}>
                  Downloading... {Math.round(validProgress * 100)}%
                </Text>
              </View>
            )}

            {/* Buttons */}
            <View style={styles.buttonContainer}>
              {downloaded ? (
                // Install Button
                <TouchableOpacity
                  style={[styles.primaryButton, downloading && styles.disabledButton]}
                  onPress={onInstall}
                  disabled={downloading}
                >
                  <Text style={styles.primaryButtonText}>
                    Install Update
                  </Text>
                </TouchableOpacity>
              ) : (
                // Update Button
                <TouchableOpacity
                  style={[styles.primaryButton, downloading && styles.disabledButton]}
                  onPress={onUpdate}
                  disabled={downloading}
                >
                  <Text style={styles.primaryButtonText}>
                    {downloading ? 'Downloading...' : 'Download Update'}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Later Button (only if not force update and not downloading) */}
              {!isForceUpdate && !downloading && !downloaded && (
                <TouchableOpacity
                  style={styles.secondaryButton}
                  onPress={onLater}
                >
                  <Text style={styles.secondaryButtonText}>Later</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Helper Text */}
            {isForceUpdate && (
              <Text
                style={[
                  styles.message,
                  { marginTop: 12, fontSize: 12, color: '#94a3b8' },
                ]}
              >
                This update is required to continue using the app.
              </Text>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}