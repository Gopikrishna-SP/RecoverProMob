/**
 * useAppUpdate Hook
 * Manages app update checking and downloading
 * - Proper cleanup on unmount
 * - Network detection
 * - Error handling
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import DeviceInfo from 'react-native-device-info';
import NetInfo from '@react-native-community/netinfo';
import { isVersionGreater } from '../utils/versionUtils';
import RNFS from 'react-native-fs';
import { PermissionsAndroid, Platform } from 'react-native';
import FileViewer from 'react-native-file-viewer';
import logger from '../utils/logger';

const API_URL = 'https://your-backend.com/api/app/version';

export default function useAppUpdate() {
  const [updateInfo, setUpdateInfo] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloadedFile, setDownloadedFile] = useState(null);
  const [error, setError] = useState(null);

  // Track if component is mounted to prevent state updates after unmount
  const isMountedRef = useRef(true);
  const downloadJobRef = useRef(null);

  /**
   * Cleanup on unmount
   */
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Cancel download if in progress
      if (downloadJobRef.current) {
        downloadJobRef.current.stop();
      }
    };
  }, []);

  /**
   * Check for app updates on mount
   */
  useEffect(() => {
    const checkUpdate = async () => {
      try {
        const net = await NetInfo.fetch();
        if (!net.isConnected) {
          logger.warn('Network offline, skipping update check');
          return;
        }

        const localVersion = await DeviceInfo.getVersion();
        logger.debug('Checking for updates', { localVersion });

        const res = await fetch(API_URL, { timeout: 10000 });
        const data = await res.json();

        if (!isMountedRef.current) return;

        if (isVersionGreater(data.version, localVersion)) {
          logger.info('Update available', { version: data.version });
          setUpdateInfo(data);
          setModalVisible(true);
        } else {
          logger.debug('App is up to date');
        }
      } catch (err) {
        if (!isMountedRef.current) return;

        logger.error('Update check failed', { error: err.message });
        setError('Failed to check for updates');
      }
    };

    checkUpdate();
  }, []);

  /**
   * Request storage permission
   */
  const requestStoragePermission = async () => {
    try {
      if (Platform.OS === 'android' && Platform.Version < 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    } catch (err) {
      logger.error('Storage permission request failed', { error: err.message });
      return false;
    }
  };

  /**
   * Download APK file
   */
  const downloadApk = useCallback(async (apkUrl) => {
    if (!isMountedRef.current) return;

    if (!apkUrl) {
      const errorMsg = 'APK URL is required';
      logger.error(errorMsg);
      setError(errorMsg);
      return;
    }

    setDownloading(true);
    setDownloadProgress(0);
    setError(null);

    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        throw new Error('Storage permission denied');
      }

      const fileName = 'update.apk';
      const destPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      logger.debug('Starting APK download', { url: apkUrl });

      const download = RNFS.downloadFile({
        fromUrl: apkUrl,
        toFile: destPath,
        progress: ({ bytesWritten, contentLength }) => {
          const progress = bytesWritten / contentLength;
          if (isMountedRef.current) {
            setDownloadProgress(progress);
          }
        },
        progressDivider: 1,
      });

      downloadJobRef.current = download;
      const result = await download.promise;

      if (!isMountedRef.current) return;

      if (result.statusCode === 200) {
        logger.info('APK download completed');
        setDownloadedFile(destPath);
      } else {
        throw new Error(`Download failed with status ${result.statusCode}`);
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const errorMsg = err.message || 'Download failed';
      logger.error('APK download failed', { error: errorMsg });
      setError(errorMsg);
    } finally {
      if (isMountedRef.current) {
        setDownloading(false);
      }
      downloadJobRef.current = null;
    }
  }, []);

  /**
   * Install APK
   */
  const installApk = useCallback(async () => {
    if (!downloadedFile) {
      logger.warn('No downloaded file to install');
      return;
    }

    try {
      logger.debug('Opening APK for installation');

      if (Platform.OS === 'android') {
        await FileViewer.open(downloadedFile, {
          showOpenWithDialog: true,
        });
      }
    } catch (err) {
      if (!isMountedRef.current) return;

      const errorMsg = 'Failed to open installer';
      logger.error(errorMsg, { error: err.message });
      setError(errorMsg);
    }
  }, [downloadedFile]);

  return {
    updateInfo,
    modalVisible,
    setModalVisible,
    downloading,
    downloadProgress,
    downloadApk,
    installApk,
    downloadedFile,
    error,
  };
}