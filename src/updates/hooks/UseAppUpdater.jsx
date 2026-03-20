import { useCallback, useEffect, useRef, useState } from 'react';
import { checkForUpdate } from '../services/UpdateService';
import {
  cleanupApkFiles, getApkDestUri, resetDownloadState,
  resumeDownload as resumeDownloadService, startDownload,
} from '../services/DownloadManager';
import { installApk, canInstallUnknownApps, openInstallPermissionSettings } from '../services/ApkInstaller'; // ✅ all three now actually implemented
import { formatBytes, estimateTimeRemaining, formatTimeRemaining } from '../utils/VersionUtils';

const INITIAL_DOWNLOAD_STATE = {
  phase: 'idle', bytesWritten: 0, contentLength: 0,
  percent: 0, speed: '', timeRemaining: null, error: null, localPath: null,
};

export const useAppUpdater = () => {
  const [updateStatus, setUpdateStatus] = useState('idle');
  const [manifest, setManifest] = useState(null);
  const [currentVersion, setCurrentVersion] = useState(null);
  const [downloadState, setDownloadState] = useState(INITIAL_DOWNLOAD_STATE);
  const [visible, setVisible] = useState(false);

  const sessionDismissed = useRef(false);
  const downloadControls = useRef(null);
  const speedTracker = useRef({ lastBytes: 0, lastTime: Date.now() });
  const downloadStartTime = useRef(null);

  const checkUpdate = useCallback(async () => {
    setUpdateStatus('checking');
    try {
      await cleanupApkFiles();
      resetDownloadState();
      const result = await checkForUpdate();
      setCurrentVersion(result.currentVersion);
      if (result.status === 'force_update') {
        setManifest(result.manifest); setUpdateStatus('force_update'); setVisible(true); return;
      }
      if (result.status === 'optional_update' && !sessionDismissed.current) {
        setManifest(result.manifest); setUpdateStatus('optional_update'); setVisible(true); return;
      }
      setUpdateStatus('up_to_date');
    } catch (err) {
      console.error('[useAppUpdater]', err);
      setUpdateStatus('up_to_date');
    }
  }, []);

  useEffect(() => { checkUpdate(); }, [checkUpdate]);

  const startUpdate = useCallback(() => {
    if (!manifest?.apkUrl) return;
    downloadStartTime.current = Date.now();
    speedTracker.current = { lastBytes: 0, lastTime: Date.now() };
    setDownloadState({ ...INITIAL_DOWNLOAD_STATE, phase: 'downloading' });

    downloadControls.current = startDownload({
      apkUrl: manifest.apkUrl,
      expectedChecksum: manifest.apkChecksum,
      onProgress: ({ bytesWritten, contentLength, percent }) => {
        const now = Date.now();
        const elapsed = (now - speedTracker.current.lastTime) / 1000;
        const speed = elapsed > 0 ? (bytesWritten - speedTracker.current.lastBytes) / elapsed : 0;
        speedTracker.current = { lastBytes: bytesWritten, lastTime: now };
        const tr = estimateTimeRemaining(bytesWritten, contentLength, downloadStartTime.current);
        setDownloadState({ phase: 'downloading', bytesWritten, contentLength, percent,
          speed: speed > 0 ? `${formatBytes(speed)}/s` : '',
          timeRemaining: formatTimeRemaining(tr), error: null, localPath: null });
      },
      onVerifying: () => setDownloadState((p) => ({ ...p, phase: 'verifying' })),
      onSuccess: (localPath) => setDownloadState((p) => ({ ...p, phase: 'ready_to_install', localPath, percent: 1 })),
      onError: (err) => setDownloadState((p) => ({ ...p, phase: 'error', error: err.message || 'Download failed.' })),
    });
  }, [manifest]);

  const pauseDownload = useCallback(async () => {
    await downloadControls.current?.pause();
    setDownloadState((p) => ({ ...p, phase: 'paused' }));
  }, []);

  const resumeDownload = useCallback(() => {
    if (!manifest?.apkUrl) return;
    setDownloadState((p) => ({ ...p, phase: 'downloading', error: null }));
    downloadControls.current = resumeDownloadService({
      expectedChecksum: manifest.apkChecksum,
      onProgress: ({ bytesWritten, contentLength, percent }) =>
        setDownloadState((p) => ({ ...p, phase: 'downloading', bytesWritten, contentLength, percent })),
      onVerifying: () => setDownloadState((p) => ({ ...p, phase: 'verifying' })),
      onSuccess: (localPath) => setDownloadState((p) => ({ ...p, phase: 'ready_to_install', localPath, percent: 1 })),
      onError: (err) => setDownloadState((p) => ({ ...p, phase: 'error', error: err.message })),
    });
  }, [manifest]);

  const cancelDownload = useCallback(async () => {
    await downloadControls.current?.cancel();
    downloadControls.current = null;
    setDownloadState(INITIAL_DOWNLOAD_STATE);
  }, []);

  const triggerInstall = useCallback(async () => {
    try {
      const apkPath = downloadState.localPath || getApkDestUri();
      console.log('[triggerInstall] Attempting install from:', apkPath);
      await installApk(apkPath);
      // Do NOT reset state after intent fires.
      // If app is still running, user cancelled the dialog — keep 'ready_to_install'
      // so they can retry without re-downloading. If install succeeded, Android
      // kills and restarts the app automatically.
    } catch (err) {
      console.error('[triggerInstall] Error:', err.message);
      // If the error mentions permission, guide user to settings
      if (err.message?.toLowerCase().includes('permission') || err.message?.toLowerCase().includes('unknown')) {
        await openInstallPermissionSettings();
      } else {
        setDownloadState((p) => ({ ...p, phase: 'error', error: `Install failed: ${err.message}` }));
      }
    }
  }, [downloadState.localPath]);

  const dismissUpdate = useCallback(() => {
    if (updateStatus === 'force_update') return;
    sessionDismissed.current = true;
    setVisible(false);
    downloadControls.current?.cancel();
    setDownloadState(INITIAL_DOWNLOAD_STATE);
    resetDownloadState();
  }, [updateStatus]);

  const retryDownload = useCallback(async () => {
    await cleanupApkFiles();
    resetDownloadState();
    setDownloadState(INITIAL_DOWNLOAD_STATE);
    startUpdate();
  }, [startUpdate]);

  return {
    updateStatus, downloadState, manifest, currentVersion, visible,
    apkSizeFormatted: manifest?.apkSize ? formatBytes(manifest.apkSize) : null,
    checkUpdate, startUpdate, pauseDownload, resumeDownload,
    cancelDownload, triggerInstall, dismissUpdate, retryDownload,
  };
};