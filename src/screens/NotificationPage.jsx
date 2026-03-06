import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('screen');
const BASE_WIDTH = 375;

const getDeviceWidth = () => Math.min(SCREEN_WIDTH, SCREEN_HEIGHT);
const scale = (size) => (getDeviceWidth() / BASE_WIDTH) * size;
const normalize = (size) => Math.round(scale(size));

export default function NotificationPage({ navigation }) {
  const { apiClient } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [apiClient]);

  // Setup header without close button
  useEffect(() => {
    if (navigation) {
      navigation.setOptions({
        headerTitle: '',
        headerTitleAlign: 'center',
        headerLeft: () => null,
      });
    }
  }, [navigation]);

  const fetchNotifications = async () => {
    try {
      setError(null);
      
      // Fetch notifications and unread count in parallel
      const [notifResponse, countResponse] = await Promise.all([
        apiClient.get('/notifications/me'),
        apiClient.get('/notifications/me/unread-count'),
      ]);

      const notifs = (notifResponse.data || []).map((item, index) => ({
        id: item.id?.toString() || `notif-${index}`,
        title: item.title || 'Notification',
        message: item.message || item.description || '',
        type: item.type || 'info',
        createdAt: item.createdAt || new Date().toISOString(),
        read: item.read || false,
      }));

      setNotifications(notifs);
      
      // IMPROVED: Better handling of unread count response
      // Try multiple response patterns to handle different API formats
      let count = 0;
      if (typeof countResponse.data === 'number') {
        count = countResponse.data;
      } else if (typeof countResponse.data?.unreadCount === 'number') {
        count = countResponse.data.unreadCount;
      } else if (typeof countResponse.data?.count === 'number') {
        count = countResponse.data.count;
      }
      
      setUnreadCount(Math.max(0, count));
      
    } catch (err) {
      console.error('Error fetching notifications:', err);

      let errorMsg = 'Failed to load notifications';
      if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }

      setError(errorMsg);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const markAsRead = async (notificationId) => {
    try {
      // IMPROVED: Wait for API success before updating UI
      await apiClient.patch(`/notifications/me/read/${notificationId}`);

      // Update UI only after successful API call
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
      );

      // Decrement unread count with bounds checking
      setUnreadCount((prev) => Math.max(0, prev - 1));
      
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      // IMPROVED: Wait for API success before updating UI
      await apiClient.patch('/notifications/me/read-all');

      // Update UI only after successful API call
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
      
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const getIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'success':
        return 'check-circle';
      case 'error':
        return 'alert-circle';
      case 'warning':
        return 'alert-triangle';
      case 'info':
      default:
        return 'information-outline';
    }
  };

  const getIconColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'success':
        return '#16a34a';
      case 'error':
        return '#dc2626';
      case 'warning':
        return '#ea580c';
      case 'info':
      default:
        return '#2563eb';
    }
  };

  const getBackgroundColor = (type, read) => {
    if (read) return '#ffffff';

    switch (type?.toLowerCase()) {
      case 'success':
        return '#f0fdf4';
      case 'error':
        return '#fef2f2';
      case 'warning':
        return '#fffbeb';
      case 'info':
      default:
        return '#f0f9ff';
    }
  };

  const getBorderColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'success':
        return '#dcfce7';
      case 'error':
        return '#fee2e2';
      case 'warning':
        return '#fef3c7';
      case 'info':
      default:
        return '#dbeafe';
    }
  };

  const NotificationCard = ({ notification }) => (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: getBackgroundColor(notification.type, notification.read),
          borderColor: getBorderColor(notification.type),
        },
      ]}
      onPress={() => !notification.read && markAsRead(notification.id)}
      activeOpacity={0.7}
    >
      <View style={styles.cardContent}>
        <View 
          style={[
            styles.iconContainer, 
            { backgroundColor: `${getIconColor(notification.type)}15` }
          ]}
        >
          <MaterialCommunityIcons
            name={getIcon(notification.type)}
            size={normalize(20)}
            color={getIconColor(notification.type)}
          />
        </View>

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              { fontWeight: notification.read ? '500' : '600' },
            ]}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
          <Text style={styles.message} numberOfLines={2}>
            {notification.message}
          </Text>
          <Text style={styles.timestamp}>
            {new Date(notification.createdAt).toLocaleDateString('en-IN', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>

        {!notification.read && <View style={styles.unreadDot} />}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Loading Notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Error Alert */}
      {error && (
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={18} color="#dc2626" />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Notifications List */}
      <FlatList
        data={notifications}
        renderItem={({ item }) => <NotificationCard notification={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="bell-off" size={48} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtext}>You're all caught up!</Text>
          </View>
        }
        scrollIndicatorInsets={{ right: 1 }}
      />

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        {notifications.some((n) => !n.read) && (
          <TouchableOpacity 
            style={styles.markAllBtn} 
            onPress={markAllAsRead} 
            activeOpacity={0.75}
          >
            <MaterialCommunityIcons name="check-all" size={normalize(18)} color="#ffffff" />
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={styles.closeBtn} 
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <Text style={styles.closeText}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: normalize(16),
    fontSize: normalize(14),
    color: '#64748b',
    fontWeight: '500',
  },
  errorContainer: {
    marginHorizontal: normalize(16),
    marginTop: normalize(12),
    marginBottom: normalize(8),
    paddingHorizontal: normalize(14),
    paddingVertical: normalize(12),
    backgroundColor: '#fef2f2',
    borderRadius: normalize(12),
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 3,
    borderLeftColor: '#dc2626',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
    gap: normalize(12),
  },
  errorText: {
    color: '#dc2626',
    flex: 1,
    fontSize: normalize(13),
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: normalize(16),
    paddingTop: normalize(8),
    paddingBottom: normalize(120),
    flexGrow: 1,
  },
  card: {
    borderRadius: normalize(12),
    marginBottom: normalize(12),
    borderWidth: 1,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    padding: normalize(16),
    alignItems: 'flex-start',
    gap: normalize(12),
  },
  iconContainer: {
    width: normalize(44),
    height: normalize(44),
    borderRadius: normalize(10),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: normalize(15),
    color: '#0f172a',
    marginBottom: normalize(4),
    lineHeight: normalize(20),
  },
  message: {
    fontSize: normalize(13),
    color: '#475569',
    lineHeight: normalize(19),
    marginBottom: normalize(8),
    fontWeight: '400',
  },
  timestamp: {
    fontSize: normalize(11),
    color: '#94a3b8',
    fontWeight: '400',
  },
  unreadDot: {
    width: normalize(10),
    height: normalize(10),
    borderRadius: normalize(5),
    backgroundColor: '#2563eb',
    marginLeft: normalize(8),
    flexShrink: 0,
    marginTop: normalize(4),
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: normalize(80),
    paddingHorizontal: normalize(20),
  },
  emptyTitle: {
    fontSize: normalize(16),
    fontWeight: '600',
    color: '#64748b',
    marginTop: normalize(16),
  },
  emptySubtext: {
    fontSize: normalize(13),
    color: '#94a3b8',
    marginTop: normalize(6),
    fontWeight: '400',
  },
  bottomBar: {
    paddingHorizontal: normalize(16),
    paddingVertical: normalize(12),
    paddingBottom: normalize(20),
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: normalize(10),
  },
  markAllBtn: {
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(16),
    backgroundColor: '#2563eb',
    borderRadius: normalize(10),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: normalize(48),
    flexDirection: 'row',
    shadowColor: '#2563eb',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
    gap: normalize(8),
  },
  markAllText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#ffffff',
  },
  closeBtn: {
    paddingVertical: normalize(12),
    paddingHorizontal: normalize(16),
    backgroundColor: '#f1f5f9',
    borderRadius: normalize(10),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: normalize(48),
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  closeText: {
    fontSize: normalize(14),
    fontWeight: '600',
    color: '#475569',
  },
});