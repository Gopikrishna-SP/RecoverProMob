import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator, Animated, BackHandler, Modal,
  Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';

const C = {
  primary: '#1D4ED8', primaryLight: '#DBEAFE', accent: '#059669',
  danger: '#DC2626', dangerLight: '#FEE2E2', surface: '#FFFFFF',
  background: '#F8FAFC', text: '#0F172A', textMuted: '#64748B',
  textLight: '#94A3B8', border: '#E2E8F0', progressFill: '#2563EB',
};

const formatMB = (bytes) => {
  if (!bytes) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
};

const UpdateModal = ({ updater }) => {
  const {
    updateStatus, downloadState, manifest, currentVersion, visible, apkSizeFormatted,
    startUpdate, pauseDownload, resumeDownload, cancelDownload,
    triggerInstall, dismissUpdate, retryDownload,
  } = updater;

  const isForce = updateStatus === 'force_update';
  const { phase, percent, bytesWritten, contentLength, speed, timeRemaining, error } = downloadState;

  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progressAnim, { toValue: percent, duration: 300, useNativeDriver: false }).start();
  }, [percent]);

  useEffect(() => {
    if (!visible || !isForce) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [visible, isForce]);

  if (!visible) return null;

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const renderBody = () => {
    if (phase === 'verifying') return (
      <View style={styles.row}>
        <ActivityIndicator size="small" color={C.primary} />
        <Text style={styles.textMuted}>  Verifying download integrity…</Text>
      </View>
    );
    if (phase === 'error') return (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>⚠️  {error}</Text>
      </View>
    );
    if (phase === 'downloading' || phase === 'paused') return (
      <View style={{ gap: 8 }}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <View style={styles.row}>
          <Text style={styles.percent}>{Math.round(percent * 100)}%</Text>
          <Text style={styles.textMuted}>{formatMB(bytesWritten)}{contentLength ? ` / ${formatMB(contentLength)}` : ''}</Text>
        </View>
        {(speed || timeRemaining) && (
          <View style={styles.row}>
            {speed ? <Text style={styles.textLight}>{speed}</Text> : null}
            {timeRemaining ? <Text style={styles.textLight}>{timeRemaining}</Text> : null}
          </View>
        )}
      </View>
    );
    if (phase === 'ready_to_install') return (
      <View style={styles.row}>
        <Text style={{ fontSize: 20 }}>✅</Text>
        <Text style={[styles.textMuted, { color: C.accent }]}>  Download complete. Ready to install.</Text>
      </View>
    );
    return (
      <View style={{ gap: 8 }}>
        {manifest?.releaseNotes?.length > 0 && (
          <>
            <Text style={styles.notesTitle}>WHAT'S NEW</Text>
            <ScrollView style={{ maxHeight: 120 }} showsVerticalScrollIndicator={false}>
              {manifest.releaseNotes.map((note, i) => (
                <View key={i} style={styles.row}>
                  <View style={styles.dot} />
                  <Text style={styles.noteText}>{note}</Text>
                </View>
              ))}
            </ScrollView>
          </>
        )}
        {apkSizeFormatted && <Text style={styles.textLight}>Download size: {apkSizeFormatted}</Text>}
      </View>
    );
  };

  const renderActions = () => {
    if (phase === 'verifying') return <View style={[styles.btn, styles.btnDisabled]}><Text style={styles.btnTextDisabled}>Verifying…</Text></View>;
    if (phase === 'error') return (
      <View style={{ gap: 10 }}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={retryDownload}><Text style={styles.btnTextLight}>Retry</Text></TouchableOpacity>
        {!isForce && <TouchableOpacity style={styles.btnGhost} onPress={dismissUpdate}><Text style={styles.btnGhostText}>Later</Text></TouchableOpacity>}
      </View>
    );
    if (phase === 'ready_to_install') return <TouchableOpacity style={[styles.btn, styles.btnSuccess]} onPress={triggerInstall}><Text style={styles.btnTextLight}>Install Now</Text></TouchableOpacity>;
    if (phase === 'downloading') return (
      <View style={{ gap: 10 }}>
        <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={pauseDownload}><Text style={styles.btnTextPrimary}>Pause</Text></TouchableOpacity>
        {!isForce && <TouchableOpacity style={styles.btnGhost} onPress={async () => { await cancelDownload(); dismissUpdate(); }}><Text style={[styles.btnGhostText, { color: C.danger }]}>Cancel</Text></TouchableOpacity>}
      </View>
    );
    if (phase === 'paused') return (
      <View style={{ gap: 10 }}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={resumeDownload}><Text style={styles.btnTextLight}>Resume</Text></TouchableOpacity>
        <TouchableOpacity style={styles.btnGhost} onPress={async () => { await cancelDownload(); if (!isForce) dismissUpdate(); }}><Text style={[styles.btnGhostText, { color: C.danger }]}>Cancel</Text></TouchableOpacity>
      </View>
    );
    return (
      <View style={{ gap: 10 }}>
        <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={startUpdate}>
          <Text style={styles.btnTextLight}>{apkSizeFormatted ? `Download (${apkSizeFormatted})` : 'Download Update'}</Text>
        </TouchableOpacity>
        {!isForce && <TouchableOpacity style={styles.btnGhost} onPress={dismissUpdate}><Text style={styles.btnGhostText}>Not now</Text></TouchableOpacity>}
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={isForce ? undefined : dismissUpdate}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconBadge, isForce && { backgroundColor: C.dangerLight }]}>
              <Text style={{ fontSize: 26 }}>{isForce ? '⚡' : '🚀'}</Text>
            </View>
            <Text style={styles.title}>{isForce ? 'Required Update' : 'Update Available'}</Text>
            <Text style={styles.versionBadge}>{currentVersion} → {manifest?.latestVersion}</Text>
            {isForce && <View style={styles.forceWarning}><Text style={styles.forceWarningText}>This update is required to continue.</Text></View>}
          </View>
          {/* Body */}
          <View style={styles.body}>{renderBody()}</View>
          {/* Actions */}
          <View style={styles.actions}>{renderActions()}</View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: Platform.OS === 'android' ? 24 : 40, elevation: 20 },
  header: { alignItems: 'center', paddingTop: 28, paddingHorizontal: 24, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: C.border },
  iconBadge: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700', color: C.text, letterSpacing: -0.3, marginBottom: 6 },
  versionBadge: { fontSize: 13, color: C.textMuted, fontWeight: '500', backgroundColor: C.background, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20, overflow: 'hidden' },
  forceWarning: { marginTop: 12, backgroundColor: C.dangerLight, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, width: '100%' },
  forceWarningText: { fontSize: 13, color: C.danger, textAlign: 'center', fontWeight: '500' },
  body: { paddingHorizontal: 24, paddingVertical: 20, minHeight: 80 },
  actions: { paddingHorizontal: 24, paddingBottom: 8 },
  notesTitle: { fontSize: 11, fontWeight: '700', color: C.textMuted, letterSpacing: 0.8, marginBottom: 6 },
  noteText: { flex: 1, fontSize: 14, color: C.text, lineHeight: 20 },
  progressTrack: { height: 8, backgroundColor: '#EFF6FF', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.progressFill, borderRadius: 4 },
  percent: { fontSize: 22, fontWeight: '700', color: C.primary, letterSpacing: -0.5 },
  errorBox: { backgroundColor: C.dangerLight, padding: 12, borderRadius: 10 },
  errorText: { fontSize: 13, color: C.danger, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.primary, marginRight: 8, marginTop: 2, flexShrink: 0 },
  textMuted: { fontSize: 14, color: C.textMuted },
  textLight: { fontSize: 12, color: C.textLight },
  btn: { height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 0 },
  btnPrimary: { backgroundColor: C.primary },
  btnSuccess: { backgroundColor: C.accent },
  btnOutline: { borderWidth: 1.5, borderColor: C.primary },
  btnDisabled: { backgroundColor: C.border },
  btnTextLight: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  btnTextPrimary: { fontSize: 15, fontWeight: '600', color: C.primary },
  btnTextDisabled: { fontSize: 15, color: C.textLight },
  btnGhost: { height: 38, alignItems: 'center', justifyContent: 'center' },
  btnGhostText: { fontSize: 14, color: C.textMuted, fontWeight: '500' },
});

export default UpdateModal;