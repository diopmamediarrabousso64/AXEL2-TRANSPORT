import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../shared/ui/Card';
import { Button } from '../../shared/ui/Button';
import { useAuthStore } from '../../shared/state/authStore';

export const DriverSettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { logout } = useAuthStore();

  const settingsItems = [
    { id: '1', icon: 'person-outline', title: 'Profil', subtitle: 'Informations personnelles' },
    { id: '2', icon: 'car-outline', title: 'Véhicule', subtitle: 'Détails du véhicule' },
    { id: '3', icon: 'card-outline', title: 'Paiement', subtitle: 'Méthodes de retrait' },
    { id: '4', icon: 'notifications-outline', title: 'Notifications', subtitle: 'Préférences' },
    { id: '5', icon: 'shield-checkmark-outline', title: 'Sécurité', subtitle: 'Mot de passe, 2FA' },
    { id: '6', icon: 'help-circle-outline', title: 'Aide', subtitle: 'Support et FAQ' },
    { id: '7', icon: 'document-text-outline', title: 'Conditions', subtitle: 'CGU et politique' },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Paramètres</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <Card padding={20}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#10b981" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Mamadou Diop</Text>
            <Text style={styles.profilePhone}>+221 77 123 45 67</Text>
            <Text style={styles.profileVehicle}>Toyota Corolla - DK 1234 AB</Text>
          </View>
        </View>
      </Card>

      <View style={styles.settingsList}>
        {settingsItems.map((item) => (
          <TouchableOpacity key={item.id}>
            <Card padding={16} style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Ionicons name={item.icon as any} size={24} color="#10b981" />
                </View>
                <View style={styles.settingInfo}>
                  <Text style={styles.settingTitle}>{item.title}</Text>
                  <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
            </Card>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.version}>
        <Text style={styles.versionText}>AXEL Driver v1.0.0</Text>
        <Text style={styles.versionSub}>GREEN T SARL © 2026</Text>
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
  profileHeader: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  profilePhone: { fontSize: 14, color: '#6b7280', marginTop: 2 },
  profileVehicle: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  settingsList: { padding: 20 },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  settingSubtitle: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  version: {
    padding: 20,
    alignItems: 'center',
    paddingBottom: 40,
  },
  versionText: { fontSize: 14, color: '#6b7280' },
  versionSub: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
});
