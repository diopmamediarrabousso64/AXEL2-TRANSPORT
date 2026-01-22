import React, { useEffect } from 'react';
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
import { useRideStore } from '../../shared/state/rideStore';
import { useAuthStore } from '../../shared/state/authStore';

export const ClientHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const { rideHistory, getRideHistory } = useRideStore();

  useEffect(() => {
    if (user?.id) {
      getRideHistory(user.id);
    }
  }, [user?.id]);

  const formatStatus = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { text: 'Terminée', color: '#10b981' };
      case 'CANCELLED':
        return { text: 'Annulée', color: '#ef4444' };
      case 'IN_PROGRESS':
        return { text: 'En cours', color: '#3b82f6' };
      default:
        return { text: status, color: '#6b7280' };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes courses</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <Card padding={20} style={styles.statCard}>
          <Text style={styles.statValue}>{rideHistory.length}</Text>
          <Text style={styles.statLabel}>Total courses</Text>
        </Card>
        <Card padding={20} style={styles.statCard}>
          <Text style={styles.statValue}>
            {rideHistory
              .filter((r) => r.status === 'COMPLETED')
              .reduce((sum, r) => sum + r.price, 0)
              .toLocaleString()} FCFA
          </Text>
          <Text style={styles.statLabel}>Total dépensé</Text>
        </Card>
      </View>

      {/* Ride List */}
      <View style={styles.rideList}>
        {rideHistory.length === 0 ? (
          <Card padding={40}>
            <View style={styles.emptyContainer}>
              <Ionicons name="car-outline" size={60} color="#d1d5db" />
              <Text style={styles.emptyText}>Aucune course</Text>
              <Text style={styles.emptySubtext}>
                Vos courses apparaitront ici
              </Text>
            </View>
          </Card>
        ) : (
          rideHistory.map((ride) => {
            const statusInfo = formatStatus(ride.status);
            return (
              <Card key={ride.id} padding={16}>
                <View style={styles.rideHeader}>
                  <View style={styles.rideStatus}>
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: statusInfo.color },
                      ]}
                    />
                    <Text style={[styles.statusText, { color: statusInfo.color }]}>
                      {statusInfo.text}
                    </Text>
                  </View>
                  <Text style={styles.ridePrice}>{ride.price} FCFA</Text>
                </View>

                <View style={styles.rideRoute}>
                  <View style={styles.routePoint}>
                    <Ionicons name="ellipse" size={12} color="#10b981" />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {ride.pickupAddress}
                    </Text>
                  </View>
                  <View style={styles.routeDivider}>
                    <View style={styles.dividerLine} />
                  </View>
                  <View style={styles.routePoint}>
                    <Ionicons name="ellipse" size={12} color="#ef4444" />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {ride.destinationAddress}
                    </Text>
                  </View>
                </View>

                <View style={styles.rideDetails}>
                  <View style={styles.rideDetailItem}>
                    <Ionicons name="car" size={16} color="#6b7280" />
                    <Text style={styles.rideDetailText}>{ride.vehicleType}</Text>
                  </View>
                  <View style={styles.rideDetailItem}>
                    <Ionicons name="calendar" size={16} color="#6b7280" />
                    <Text style={styles.rideDetailText}>{formatDate(ride.createdAt)}</Text>
                  </View>
                  {ride.distance && (
                    <View style={styles.rideDetailItem}>
                      <Ionicons name="navigate" size={16} color="#6b7280" />
                      <Text style={styles.rideDetailText}>{ride.distance} km</Text>
                    </View>
                  )}
                </View>
              </Card>
            );
          })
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  rideList: {
    padding: 20,
    gap: 12,
  },
  emptyContainer: {
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  rideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rideStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ridePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
  },
  rideRoute: {
    marginBottom: 12,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
  },
  routeText: {
    fontSize: 14,
    color: '#1f2937',
    marginLeft: 8,
    flex: 1,
  },
  routeDivider: {
    height: 16,
    width: 2,
    marginLeft: 5,
  },
  dividerLine: {
    height: '100%',
    width: 2,
    backgroundColor: '#e5e7eb',
  },
  rideDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  rideDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rideDetailText: {
    fontSize: 12,
    color: '#6b7280',
  },
});
