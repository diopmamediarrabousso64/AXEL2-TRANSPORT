import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../shared/ui/Card';
import { Button } from '../../shared/ui/Button';
import { MapViewComponent } from '../../shared/ui/MapView';
import { useRideStore } from '../../shared/state/rideStore';
import { useAuthStore } from '../../shared/state/authStore';

export const ClientActiveRideScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const { activeRide, getRide, updateRideStatus, clearActiveRide } = useRideStore();

  const [rideTime, setRideTime] = useState(0);
  const [driverInfo, setDriverInfo] = useState<any>(null);

  useEffect(() => {
    if (activeRide?.id) {
      getRide(activeRide.id);
    }

    // Simulate ride time
    const timer = setInterval(() => {
      setRideTime((prev) => prev + 1);
    }, 1000);

    // Mock driver info
    setDriverInfo({
      name: 'Mamadou Diop',
      rating: 4.8,
      vehicle: 'Toyota Corolla - DK 1234',
      phone: '+221 77 123 45 67',
    });

    return () => clearInterval(timer);
  }, [activeRide?.id]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCallDriver = () => {
    Alert.alert('Appeler', `Appeler ${driverInfo?.name} au ${driverInfo?.phone}?`, [
      { text: 'Annuler' },
      { text: 'Appeler', onPress: () => {} },
    ]);
  };

  const handleCancelRide = () => {
    Alert.alert(
      'Annuler la course',
      'Êtes-vous sûr de vouloir annuler cette course?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          onPress: async () => {
            if (activeRide?.id) {
              await updateRideStatus(activeRide.id, 'CANCELLED');
              await clearActiveRide();
              navigation.navigate('ClientHome' as never);
            }
          },
        },
      ]
    );
  };

  const handleShareTrip = () => {
    Alert.alert('Partager le trajet', 'Lien du trajet copié dans le presse-papiers');
  };

  const formatStatus = (status: string) => {
    switch (status) {
      case 'PENDING':
        return { text: 'Recherche de chauffeur', color: '#f59e0b' };
      case 'ACCEPTED':
        return { text: 'Chauffeur en route', color: '#3b82f6' };
      case 'IN_PROGRESS':
        return { text: 'Course en cours', color: '#10b981' };
      case 'COMPLETED':
        return { text: 'Course terminée', color: '#22c55e' };
      default:
        return { text: status, color: '#6b7280' };
    }
  };

  if (!activeRide) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.noRideText}>Aucune course active</Text>
          <Button
            title="Retour à l'accueil"
            onPress={() => navigation.navigate('ClientHome' as never)}
          />
        </View>
      </View>
    );
  }

  const statusInfo = formatStatus(activeRide.status);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course en cours</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Status Banner */}
      <View style={[styles.statusBanner, { backgroundColor: statusInfo.color }]}>
        <Text style={styles.statusText}>{statusInfo.text}</Text>
      </View>

      {/* Map */}
      <Card style={styles.mapCard}>
        <MapViewComponent
          showDriverMarkers={true}
          showRoute={true}
          pickupLat={activeRide.pickupLat}
          pickupLng={activeRide.pickupLng}
          destinationLat={activeRide.destinationLat}
          destinationLng={activeRide.destinationLng}
          style={styles.map}
        />
      </Card>

      {/* Ride Info */}
      <Card padding={20}>
        <View style={styles.rideHeader}>
          <View>
            <Text style={styles.timeDisplay}>{formatTime(rideTime)}</Text>
            <Text style={styles.distanceDisplay}>{activeRide.distance || '5.2'} km</Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{activeRide.price} FCFA</Text>
          </View>
        </View>

        <View style={styles.routeInfo}>
          <View style={styles.routePoint}>
            <View style={styles.routeDot} />
            <Text style={styles.routeText}>{activeRide.pickupAddress}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routePoint}>
            <View style={[styles.routeDot, styles.routeDotEnd]} />
            <Text style={styles.routeText}>{activeRide.destinationAddress}</Text>
          </View>
        </View>
      </Card>

      {/* Driver Info */}
      {driverInfo && activeRide.status !== 'PENDING' && (
        <Card padding={20}>
          <Text style={styles.sectionTitle}>Votre chauffeur</Text>
          <View style={styles.driverInfo}>
            <View style={styles.driverAvatar}>
              <Ionicons name="person" size={40} color="#10b981" />
            </View>
            <View style={styles.driverDetails}>
              <Text style={styles.driverName}>{driverInfo.name}</Text>
              <View style={styles.driverRating}>
                <Ionicons name="star" size={16} color="#f59e0b" />
                <Text style={styles.ratingText}>{driverInfo.rating}</Text>
              </View>
              <Text style={styles.driverVehicle}>{driverInfo.vehicle}</Text>
            </View>
          </View>
          <View style={styles.driverActions}>
            <Button
              title="Appeler"
              onPress={handleCallDriver}
              icon={<Ionicons name="call" size={20} color="white" />}
              style={styles.driverActionButton}
            />
            <Button
              title="Partager"
              variant="outline"
              onPress={handleShareTrip}
              style={styles.driverActionButton}
            />
          </View>
        </Card>
      )}

      {/* Actions */}
      {activeRide.status === 'PENDING' && (
        <Card padding={20}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <Button
            title="Annuler la course"
            variant="danger"
            onPress={handleCancelRide}
            fullWidth
          />
        </Card>
      )}

      {activeRide.status === 'COMPLETED' && (
        <Card padding={20}>
          <Text style={styles.sectionTitle}>Course terminée</Text>
          <Text style={styles.thankYou}>Merci d'avoir choisi AXEL!</Text>
          <Button
            title="Nouvelle course"
            onPress={() => {
              clearActiveRide();
              navigation.navigate('ClientHome' as never);
            }}
            fullWidth
          />
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noRideText: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 20,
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
  statusBanner: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  mapCard: {
    marginHorizontal: 20,
    overflow: 'hidden',
    padding: 0,
  },
  map: {
    height: 250,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  timeDisplay: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  distanceDisplay: {
    fontSize: 14,
    color: '#6b7280',
  },
  priceContainer: {
    backgroundColor: '#10b981',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  routeInfo: {
    paddingVertical: 8,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10b981',
    marginRight: 12,
  },
  routeDotEnd: {
    backgroundColor: '#ef4444',
  },
  routeLine: {
    height: 24,
    width: 2,
    backgroundColor: '#e5e7eb',
    marginLeft: 6,
  },
  routeText: {
    fontSize: 14,
    color: '#1f2937',
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  driverRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 4,
  },
  driverVehicle: {
    fontSize: 14,
    color: '#6b7280',
  },
  driverActions: {
    flexDirection: 'row',
    gap: 12,
  },
  driverActionButton: {
    flex: 1,
  },
  thankYou: {
    fontSize: 16,
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 16,
  },
});
