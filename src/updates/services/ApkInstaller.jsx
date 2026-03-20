import * as IntentLauncher from 'expo-intent-launcher';
import * as FileSystem from 'expo-file-system/legacy';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

// ✅ FIX: Open the real Android "Install unknown apps" permission screen for this app
export const openInstallPermissionSettings = async () => {
  if (Platform.OS !== 'android') return;
  const pkg = Application.applicationId;
  await IntentLauncher.startActivityAsync(
    'android.settings.MANAGE_UNKNOWN_APP_SOURCES',
    { data: `package:${pkg}` }
  );
};

// There's no direct Expo JS API for PackageManager.canRequestPackageInstalls().
// Always return false so triggerInstall always verifies permission via settings prompt.
export const canInstallUnknownApps = async () => false;

export const installApk = async (apkUri) => {
  if (Platform.OS !== 'android') throw new Error('Android only');
  if (!apkUri) throw new Error('APK URI is missing — download may not have completed');

  // ✅ FIX: Verify the APK file actually exists before launching the intent
  const info = await FileSystem.getInfoAsync(apkUri);
  if (!info.exists) {
    throw new Error(`APK file not found at: ${apkUri}. Please try downloading again.`);
  }

  // ✅ FIX: Convert file:// → content:// URI (required on Android 7+ via FileProvider)
  const contentUri = await FileSystem.getContentUriAsync(apkUri);
  if (!contentUri) throw new Error('Failed to get content URI — cannot launch installer');

  console.log('[ApkInstaller] Launching install intent for:', contentUri);

  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: contentUri,
    flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
    type: 'application/vnd.android.package-archive',
  });
};