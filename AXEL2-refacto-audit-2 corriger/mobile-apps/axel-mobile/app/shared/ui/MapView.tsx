import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import MapView, { Marker, Polyline, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

interface DriverMarker {
  id: string;
  name: string;
  lat: number;
  lng: number;
  heading: number;
  vehicleType: 'VTC' | 'TAXI';
  rating: number;
}

interface MapProps {
  showDriverMarkers?: boolean;
  showRoute?: boolean;
  pickupLat?: number;
  pickupLng?: number;
  destinationLat?: number;
  destinationLng?: number;
  onDriverPress?: (driver: DriverMarker) => void;
  style?: any;
}

const DAKAR_REGION: Region = {
  latitude: 14.7167,
  longitude: -17.4677,
  latitudeDelta: 0.0922,
  longitudeDelta: 0.0421,
};

// Simulated drivers for demo
const SIMULATED_DRIVERS: DriverMarker[] = [
  { id: '1', name: 'Mamadou D.', lat: 14.7167, lng: -17.4677, heading: 45, vehicleType: 'VTC', rating: 4.8 },
  { id: '2', name: 'Ibrahima S.', lat: 14.7200, lng: -17.4700, heading: 90, vehicleType: 'TAXI', rating: 4.5 },
  { id: '3', name: 'Ousmane N.', lat: 14.7150, lng: -17.4650, heading: 180, vehicleType: 'VTC', rating: 4.9 },
  { id: '4', name: 'Cheikh T.', lat: 14.7220, lng: -17.4720, heading: 270, vehicleType: 'TAXI', rating: 4.6 },
  { id: '5', name: 'Abdou F.', lat: 14.7180, lng: -17.4680, heading: 0, vehicleType: 'VTC', rating: 4.7 },
  { id: '6', name: 'Pape B.', lat: 14.7190, lng: -17.4660, heading: 135, vehicleType: 'TAXI', rating: 4.4 },
];

export const MapViewComponent: React.FC<MapProps> = ({
  showDriverMarkers = true,
  showRoute = false,
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  onDriverPress,
  style,
}) => {
  const [drivers, setDrivers] = useState<DriverMarker[]>(SIMULATED_DRIVERS);
  const [region, setRegion] = useState<Region>(DAKAR_REGION);
  const [traffic, setTraffic] = useState<'FAIBLE' | 'MOYEN' | 'ÉLEVÉ' | 'CRITIQUE'>('MOYEN');

  // Simulate driver movement
  useEffect(() => {
    if (!showDriverMarkers) return;

    const interval = setInterval(() => {
      setDrivers((prevDrivers) =>
        prevDrivers.map((driver) => ({
          ...driver,
          lat: driver.lat + (Math.random() - 0.5) * 0.001,
          lng: driver.lng + (Math.random() - 0.5) * 0.001,
          heading: Math.random() * 360,
        }))
      );

      // Random traffic updates
      const trafficLevels: Array<'FAIBLE' | 'MOYEN' | 'ÉLEVÉ' | 'CRITIQUE'> = ['FAIBLE', 'MOYEN', 'ÉLEVÉ', 'CRITIQUE'];
      setTraffic(trafficLevels[Math.floor(Math.random() * trafficLevels.length)]);
    }, 3000);

    return () => clearInterval(interval);
  }, [showDriverMarkers]);

  const handleDriverPress = (driver: DriverMarker) => {
    Alert.alert(
      `Chauffeur: ${driver.name}`,
      `Véhicule: ${driver.vehicleType}\nNote: ${driver.rating}/5\n\nAppuyer pour contacter`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Contacter',
          onPress: () => {
            if (onDriverPress) {
              onDriverPress(driver);
            }
          },
        },
      ]
    );
  };

  const getVehicleColor = (type: 'VTC' | 'TAXI'): string => {
    return type === 'VTC' ? '#10b981' : '#f59e0b';
  };

  const getTrafficColor = (level: string): string => {
    switch (level) {
      case 'FAIBLE':
        return '#22c55e';
      case 'MOYEN':
        return '#f59e0b';
      case 'ÉLEVÉ':
        return '#f97316';
      case 'CRITIQUE':
        return '#ef4444';
      default:
        return '#10b981';
    }
  };

  const routeCoordinates = showRoute && pickupLat && pickupLng && destinationLat && destinationLng
    ? [
        { latitude: pickupLat, longitude: pickupLng },
        { latitude: destinationLat, longitude: destinationLng },
      ]
    : [];

  return (
    <View style={[styles.container, style]}>
      <MapView
        style={styles.map}
        initialRegion={DAKAR_REGION}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {/* Driver Markers */}
        {showDriverMarkers &&
          drivers.map((driver) => (
            <Marker
              key={driver.id}
              coordinate={{ latitude: driver.lat, longitude: driver.lng }}
              onPress={() => handleDriverPress(driver)}
            >
              <View style={styles.driverMarker}>
                <View style={[styles.markerIcon, { backgroundColor: getVehicleColor(driver.vehicleType) }]}>
                  <Ionicons name="car" size={20} color="white" />
                </View>
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>{driver.rating}</Text>
                </View>
              </View>
            </Marker>
          ))}

        {/* Pickup Marker */}
        {pickupLat && pickupLng && (
          <Marker
            coordinate={{ latitude: pickupLat, longitude: pickupLng }}
            title="Point de départ"
            description="Vous êtes ici"
          >
            <View style={styles.pickupMarker}>
              <Ionicons name="location" size={30} color="#10b981" />
            </View>
          </Marker>
        )}

        {/* Destination Marker */}
        {destinationLat && destinationLng && (
          <Marker
            coordinate={{ latitude: destinationLat, longitude: destinationLng }}
            title="Destination"
            description="Point d'arrivée"
          >
            <View style={styles.destinationMarker}>
              <Ionicons name="flag" size={30} color="#ef4444" />
            </View>
          </Marker>
        )}

        {/* Route */}
        {showRoute && routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#10b981"
            strokeWidth={4}
            lineDashPattern={[10, 5]}
          />
        )}
      </MapView>

      {/* Traffic Indicator */}
      {showDriverMarkers && (
        <View style={[styles.trafficIndicator, { backgroundColor: getTrafficColor(traffic) }]}>
          <Text style={styles.trafficText}>Trafic: {traffic}</Text>
        </View>
      )}

      {/* Zone Labels */}
      {showDriverMarkers && (
        <>
          <View style={styles.zoneLabel}>
            <Text style={styles.zoneText}>Dakar Plateau</Text>
          </View>
          <View style={[styles.zoneLabel, { top: '30%', right: '10%' }]}>
            <Text style={styles.zoneText}>Sacré-Cœur</Text>
          </View>
          <View style={[styles.zoneLabel, { top: '50%', left: '10%' }]}>
            <Text style={styles.zoneText}>Mermoz</Text>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: Dimensions.get('window').height * 0.5,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  driverMarker: {
    alignItems: 'center',
  },
  markerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  ratingBadge: {
    position: 'absolute',
    bottom: -5,
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  pickupMarker: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  destinationMarker: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  trafficIndicator: {
    position: 'absolute',
    top: 50,
    left: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  trafficText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  zoneLabel: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    top: '20%',
    right: '20%',
  },
  zoneText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#1f2937',
  },
});
