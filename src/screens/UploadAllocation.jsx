import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  PixelRatio,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { allocationService } from '../context/Api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BASE_WIDTH = 375;

const scale = (size) => (SCREEN_WIDTH / BASE_WIDTH) * size;
const normalize = (size) => Math.round(PixelRatio.roundToNearestPixel(scale(size)));
const spacing = (multiplier) => normalize(8 * multiplier);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(2),
  },
  header: {
    marginBottom: spacing(3),
  },
  headerTitle: {
    fontSize: normalize(28),
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: spacing(1),
  },
  headerSubtitle: {
    fontSize: normalize(14),
    color: '#64748b',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(12),
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: spacing(3),
    marginBottom: spacing(2),
  },
  sectionTitle: {
    fontSize: normalize(16),
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: spacing(1.5),
  },
  sectionText: {
    fontSize: normalize(13),
    color: '#64748b',
    marginBottom: spacing(1.5),
  },
  templateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(2),
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: normalize(8),
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: spacing(1),
  },
  templateButtonText: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#059669',
  },
  uploadZone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#bfdbfe',
    borderRadius: normalize(12),
    paddingVertical: spacing(4),
    paddingHorizontal: spacing(2),
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    marginBottom: spacing(2),
  },
  uploadZoneActive: {
    borderColor: '#2563eb',
    backgroundColor: '#dbeafe',
  },
  uploadIcon: {
    width: normalize(64),
    height: normalize(64),
    borderRadius: normalize(12),
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(2),
  },
  uploadText: {
    alignItems: 'center',
  },
  uploadTextTitle: {
    fontSize: normalize(18),
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: spacing(1),
  },
  uploadTextSubtitle: {
    fontSize: normalize(14),
    color: '#64748b',
    marginBottom: spacing(0.5),
  },
  uploadHint: {
    fontSize: normalize(12),
    color: '#94a3b8',
    marginTop: spacing(1.5),
  },
  uploadButton: {
    paddingVertical: spacing(1.25),
    paddingHorizontal: spacing(3),
    backgroundColor: '#3b82f6',
    borderRadius: normalize(8),
    marginTop: spacing(2),
  },
  uploadButtonText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#ffffff',
  },
  fileList: {
    marginTop: spacing(2),
  },
  fileListTitle: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: spacing(1.5),
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: normalize(8),
    paddingHorizontal: spacing(2),
    paddingVertical: spacing(1.5),
    marginBottom: spacing(1),
  },
  fileItemActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing(1.5),
  },
  fileIconContainer: {
    width: normalize(32),
    height: normalize(32),
    borderRadius: normalize(6),
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#0f172a',
  },
  fileSize: {
    fontSize: normalize(11),
    color: '#94a3b8',
    marginTop: 2,
  },
  removeButton: {
    padding: spacing(1),
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing(2),
    marginBottom: spacing(2),
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: normalize(12),
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(1.5),
    alignItems: 'center',
  },
  statCardActive: {
    borderColor: '#2563eb',
    backgroundColor: '#f1f5f9',
  },
  statLabel: {
    fontSize: normalize(12),
    fontWeight: '600',
    color: '#64748b',
    marginBottom: spacing(1),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: normalize(24),
    fontWeight: '700',
    color: '#0f172a',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing(1.5),
    marginBottom: spacing(2),
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing(1.5),
    borderRadius: normalize(8),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: spacing(1),
  },
  buttonPrimary: {
    backgroundColor: '#3b82f6',
  },
  buttonPrimaryText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#ffffff',
  },
  buttonSecondary: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  buttonSecondaryText: {
    fontSize: normalize(13),
    fontWeight: '600',
    color: '#2563eb',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    borderRadius: normalize(16),
    paddingVertical: spacing(4),
    paddingHorizontal: spacing(4),
    alignItems: 'center',
    width: '80%',
    maxWidth: normalize(300),
  },
  spinner: {
    width: normalize(60),
    height: normalize(60),
    borderRadius: normalize(30),
    borderWidth: 4,
    borderColor: '#e5e7eb',
    borderTopColor: '#2563eb',
    marginBottom: spacing(3),
  },
  loadingText: {
    fontSize: normalize(18),
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: spacing(1),
  },
  loadingSubtext: {
    fontSize: normalize(13),
    color: '#64748b',
    textAlign: 'center',
  },
  iconBlue: {
    color: '#2563eb',
  },
  iconGreen: {
    color: '#10b981',
  },
  iconOrange: {
    color: '#f97316',
  },
});

