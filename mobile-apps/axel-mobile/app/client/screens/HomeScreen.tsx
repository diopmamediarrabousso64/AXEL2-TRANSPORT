import React, { useState, useEffect } from 'react';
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
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { StatCard } from '../../shared/ui/Card';
import { MapViewComponent } from '../../shared/ui/MapView';
import { VehicleSelector, PaymentSelector } from '../../shared/ui/Selector';
import { Input } from '../../shared/ui/Input';
import { useAuthStore } from '../../shared/state/authStore';
import { useRideStore } from '../../shared/state/rideStore';
import { gpsTracker } from '../../shared/services/gpsTracker';
import { AlertModal } from '../../shared/ui/Modal';

export const ClientHomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const { activeRide, createRide, setActiveRide } = useRideStore();

  const [selectedVehicle, setSelectedVehicle] = useState<string>('VTC');
  const [selectedPayment, setSelectedPayment] = useState<string>('WAVE');
  const [pickupAddress, setPickupAddress] = useState('');
  const [destinationAddress, setDestinationAddress] = useState('');
  const [pickupLocation, setPickupLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [destinationLocation, setDestinationLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [estimatedPrice, setEstimatedPrice] = useState(0);

  useEffect(() => {
    // Check if there's an active ride
    if (activeRide && activeRide.status === 'IN_PROGRESS') {
      navigation.navigate('ClientActiveRide' as never);
    }

    // Get current location
    getCurrentLocation();
  }, [activeRide]);

  const getCurrentLocation = async () => {
    try {
      const location = await gpsTracker.getCurrentLocation();
      setPickupLocation({ lat: location.latitude, lng: location.longitude });
      setPickupAddress('Position actuelle');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'obtenir votre position');
    }
  };

  const calculateEstimatedPrice = () => {
    // Simplified price calculation
    let basePrice = selectedVehicle === 'VTC' ? 2500 : 1500;
    if (selectedVehicle === 'INTERMODAL') basePrice = 800;
    setEstimatedPrice(basePrice);
  };

  const handleBookRide = async () => {
    if (!pickupAddress || !destinationAddress) {
      Alert.alert('Erreur', 'Veuillez entrer les adresses de départ et d\'arrivée');
      return;
    }

    calculateEstimatedPrice();
    setShowBookingModal(true);
  };

  const confirmBooking = async () => {
    setShowBookingModal(false);

    const rideData = {
      clientId: user?.id || '',
      pickupAddress,
      destinationAddress,
      pickupLat: pickupLocation?.lat || 14.7167,
      pickupLng: pickupLocation?.lng || -17.4677,
      destinationLat: destinationLocation?.lat || 14.7300,
      destinationLng: destinationLocation?.lng || -17.4800,
      vehicleType: selectedVehicle as 'VTC' | 'TAXI' | 'INTERMODAL',
      price: estimatedPrice,
      commission: selectedVehicle === 'VTC' ? estimatedPrice * 0.12 : estimatedPrice * 0.08,
    };

    await createRide(rideData);

    if (activeRide) {
      navigation.navigate('ClientActiveRide' as never);
    }
  };

  const handleSetDestination = () => {
    // For demo, set a random destination
    const destinations = [
      { address: 'Aéroport Blaise Diagne', lat: 14.6719, lng: -17.0725 },
      { address: 'Dakar Plateau', lat: 14.7167, lng: -17.4677 },
      { address: 'Sacré-Cœur', lat: 14.7200, lng: -17.4700 },
      { address: 'Mermoz', lat: 14.7150, lng: -17.4650 },
      { address: 'Almadies', lat: 14.7250, lng: -17.4750 },
    ];
    const randomDest = destinations[Math.floor(Math.random() * destinations.length)];
    setDestinationAddress(randomDest.address);
    setDestinationLocation({ lat: randomDest.lat, lng: randomDest.lng });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour 👋</Text>
          <Text style={styles.userName}>{user?.name || 'Client'}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <StatCard
          title="Courses aujourd'hui"
          value={activeRide ? '1' : '0'}
          style={styles.statCard}
        />
        <StatCard
          title="Statut"
          value={activeRide ? 'En course' : 'Disponible'}
          color={activeRide ? '#f59e0b' : '#10b981'}
          style={styles.statCard}
        />
      </View>

      {/* Map */}
      <Card style={styles.mapCard}>
        <MapViewComponent
          showDriverMarkers={true}
          showRoute={!!destinationLocation}
          pickupLat={pickupLocation?.lat}
          pickupLng={pickupLocation?.lng}
          destinationLat={destinationLocation?.lat}
          destinationLng={destinationLocation?.lng}
          style={styles.map}
        />
      </Card>

      {/* Booking Form */}
      <Card padding={20}>
        <Text style={styles.sectionTitle}>Réserver une course</Text>

        <Input
          label="Point de départ"
          placeholder="Entrez votre adresse"
          value={pickupAddress}
          onChangeText={setPickupAddress}
          icon="location-outline"
          rightIcon={
            <TouchableOpacity onPress={getCurrentLocation} style={styles.iconButton}>
              <Ionicons name="navigate" size={20} color="#10b981" />
            </TouchableOpacity>
          }
        />

        <Input
          label="Destination"
          placeholder="Entrez votre destination"
          value={destinationAddress}
          onChangeText={setDestinationAddress}
          icon="flag-outline"
          rightIcon={
            <TouchableOpacity onPress={handleSetDestination} style={styles.iconButton}>
              <Ionicons name="search" size={20} color="#10b981" />
            </TouchableOpacity>
          }
        />

        <VehicleSelector
          selectedVehicle={selectedVehicle}
          onVehicleChange={setSelectedVehicle}
        />

        <PaymentSelector
          selectedMethod={selectedPayment}
          onMethodChange={setSelectedPayment}
        />

        <Button
          title="Réserver maintenant"
          onPress={handleBookRide}
          loading={!activeRide}
          fullWidth
          style={styles.bookButton}
        />

        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickAction}>
            <Ionicons name="time-outline" size={24} color="#6b7280" />
            <Text style={styles.quickActionText}>Programmer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('ClientHistory' as never)}>
            <Ionicons name="list-outline" size={24} color="#6b7280" />
            <Text style={styles.quickActionText}>Historique</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('ClientPayment' as never)}>
            <Ionicons name="card-outline" size={24} color="#6b7280" />
            <Text style={styles.quickActionText}>Paiement</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color="#10b981" />
          <Text style={styles.navItemText}>Accueil</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ClientHistory' as never)}>
          <Ionicons name="time" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Historique</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ClientNotifications' as never)}>
          <Ionicons name="notifications" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Alertes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('ClientPayment' as never)}>
          <Ionicons name="wallet" size={24} color="#9ca3af" />
          <Text style={styles.navItemText}>Paiement</Text>
        </TouchableOpacity>
      </View>

      {/* Booking Confirmation Modal */}
      <AlertModal
        visible={showBookingModal}
        title="Confirmer la réservation"
        message={`Course de ${pickupAddress} à ${destinationAddress}\n\nVéhicule: ${selectedVehicle}\nPrix estimé: ${estimatedPrice} FCFA\nMéthode: ${selectedPayment}`}
        onConfirm={confirmBooking}
        onCancel={() => setShowBookingModal(false)}
        confirmText="Confirmer"
        cancelText="Annuler"
      />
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
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
  },
  mapCard: {
    marginHorizontal: 20,
    overflow: 'hidden',
    padding: 0,
  },
  map: {
    height: 300,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  iconButton: {
    padding: 8,
  },
  bookButton: {
    marginTop: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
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
