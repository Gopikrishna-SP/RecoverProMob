export function isVersionGreater(serverVersion, localVersion) {
  const sv = serverVersion.split('.').map(Number);
  const lv = localVersion.split('.').map(Number);
  for (let i = 0; i < Math.max(sv.length, lv.length); i++) {
    const s = sv[i] || 0;
    const l = lv[i] || 0;
    if (s > l) return true;
    if (s < l) return false;
  }
  return false;
}