export default function UploadAllocation() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const pickFiles = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
        multiple: true,
      });

      if (!result.canceled) {
        const newFiles = result.assets.map(asset => ({
          name: asset.name,
          size: asset.size || 0,
          uri: asset.uri,
          mimeType: asset.mimeType,
        }));
        setFiles([...files, ...newFiles]);
      }
    } catch (error) {
      console.error('Error picking files:', error);
      Alert.alert('Error', 'Failed to pick files');
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      Alert.alert('No Files', 'Please select files to upload');
      return;
    }

    setUploading(true);
    try {
      let successCount = 0;
      let failureCount = 0;

      for (let file of files) {
        try {
          const formData = new FormData();
          formData.append('file', {
            uri: file.uri,
            type: file.mimeType,
            name: file.name,
          });

          const response = await allocationService.uploadFile(formData);
          successCount++;
          console.log(`✅ Upload successful for ${file.name}`);
        } catch (error) {
          failureCount++;
          const errorMsg = error.response?.data?.message || error.message;
          console.error(`❌ Upload failed for ${file.name}: ${errorMsg}`);
        }
      }

      if (failureCount === 0) {
        Alert.alert('Success', `✅ All ${successCount} file(s) uploaded successfully!`);
        setFiles([]);
      } else {
        Alert.alert(
          'Partial Upload',
          `✅ ${successCount} file(s) uploaded\n❌ ${failureCount} file(s) failed`
        );
        // Remove successful files from list
        setFiles(files.filter((_, index) => index >= successCount));
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Error', 'Something went wrong while uploading. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    Alert.alert(
      'Download Template',
      'Template download functionality will be implemented soon.'
    );
  };

  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const isReady = files.length > 0;

  return (
    <View style={styles.container}>
      {uploading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <View style={[styles.spinner, { borderTopColor: '#2563eb' }]} />
            <Text style={styles.loadingText}>Uploading Files</Text>
            <Text style={styles.loadingSubtext}>
              Please wait while your files are being processed...
            </Text>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Upload Allocations</Text>
          <Text style={styles.headerSubtitle}>
            Upload loan allocation data via CSV or Excel file
          </Text>
        </View>

        {/* Template Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Need a template?</Text>
          <Text style={styles.sectionText}>
            Download the template to understand the required format for allocation uploads.
          </Text>
          <TouchableOpacity
            style={styles.templateButton}
            onPress={handleDownloadTemplate}
            activeOpacity={0.7}
          >
            <Icon name="download-circle" size={14} color="#059669" />
            <Text style={styles.templateButtonText}>Download Template</Text>
          </TouchableOpacity>
        </View>

        {/* Upload Section */}
        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.uploadZone, uploading && styles.buttonDisabled]}
            onPress={pickFiles}
            disabled={uploading}
            activeOpacity={0.8}
          >
            <View style={styles.uploadIcon}>
              <Icon name="cloud-upload" size={32} color="#ffffff" />
            </View>
            <View style={styles.uploadText}>
              <Text style={styles.uploadTextTitle}>Drag and drop your files</Text>
              <Text style={styles.uploadTextSubtitle}>
                or click to select files from your computer
              </Text>
              <Text style={styles.uploadHint}>
                Supported formats: CSV, XLSX, XLS (Max 10MB per file)
              </Text>
            </View>
            <TouchableOpacity
              style={styles.uploadButton}
              onPress={pickFiles}
              activeOpacity={0.8}
            >
              <Text style={styles.uploadButtonText}>Choose Files</Text>
            </TouchableOpacity>
          </TouchableOpacity>

          {/* File List */}
          {files.length > 0 && (
            <View style={styles.fileList}>
              <Text style={styles.fileListTitle}>
                Selected Files ({files.length})
              </Text>
              <FlatList
                scrollEnabled={false}
                data={files}
                keyExtractor={(_, index) => index.toString()}
                renderItem={({ item, index }) => (
                  <View style={[styles.fileItem, { borderColor: '#2563eb' }]}>
                    <View style={styles.fileInfo}>
                      <View style={styles.fileIconContainer}>
                        <Icon name="file-document" size={16} color="#2563eb" />
                      </View>
                      <View style={styles.fileDetails}>
                        <Text style={styles.fileName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        <Text style={styles.fileSize}>
                          {formatFileSize(item.size)}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeFile(index)}
                      activeOpacity={0.7}
                    >
                      <Icon name="close" size={16} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                )}
              />
            </View>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, isReady && styles.statCardActive]}>
            <Text style={styles.statLabel}>Total Files</Text>
            <Text style={styles.statValue}>{files.length}</Text>
          </View>
          <View style={[styles.statCard, isReady && styles.statCardActive]}>
            <Text style={styles.statLabel}>Total Size</Text>
            <Text style={styles.statValue} numberOfLines={1}>
              {formatFileSize(totalSize)}
            </Text>
          </View>
          <View style={[styles.statCard, isReady && styles.statCardActive]}>
            <Text style={styles.statLabel}>Status</Text>
            <Text style={[styles.statValue, isReady ? styles.iconGreen : styles.iconOrange]}>
              {isReady ? '✓' : '○'}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.buttonPrimary,
              !isReady && styles.buttonDisabled,
            ]}
            onPress={handleUpload}
            disabled={!isReady || uploading}
            activeOpacity={0.8}
          >
            <Icon name="cloud-upload" size={16} color="#ffffff" />
            <Text style={styles.buttonPrimaryText}>
              Upload {files.length > 0 ? `(${files.length})` : 'Files'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.buttonSecondary,
              !isReady && styles.buttonDisabled,
            ]}
            onPress={() => setFiles([])}
            disabled={!isReady || uploading}
            activeOpacity={0.8}
          >
            <Icon name="trash-2" size={16} color="#2563eb" />
            <Text style={styles.buttonSecondaryText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}