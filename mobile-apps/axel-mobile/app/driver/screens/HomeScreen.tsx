import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../shared/ui/Button';
import { Card, StatCard } from '../../shared/ui/Card';
import { MapViewComponent } from '../../shared/ui/MapView';
import { useAuthStore } from '../../shared/state/authStore';
import { useDriverStore } from '../../shared/state/driverStore';
import { gpsTracker } from '../../shared/services/gpsTracker';
import { socketService } from '../../shared/services/socketService';

export const DriverHomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const {
    driver,
    isOnline,
    isBoostMode,
    todayEarnings,
    todayRides,
    pendingRides,
    updateStatus,
    toggleBoostMode,
    getPendingRides,
  } = useDriverStore();

  const [trackingActive, setTrackingActive] = useState(false);

  useEffect(() => {
    // Load driver data
    if (user?.id) {
      const mockDriver = {
        id: 'driver-1',
        userId: user.id,
        name: 'Mamadou Diop',
        phone: '+221 77 123 45 67',
        vehicleType: 'VTC',
        vehiclePlate: 'DK 1234 AB',
        vehicleModel: 'Toyota Corolla',
        isOnline: false,
        currentLat: 14.7167,
        currentLng: -17.4677,
        rating: 4.8,
        totalRides: 156,
        totalEarnings: 2450000,
      };
      getPendingRides();
    }

    // Connect to WebSocket
    socketService.connect();

    return () => {
      if (trackingActive && driver?.id) {
        gpsTracker.stopTracking();
      }
      socketService.disconnect();
    };
  }, [user?.id]);

  const handleToggleOnline = async () => {
    const newStatus = !isOnline;

    if (newStatus && driver?.id) {
      // Start GPS tracking when going online
      await gpsTracker.startDriverTracking(driver.id);
      setTrackingActive(true);
      socketService.driverJoin(driver.id);
    } else if (!newStatus && trackingActive) {
      // Stop GPS tracking when going offline
      gpsTracker.stopTracking();
      setTrackingActive(false);
      socketService.driverLeave(driver?.id || '');
    }

    await updateStatus(newStatus);
  };

  const handleToggleBoost = () => {
    toggleBoostMode();
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour 👋</Text>
          <Text style={styles.driverName}>{driver?.name || 'Chauffeur'}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Status Card */}
      <Card padding={20} style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Statut</Text>
            <Text
              style={[styles.statusText, { color: isOnline ? '#10b981' : '#f59e0b' }]}
            >
              {isOnline ? 'En ligne' : 'Hors ligne'}
            </Text>
          </View>
          <Switch
            value={isOnline}
            onValueChange={handleToggleOnline}
            trackColor={{ false: '#d1d5db', true: '#10b981' }}
            thumbColor={isOnline ? '#ffffff' : '#ffffff'}
          />
        </View>

        <View style={styles.boostSection}>
          <View style={styles.boostInfo}>
            <Ionicons name="flash" size={20} color="#f59e0b" />
            <Text style={styles.boostLabel}>Mode Boost</Text>
          </View>
          <Switch
            value={isBoostMode}
            onValueChange={handleToggleBoost}
            trackColor={{ false: '#d1d5db', true: '#f59e0b' }}
            thumbColor={isBoostMode ? '#ffffff' : '#ffffff'}
          />
        </View>

        {isBoostMode && (
          <Text style={styles.boostMessage}>
            +20% sur les courses prioritaires
          </Text>
        )}
      </Card>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <StatCard
          title="Gains du jour"
          value={`${todayEarnings.toLocaleString()} FCFA`}
          style={styles.statCard}
        />
        <StatCard
          title="Courses du jour"
          value={todayRides}
          style={styles.statCard}
        />
        <StatCard
          title="Demandes"
          value={pendingRides.length}
          style={styles.statCard}
        />
      </View>

      {/* Pending Rides Alert */}
      {pendingRides.length > 0 && (
        <TouchableOpacity
          onPress={() => navigation.navigate('DriverRequests' as never)}
          style={styles.alertCard}
        >
          <Card padding={16} style={{ backgroundColor: '#fef3c7' }}>
            <View style={styles.alertContent}>
              <Ionicons name="megaphone" size={24} color="#f59e0b" />
              <View style={styles.alertText}>
                <Text style={styles.alertTitle}>
                  {pendingRides.length} demande{pendingRides.length > 1 ? 's' : ''} en attente
                </Text>
                <Text style={styles.alertSub}>
                  Appuyez pour voir les demandes
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#f59e0b" />
            </View>
          </Card>
        </TouchableOpacity>
      )}

      {/* Map */}
      <Card style={styles.mapCard}>
        <MapViewComponent
          showDriverMarkers={true}
          showRoute={false}
          style={styles.map}
        />
      </Card>

      {/* Vehicle Info */}
      <Card padding={20}>
        <Text style={styles.sectionTitle}>Mon véhicule</Text>
        <View style={styles.vehicleInfo}>
          <View style={styles.vehicleIcon}>
            <Ionicons name="car-sport" size={32} color="#10b981" />
          </View>
          <View style={styles.vehicleDetails}>
            <Text style={styles.vehiclePlate}>{driver?.vehiclePlate}</Text>
            <Text style={styles.vehicleModel}>{driver?.vehicleModel}</Text>
          </View>
        </View>
        <View style={styles.vehicleStats}>
          <View style={styles.vehicleStat}>
            <Ionicons name="star" size={16} color="#f59e0b" />
            <Text style={styles.vehicleStatText}>{driver?.rating}/5</Text>
          </View>
          <View style={styles.vehicleStat}>
            <Ionicons name="car" size={16} color="#6b7280" />
            <Text style={styles.vehicleStatText}>{driver?.totalRides} courses</Text>
          </View>
          <View style={styles.vehicleStat}>
            <Ionicons name="wallet" size={16} color="#10b981" />
            <Text style={styles.vehicleStatText}>
              {(driver?.totalEarnings || 0).toLocaleString()} FCFA
            </Text>
          </View>
        </View>
      </Card>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('DriverEarnings' as never)}
        >
          <Ionicons name="trending-up" size={24} color="#10b981" />
          <Text style={styles.quickActionText}>Mes gains</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('DriverSettings' as never)}
        >
          <Ionicons name="settings" size={24} color="#6b7280" />
          <Text style={styles.quickActionText}>Paramètres</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => navigation.navigate('DriverRequests' as never)}
        >
          <Ionicons name="list" size={24} color="#3b82f6" />
          <Text style={styles.quickActionText}>Demandes</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color="#10b981" />
          <Text style={styles.navItemText}>Accueil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DriverRequests' as never)}>
          <Ionicons name="notifications" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Demandes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DriverEarnings' as never)}>
          <Ionicons name="wallet" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Gains</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('DriverSettings' as never)}>
          <Ionicons name="person" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Compte</Text>
        </TouchableOpacity>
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
  greeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  driverName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  logoutButton: {
    padding: 8,
  },
  statusCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusInfo: {},
  statusLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  boostSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  boostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  boostLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  boostMessage: {
    fontSize: 12,
    color: '#f59e0b',
    marginTop: 8,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  alertCard: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertText: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  alertSub: {
    fontSize: 12,
    color: '#6b7280',
  },
  mapCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: 'hidden',
    padding: 0,
  },
  map: {
    height: 300,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  vehicleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  vehicleIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  vehicleDetails: {
    flex: 1,
  },
  vehiclePlate: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  vehicleModel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  vehicleStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  vehicleStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  vehicleStatText: {
    fontSize: 14,
    color: '#6b7280',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    paddingBottom: 100,
  },
  quickAction: {
    alignItems: 'center',
  },
  quickActionText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  navItem: {
    alignItems: 'center',
  },
  navItemText: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
});
