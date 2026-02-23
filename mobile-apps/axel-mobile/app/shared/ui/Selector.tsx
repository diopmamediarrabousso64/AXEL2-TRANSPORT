import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PaymentMethod {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

interface PaymentSelectorProps {
  selectedMethod: string;
  onMethodChange: (methodId: string) => void;
}

export const PaymentSelector: React.FC<PaymentSelectorProps> = ({
  selectedMethod,
  onMethodChange,
}) => {
  const paymentMethods: PaymentMethod[] = [
    { id: 'WAVE', name: 'Wave', icon: 'cash', color: '#007bff' },
    { id: 'ORANGE_MONEY', name: 'Orange Money', icon: 'card', color: '#ff7900' },
    { id: 'MASTERCARD', name: 'Mastercard', icon: 'card', color: '#eb001b' },
    { id: 'VISA', name: 'Visa', icon: 'card', color: '#1a1f71' },
    { id: 'CASH', name: 'Espèces', icon: 'cash-outline', color: '#22c55e' },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Méthode de paiement</Text>
      <View style={styles.methods}>
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.method,
              selectedMethod === method.id && styles.methodSelected,
              { borderColor: selectedMethod === method.id ? method.color : '#e5e7eb' },
            ]}
            onPress={() => onMethodChange(method.id)}
          >
            <Ionicons
              name={method.icon}
              size={24}
              color={selectedMethod === method.id ? method.color : '#9ca3af'}
            />
            <Text
              style={[
                styles.methodName,
                { color: selectedMethod === method.id ? method.color : '#6b7280' },
              ]}
            >
              {method.name}
            </Text>
            {selectedMethod === method.id && (
              <View style={[styles.checkmark, { backgroundColor: method.color }]}>
                <Ionicons name="checkmark" size={16} color="white" />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

interface VehicleType {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  estimatedTime: string;
}

interface VehicleSelectorProps {
  selectedVehicle: string;
  onVehicleChange: (vehicleId: string) => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  selectedVehicle,
  onVehicleChange,
}) => {
  const vehicleTypes: VehicleType[] = [
    {
      id: 'VTC',
      name: 'VTC Premium',
      icon: 'car-sport',
      description: 'Véhicule confortable, chauffeur professionnel',
      estimatedTime: '3-5 min',
    },
    {
      id: 'TAXI',
      name: 'Taxi Classique',
      icon: 'car',
      description: 'Taxi conventionné, trajet économique',
      estimatedTime: '2-4 min',
    },
    {
      id: 'INTERMODAL',
      name: 'Intermodal',
      icon: 'bus',
      description: 'Combo transport public + véhicule',
      estimatedTime: '5-8 min',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choisissez votre véhicule</Text>
      {vehicleTypes.map((vehicle) => (
        <TouchableOpacity
          key={vehicle.id}
          style={[
            styles.vehicle,
            selectedVehicle === vehicle.id && styles.vehicleSelected,
          ]}
          onPress={() => onVehicleChange(vehicle.id)}
        >
          <View style={styles.vehicleHeader}>
            <View style={[styles.vehicleIcon, { backgroundColor: selectedVehicle === vehicle.id ? '#10b981' : '#f3f4f6' }]}>
              <Ionicons
                name={vehicle.icon}
                size={24}
                color={selectedVehicle === vehicle.id ? 'white' : '#6b7280'}
              />
            </View>
            <View style={styles.vehicleInfo}>
              <Text style={[styles.vehicleName, selectedVehicle === vehicle.id && styles.vehicleNameSelected]}>
                {vehicle.name}
              </Text>
              <Text style={styles.vehicleDescription}>{vehicle.description}</Text>
            </View>
            <View style={styles.vehicleMeta}>
              <Ionicons name="time" size={16} color="#6b7280" />
              <Text style={styles.estimatedTime}>{vehicle.estimatedTime}</Text>
            </View>
          </View>
          {selectedVehicle === vehicle.id && (
            <View style={styles.selectedIndicator}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  methods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  method: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    position: 'relative',
  },
  methodSelected: {
    backgroundColor: '#f0fdf4',
  },
  methodName: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vehicle: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    position: 'relative',
  },
  vehicleSelected: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vehicleIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  vehicleNameSelected: {
    color: '#10b981',
  },
  vehicleDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  vehicleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  estimatedTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
});
