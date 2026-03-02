import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../shared/ui/Card';
import { storageService } from '../../shared/services/storageService';
import { useAuthStore } from '../../shared/state/authStore';

interface Notification {
  id: string;
  type: 'RIDE_REQUEST' | 'RIDE_ACCEPTED' | 'RIDE_STARTED' | 'RIDE_COMPLETED' | 'PAYMENT' | 'ALERT';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const ClientNotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    const storedNotifications = await storageService.getNotifications();

    if (storedNotifications.length === 0) {
      // Demo notifications
      setNotifications([
        {
          id: '1',
          type: 'RIDE_COMPLETED',
          title: 'Course terminée',
          message: 'Votre course vers Dakar Plateau a été terminée. Merci d\'avoir utilisé AXEL!',
          read: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          type: 'PAYMENT',
          title: 'Paiement réussi',
          message: 'Votre paiement de 4,500 FCFA a été traité avec succès.',
          read: false,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          type: 'RIDE_ACCEPTED',
          title: 'Chauffeur trouvé',
          message: 'Mamadou D. (4.8 étoiles) a accepté votre course.',
          read: true,
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: '4',
          type: 'ALERT',
          title: 'Promotion spéciale',
          message: 'Profitez de -20% sur vos courses ce week-end avec le code AXEL20',
          read: true,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    } else {
      setNotifications(storedNotifications);
    }
  };

  const markAsRead = async (notificationId: string) => {
    const updatedNotifications = notifications.map((n) =>
      n.id === notificationId ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    await storageService.setNotifications(updatedNotifications);
  };

  const markAllAsRead = async () => {
    const updatedNotifications = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updatedNotifications);
    await storageService.setNotifications(updatedNotifications);
  };

  const clearAll = async () => {
    setNotifications([]);
    await storageService.clearNotifications();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'RIDE_REQUEST':
        return 'car-outline';
      case 'RIDE_ACCEPTED':
        return 'checkmark-circle';
      case 'RIDE_STARTED':
        return 'play-circle';
      case 'RIDE_COMPLETED':
        return 'flag';
      case 'PAYMENT':
        return 'card-outline';
      case 'ALERT':
        return 'megaphone-outline';
      default:
        return 'notifications-outline';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'RIDE_REQUEST':
        return '#f59e0b';
      case 'RIDE_ACCEPTED':
        return '#3b82f6';
      case 'RIDE_STARTED':
        return '#10b981';
      case 'RIDE_COMPLETED':
        return '#22c55e';
      case 'PAYMENT':
        return '#8b5cf6';
      case 'ALERT':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    return `Il y a ${diffDays}j`;
  };

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((n) => !n.read)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <Card padding={20} style={styles.statCard}>
          <Text style={styles.statValue}>{notifications.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </Card>
        <Card padding={20} style={styles.statCard}>
          <Text style={[styles.statValue, { color: '#f59e0b' }]}>{unreadCount}</Text>
          <Text style={styles.statLabel}>Non lues</Text>
        </Card>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'all' && styles.filterButtonActive,
          ]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'all' && styles.filterButtonTextActive,
            ]}
          >
            Toutes
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filter === 'unread' && styles.filterButtonActive,
          ]}
          onPress={() => setFilter('unread')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'unread' && styles.filterButtonTextActive,
            ]}
          >
            Non lues
          </Text>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      {unreadCount > 0 && (
        <View style={styles.actions}>
          <TouchableOpacity onPress={markAllAsRead} style={styles.actionButton}>
            <Ionicons name="checkmark-done-outline" size={20} color="#10b981" />
            <Text style={styles.actionButtonText}>Tout marquer comme lu</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={clearAll} style={styles.actionButton}>
            <Ionicons name="trash-outline" size={20} color="#ef4444" />
            <Text style={styles.actionButtonText}>Tout effacer</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Notification List */}
      <View style={styles.notificationList}>
        {filteredNotifications.length === 0 ? (
          <Card padding={40}>
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={60} color="#d1d5db" />
              <Text style={styles.emptyText}>
                {filter === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
              </Text>
            </View>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <TouchableOpacity
              key={notification.id}
              onPress={() => markAsRead(notification.id)}
              activeOpacity={0.7}
            >
              <Card
                padding={16}
                style={[
                  styles.notificationCard,
                  !notification.read && styles.notificationCardUnread,
                ]}
              >
                <View style={styles.notificationHeader}>
                  <View
                    style={[
                      styles.notificationIcon,
                      {
                        backgroundColor: `${getNotificationColor(notification.type)}20`,
                      },
                    ]}
                  >
                    <Ionicons
                      name={getNotificationIcon(notification.type) as any}
                      size={24}
                      color={getNotificationColor(notification.type)}
                    />
                  </View>
                  <View style={styles.notificationMeta}>
                    <Text style={styles.notificationTime}>
                      {formatTime(notification.createdAt)}
                    </Text>
                    {!notification.read && <View style={styles.unreadDot} />}
                  </View>
                </View>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                <Text style={styles.notificationMessage}>{notification.message}</Text>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  notificationList: {
    padding: 20,
    gap: 12,
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 16,
    textAlign: 'center',
  },
  notificationCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#e5e7eb',
  },
  notificationCardUnread: {
    borderLeftColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  notificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationMeta: {
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: '#9ca3af',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginTop: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
});
