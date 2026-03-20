// Uses expo-file-system — works in Expo Go
import * as FileSystem from 'expo-file-system/legacy';
import { verifyApkChecksum } from '../utils/ChecksumUtils';

const APK_FILENAME = 'app-update.apk';

export const getApkDestUri = () => `${FileSystem.cacheDirectory}${APK_FILENAME}`;
export const getApkTempUri = () => `${FileSystem.cacheDirectory}${APK_FILENAME}.part`;

let _downloadResumable = null;
let _bytesWritten = 0;
let _isPaused = false;
let _apkUrl = ''; // ✅ FIX: store apkUrl so resume can fall back to fresh download

export const cleanupApkFiles = async () => {
  try {
    for (const uri of [getApkDestUri(), getApkTempUri()]) {
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch (err) {
    console.warn('[DownloadManager] Cleanup warning:', err.message);
  }
};

export const resetDownloadState = () => {
  _downloadResumable = null;
  _bytesWritten = 0;
  _isPaused = false;
  _apkUrl = ''; // ✅ FIX: also reset stored URL
};

export const hasPartialDownload = () => _bytesWritten > 0;

export const startDownload = ({ apkUrl, expectedChecksum, onProgress, onVerifying, onSuccess, onError }) => {
  _isPaused = false;
  _apkUrl = apkUrl; // ✅ FIX: persist the URL for resume fallback
  const destUri = getApkDestUri();

  const callback = (downloadProgress) => {
    const { totalBytesWritten, totalBytesExpectedToWrite } = downloadProgress;
    _bytesWritten = totalBytesWritten;
    const percent = totalBytesExpectedToWrite > 0 ? totalBytesWritten / totalBytesExpectedToWrite : 0;
    onProgress?.({
      bytesWritten: totalBytesWritten,
      contentLength: totalBytesExpectedToWrite,
      percent: Math.min(percent, 1),
    });
  };

  _downloadResumable = FileSystem.createDownloadResumable(apkUrl, destUri, {}, callback);

  const run = async () => {
    try {
      const result = await _downloadResumable.downloadAsync();
      if (_isPaused || !result) return;

      onVerifying?.();
      const { valid, skipped } = await verifyApkChecksum(result.uri, expectedChecksum);
      if (!valid && !skipped) {
        await cleanupApkFiles();
        _bytesWritten = 0;
        onError?.(new Error('Verification failed. File may be corrupted.'));
        return;
      }
      _bytesWritten = 0;
      onSuccess?.(result.uri);
    } catch (err) {
      if (_isPaused) return;
      _bytesWritten = 0;
      await cleanupApkFiles();
      onError?.(err);
    }
  };

  run();

  return {
    pause: async () => {
      if (_downloadResumable) {
        _isPaused = true;
        await _downloadResumable.pauseAsync();
      }
    },
    cancel: async () => {
      _isPaused = false;
      if (_downloadResumable) {
        try { await _downloadResumable.cancelAsync(); } catch (_) {}
        _downloadResumable = null;
      }
      _bytesWritten = 0;
      await cleanupApkFiles();
    },
  };
};

export const resumeDownload = ({ onProgress, onVerifying, onSuccess, onError, expectedChecksum }) => {
  // ✅ FIX: fall back to _apkUrl instead of empty string
  if (!_downloadResumable) {
    console.warn('[DownloadManager] No resumable session — restarting download from scratch');
    return startDownload({ apkUrl: _apkUrl, expectedChecksum, onProgress, onVerifying, onSuccess, onError });
  }
  _isPaused = false;

  const run = async () => {
    try {
      const result = await _downloadResumable.resumeAsync();
      if (!result) return;
      onVerifying?.();
      const { valid, skipped } = await verifyApkChecksum(result.uri, expectedChecksum);
      if (!valid && !skipped) {
        await cleanupApkFiles();
        onError?.(new Error('Verification failed.'));
        return;
      }
      _bytesWritten = 0;
      onSuccess?.(result.uri);
    } catch (err) {
      onError?.(err);
    }
  };

  run();

  return {
    pause: async () => { _isPaused = true; await _downloadResumable?.pauseAsync(); },
    cancel: async () => { _bytesWritten = 0; _downloadResumable = null; await cleanupApkFiles(); },
  };
};