import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatCard } from '../../shared/ui/Card';
import { Button } from '../../shared/ui/Button';
import { MapViewComponent } from '../../shared/ui/MapView';
import { useAuthStore } from '../../shared/state/authStore';
import { useRideStore } from '../../shared/state/rideStore';

export const DriverActiveRideScreen: React.FC = () => {
  const navigation = useNavigation();
  const { logout } = useAuthStore();
  const { activeRide, updateRideStatus, clearActiveRide } = useRideStore();

  const [rideStep, setRideStep] = useState<'ARRIVED' | 'STARTED' | 'COMPLETED'>('ARRIVED');
  const [rideTime, setRideTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRideTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStep = async (step: string) => {
    if (!activeRide?.id) return;

    await updateRideStatus(activeRide.id, step);

    if (step === 'COMPLETED') {
      await clearActiveRide();
      navigation.navigate('DriverHome' as never);
    } else {
      setRideStep(step === 'ARRIVED' ? 'STARTED' : 'COMPLETED');
    }
  };

  const handleCallClient = () => {
    // In real app, would make a phone call
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course active</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <View style={[styles.statusBanner, { backgroundColor: '#10b981' }]}>
        <Text style={styles.statusText}>Course en cours</Text>
        <Text style={styles.statusSub}>{formatTime(rideTime)}</Text>
      </View>

      <Card style={styles.mapCard}>
        <MapViewComponent
          showDriverMarkers={true}
          showRoute={true}
          pickupLat={activeRide?.pickupLat || 14.7167}
          pickupLng={activeRide?.pickupLng || -17.4677}
          destinationLat={activeRide?.destinationLat || 14.7300}
          destinationLng={activeRide?.destinationLng || -17.4800}
          style={styles.map}
        />
      </Card>

      <View style={styles.statsContainer}>
        <StatCard title="Distance" value={activeRide?.distance || '5.2 km'} style={styles.statCard} />
        <StatCard title="Gain" value={`${activeRide?.price?.toLocaleString() || '0'} FCFA`} style={styles.statCard} />
      </View>

      <Card padding={20}>
        <View style={styles.routeInfo}>
          <View style={styles.routePoint}>
            <Ionicons name="ellipse" size={12} color="#10b981" />
            <Text style={styles.routeText}>{activeRide?.pickupAddress || 'Point de départ'}</Text>
          </View>
          <View style={styles.routeLine} />
          <View style={styles.routePoint}>
            <Ionicons name="ellipse" size={12} color="#ef4444" />
            <Text style={styles.routeText}>{activeRide?.destinationAddress || 'Destination'}</Text>
          </View>
        </View>
      </Card>

      <Card padding={20}>
        <Text style={styles.sectionTitle}>Client</Text>
        <View style={styles.clientInfo}>
          <View style={styles.clientAvatar}>
            <Ionicons name="person" size={32} color="#10b981" />
          </View>
          <View style={styles.clientDetails}>
            <Text style={styles.clientName}>Client Test</Text>
            <Text style={styles.clientPhone}>+221 77 987 65 43</Text>
          </View>
          <TouchableOpacity onPress={handleCallClient} style={styles.callButton}>
            <Ionicons name="call" size={24} color="#10b981" />
          </TouchableOpacity>
        </View>
      </Card>

      <View style={styles.actions}>
        {rideStep === 'ARRIVED' && (
          <Button title="Je suis arrivé" onPress={() => handleStep('ARRIVED')} fullWidth />
        )}
        {rideStep === 'STARTED' && (
          <Button title="Démarrer la course" onPress={() => handleStep('IN_PROGRESS')} fullWidth />
        )}
        {rideStep === 'COMPLETED' && (
          <Button title="Terminer la course" onPress={() => handleStep('COMPLETED')} fullWidth />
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
  statusBanner: { paddingVertical: 12, alignItems: 'center' },
  statusText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  statusSub: { color: '#ffffff', fontSize: 24, fontWeight: 'bold', marginTop: 4 },
  mapCard: { marginHorizontal: 20, overflow: 'hidden', padding: 0, marginBottom: 20 },
  map: { height: 250 },
  statsContainer: { flexDirection: 'row', padding: 20, gap: 12 },
  statCard: { flex: 1 },
  routeInfo: { paddingVertical: 8 },
  routePoint: { flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  routeText: { fontSize: 14, color: '#1f2937', marginLeft: 8, flex: 1 },
  routeLine: { height: 16, width: 2, backgroundColor: '#e5e7eb', marginLeft: 5 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 },
  clientInfo: { flexDirection: 'row', alignItems: 'center' },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  clientDetails: { flex: 1 },
  clientName: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  clientPhone: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  callButton: { padding: 12 },
  actions: { padding: 20 },
});
