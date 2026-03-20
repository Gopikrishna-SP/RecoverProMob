// Uses expo-crypto for SHA-256 — works in Expo Go
import * as FileSystem from 'expo-file-system/legacy';
import * as Crypto from 'expo-crypto';

export const computeFileHash = async (fileUri) => {
  if (!fileUri) throw new Error('File URI required');
  const info = await FileSystem.getInfoAsync(fileUri);
  if (!info.exists) throw new Error(`File not found: ${fileUri}`);

  // Read file as base64
  const base64 = await FileSystem.readAsStringAsync(fileUri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  // ✅ FIX: Decode base64 → binary string before hashing
  // This ensures the hash matches the server-side hash of the raw binary file
  const binaryStr = atob(base64);

  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    binaryStr
  );
  return hash.toLowerCase();
};

export const verifyApkChecksum = async (fileUri, expectedChecksum) => {
  if (!expectedChecksum) {
    console.warn('[ChecksumUtils] No checksum — skipping verification');
    return { valid: true, skipped: true };
  }
  try {
    const computed = await computeFileHash(fileUri);
    const expected = expectedChecksum.toLowerCase().trim();
    const valid = computed === expected;
    if (!valid) console.error(`[ChecksumUtils] Mismatch! Expected: ${expected} Computed: ${computed}`);
    return { valid, computed, expected, skipped: false };
  } catch (err) {
    console.error('[ChecksumUtils] Error during verification:', err.message);
    return { valid: false, skipped: false, error: err.message };
  }
};