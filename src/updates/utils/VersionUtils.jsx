export const parseVersion = (version) => {
  if (!version || typeof version !== 'string') throw new Error(`Invalid version: "${version}"`);
  const parts = version.trim().replace(/^v/, '').split('.').map(Number);
  if (parts.some(isNaN)) throw new Error(`Invalid version: "${version}"`);
  return { major: parts[0] ?? 0, minor: parts[1] ?? 0, patch: parts[2] ?? 0 };
};

export const compareVersions = (v1, v2) => {
  const a = parseVersion(v1);
  const b = parseVersion(v2);
  if (a.major !== b.major) return a.major < b.major ? -1 : 1;
  if (a.minor !== b.minor) return a.minor < b.minor ? -1 : 1;
  if (a.patch !== b.patch) return a.patch < b.patch ? -1 : 1;
  return 0;
};

export const isUpdateAvailable = (current, latest) => compareVersions(current, latest) < 0;
export const isForceUpdateRequired = (current, minimum) => compareVersions(current, minimum) < 0;

export const formatBytes = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
};

export const estimateTimeRemaining = (bytesDownloaded, totalBytes, startTimeMs) => {
  if (!bytesDownloaded || !totalBytes || !startTimeMs) return null;
  const elapsed = (Date.now() - startTimeMs) / 1000;
  const speed = bytesDownloaded / elapsed;
  const remaining = totalBytes - bytesDownloaded;
  return speed > 0 ? Math.round(remaining / speed) : null;
};

export const formatTimeRemaining = (seconds) => {
  if (!seconds || seconds <= 0) return null;
  if (seconds < 60) return `${seconds}s remaining`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s remaining` : `${m}m remaining`;
};