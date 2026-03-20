// Uses expo-device and expo-application — works in Expo Go
import * as Application from 'expo-application';
import { isForceUpdateRequired, isUpdateAvailable } from '../utils/VersionUtils';

// ← Your backend endpoint
const VERSION_JSON_URL = 'https://recoverpro-releases.s3.ap-south-1.amazonaws.com/app/version.json';
const FETCH_TIMEOUT_MS = 10_000;

const fetchVersionManifest = async () => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(VERSION_JSON_URL, {
      method: 'GET',
      headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const manifest = await response.json();
    for (const field of ['latestVersion', 'minimumSupportedVersion', 'apkUrl']) {
      if (!manifest[field]) throw new Error(`Missing field: "${field}"`);
    }
    return manifest;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const checkForUpdate = async () => {
  let currentVersion = 'unknown';
  try {
    // expo-application replaces react-native-device-info
    currentVersion = Application.nativeApplicationVersion ?? '1.0.0';
    const manifest = await fetchVersionManifest();

    if (isForceUpdateRequired(currentVersion, manifest.minimumSupportedVersion)) {
      return { status: 'force_update', currentVersion, manifest, error: null };
    }
    if (manifest.mandatory && isUpdateAvailable(currentVersion, manifest.latestVersion)) {
      return { status: 'force_update', currentVersion, manifest, error: null };
    }
    if (isUpdateAvailable(currentVersion, manifest.latestVersion)) {
      return { status: 'optional_update', currentVersion, manifest, error: null };
    }
    return { status: 'up_to_date', currentVersion, manifest, error: null };
  } catch (err) {
    return {
      status: 'up_to_date', currentVersion, manifest: null,
      error: err.name === 'AbortError' ? 'Version check timed out' : err.message,
    };
  }
};