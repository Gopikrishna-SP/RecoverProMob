import React from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F8FB',
  },

  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15,23,42,0.06)',
  },

  searchBarSkeleton: {
    height: 48,
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
    marginBottom: 12,
  },

  statsBarContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },

  statCard: {
    height: 120,
    backgroundColor: '#E2E8F0',
    borderRadius: 18,
    marginBottom: 12,
  },

  tableContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },

  tableCardSkeleton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },

  tableRowSkeleton: {
    flexDirection: 'row',
    height: 52,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15,23,42,0.05)',
    paddingHorizontal: 16,
    alignItems: 'center',
  },

  cellSkeleton: {
    flex: 1,
    height: 16,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    marginRight: 8,
  },

  skeletonShimmer: {
    opacity: 0.5,
  },

  centerLoader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

/**
 * 🎨 Skeleton Loader for Table Loading
 * Shows skeleton placeholders while data loads
 */
export function SkeletonTableLoader() {
  return (
    <View style={styles.container}>
      {/* Header Skeleton */}
      <View style={styles.header}>
        <View style={styles.searchBarSkeleton} />
      </View>

      {/* Stats Bar Skeleton */}
      <View style={styles.statsBarContainer}>
        <View style={styles.statCard} />
      </View>

      {/* Table Skeleton */}
      <View style={styles.tableContainer}>
        <View style={styles.tableCardSkeleton}>
          {/* Header */}
          <View style={[styles.tableRowSkeleton, { backgroundColor: '#F9FAFB' }]}>
            <View style={styles.cellSkeleton} />
            <View style={styles.cellSkeleton} />
            <View style={styles.cellSkeleton} />
          </View>

          {/* Rows */}
          {[1, 2, 3, 4, 5].map((index) => (
            <View key={index} style={styles.tableRowSkeleton}>
              <View style={styles.cellSkeleton} />
              <View style={styles.cellSkeleton} />
              <View style={styles.cellSkeleton} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/**
 * 🔄 Simple Loading Screen with Spinner
 * Minimal, clean loading state
 */
export function SimpleLoadingScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.centerLoader}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    </View>
  );
}

export default SkeletonTableLoader;