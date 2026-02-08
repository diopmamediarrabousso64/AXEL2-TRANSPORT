import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card, StatCard } from '../../shared/ui/Card';
import { Button } from '../../shared/ui/Button';
import { useAuthStore } from '../../shared/state/authStore';
import { useDriverStore } from '../../shared/state/driverStore';

export const DriverEarningsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { logout } = useAuthStore();
  const { todayEarnings, todayRides, driver } = useDriverStore();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes gains</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <Card padding={24}>
        <Text style={styles.balanceLabel}>Gains du jour</Text>
        <Text style={styles.balanceAmount}>{todayEarnings.toLocaleString()} FCFA</Text>
        <Text style={styles.balanceSub}>{todayRides} course{todayRides > 1 ? 's' : ''} aujourd'hui</Text>
      </Card>

      <View style={styles.stats}>
        <StatCard title="Cette semaine" value="125,000 FCFA" style={styles.statCard} />
        <StatCard title="Ce mois" value="485,000 FCFA" style={styles.statCard} />
      </View>

      <Card padding={20}>
        <Text style={styles.sectionTitle}>Retrait rapide</Text>
        <Text style={styles.withdrawLabel}>Solde disponible: {todayEarnings.toLocaleString()} FCFA</Text>
        <Button
          title="Retrait vers Wave"
          onPress={() => {}}
          icon={<Ionicons name="arrow-down-circle" size={20} color="white" />}
        />
      </Card>

      <View style={styles.history}>
        <Text style={styles.sectionTitle}>Historique des gains</Text>
        {[
          { id: 1, date: 'Aujourd\'hui', amount: 25000, rides: 5 },
          { id: 2, date: 'Hier', amount: 32000, rides: 7 },
          { id: 3, date: '12 Jan', amount: 28000, rides: 6 },
        ].map((item) => (
          <Card key={item.id} padding={16} style={styles.historyItem}>
            <View style={styles.historyRow}>
              <View style={styles.historyDate}>
                <Text style={styles.historyDateText}>{item.date}</Text>
                <Text style={styles.historyRides}>{item.rides} courses</Text>
              </View>
              <Text style={styles.historyAmount}>+{item.amount.toLocaleString()} FCFA</Text>
            </View>
          </Card>
        ))}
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
  balanceLabel: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
  balanceAmount: { fontSize: 40, fontWeight: 'bold', color: '#10b981', marginBottom: 4 },
  balanceSub: { fontSize: 14, color: '#9ca3af' },
  stats: { flexDirection: 'row', padding: 20, gap: 12 },
  statCard: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', marginBottom: 16 },
  withdrawLabel: { fontSize: 14, color: '#6b7280', marginBottom: 16 },
  history: { padding: 20 },
  historyItem: { marginBottom: 12 },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {},
  historyDateText: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  historyRides: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  historyAmount: { fontSize: 18, fontWeight: 'bold', color: '#10b981' },
});
