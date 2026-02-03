import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { useDriverStore } from '../../shared/state/driverStore';
import { useAuthStore } from '../../shared/state/authStore';

export const DriverRequestsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const { pendingRides, acceptRide, rejectRide } = useDriverStore();

  // Mock pending rides for demo
  const mockRides = [
    {
      id: '1',
      pickupAddress: 'Aéroport Blaise Diagne',
      destinationAddress: 'Dakar Plateau',
      price: 25000,
      distance: '45 km',
      duration: '50 min',
      vehicleType: 'VTC',
    },
    {
      id: '2',
      pickupAddress: 'Sacré-Cœur 3',
      destinationAddress: 'Mermoz',
      price: 3000,
      distance: '3 km',
      duration: '8 min',
      vehicleType: 'TAXI',
    },
  ];

  const rides = pendingRides.length > 0 ? pendingRides : mockRides;

  const handleAccept = (ride: any) => {
    Alert.alert(
      'Accepter la course',
      `Accepter la course de ${ride.pickupAddress} à ${ride.destinationAddress}?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Accepter',
          onPress: () => {
            acceptRide(ride);
            navigation.navigate('DriverActiveRide' as never);
          },
        },
      ]
    );
  };

  const handleReject = (ride: any) => {
    Alert.alert(
      'Refuser',
      'Êtes-vous sûr de vouloir refuser cette course?',
      [
        { text: 'Non', style: 'cancel' },
        {
          text: 'Oui',
          onPress: () => {
            rejectRide(ride);
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Demandes de course</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View style={styles.stats}>
        <Card padding={20}>
          <Text style={styles.statsCount}>{rides.length}</Text>
          <Text style={styles.statsLabel}>Demandes en attente</Text>
        </Card>
      </View>

      <View style={styles.rideList}>
        {rides.length === 0 ? (
          <Card padding={40}>
            <View style={styles.empty}>
              <Ionicons name="notifications-off-outline" size={60} color="#d1d5db" />
              <Text style={styles.emptyText}>Aucune demande</Text>
            </View>
          </Card>
        ) : (
          rides.map((ride: any) => (
            <Card key={ride.id} padding={16}>
              <View style={styles.rideHeader}>
                <View style={[styles.rideBadge, { backgroundColor: ride.vehicleType === 'VTC' ? '#10b981' : '#f59e0b' }]}>
                  <Text style={styles.rideBadgeText}>{ride.vehicleType}</Text>
                </View>
                <Text style={styles.ridePrice}>{ride.price.toLocaleString()} FCFA</Text>
              </View>

              <View style={styles.rideRoute}>
                <View style={styles.routePoint}>
                  <Ionicons name="ellipse" size={12} color="#10b981" />
                  <Text style={styles.routeText}>{ride.pickupAddress}</Text>
                </View>
                <View style={styles.routeLine} />
                <View style={styles.routePoint}>
                  <Ionicons name="ellipse" size={12} color="#ef4444" />
                  <Text style={styles.routeText}>{ride.destinationAddress}</Text>
                </View>
              </View>

              <View style={styles.rideMeta}>
                <View style={styles.metaItem}>
                  <Ionicons name="navigate" size={16} color="#6b7280" />
                  <Text style={styles.metaText}>{ride.distance}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Ionicons name="time" size={16} color="#6b7280" />
                  <Text style={styles.metaText}>{ride.duration}</Text>
                </View>
              </View>

              <View style={styles.rideActions}>
                <Button
                  title="Refuser"
                  variant="danger"
                  onPress={() => handleReject(ride)}
                  style={styles.actionButton}
                />
                <Button
                  title="Accepter"
                  onPress={() => handleAccept(ride)}
                  style={styles.actionButton}
                />
              </View>
            </Card>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffffff',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  stats: { padding: 20 },
  statsCount: { fontSize: 36, fontWeight: 'bold', color: '#10b981', textAlign: 'center' },
  statsLabel: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginTop: 4 },
  rideList: { padding: 20, gap: 16 },
  empty: { alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6b7280', marginTop: 16 },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rideBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  rideBadgeText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  ridePrice: { fontSize: 20, fontWeight: 'bold', color: '#10b981' },
  rideRoute: { marginBottom: 16 },
  routePoint: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  routeText: { fontSize: 14, color: '#1f2937', marginLeft: 8, flex: 1 },
  routeLine: { height: 16, width: 2, backgroundColor: '#e5e7eb', marginLeft: 5 },
  rideMeta: { flexDirection: 'row', gap: 16, marginBottom: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: '#6b7280' },
  rideActions: { flexDirection: 'row', gap: 12 },
  actionButton: { flex: 1 },
});
