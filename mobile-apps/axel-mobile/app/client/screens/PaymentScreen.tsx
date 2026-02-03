import React, { useState } from 'react';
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
import { Input } from '../../shared/ui/Input';
import { useAuthStore } from '../../shared/state/authStore';

interface PaymentMethod {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  balance?: string;
}

export const ClientPaymentScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: 'WAVE',
      name: 'Wave',
      icon: 'card',
      color: '#007bff',
      balance: '125,000 FCFA',
    },
    {
      id: 'ORANGE_MONEY',
      name: 'Orange Money',
      icon: 'card-outline',
      color: '#ff7900',
      balance: '75,500 FCFA',
    },
    {
      id: 'MASTERCARD',
      name: 'Mastercard **** 4242',
      icon: 'card',
      color: '#eb001b',
    },
    {
      id: 'VISA',
      name: 'Visa **** 1234',
      icon: 'card',
      color: '#1a1f71',
    },
  ]);

  const [showAddPayment, setShowAddPayment] = useState(false);
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newExpiry, setNewExpiry] = useState('');
  const [newCvv, setNewCvv] = useState('');

  const handleSetDefault = (methodId: string) => {
    Alert.alert('Méthode par défaut', 'Cette méthode sera utilisée par défaut pour les courses');
  };

  const handleAddPayment = () => {
    Alert.alert('Ajouter', 'Méthode de paiement ajoutée avec succès');
    setShowAddPayment(false);
  };

  const handleDeletePayment = (methodId: string) => {
    Alert.alert(
      'Supprimer',
      'Êtes-vous sûr de vouloir supprimer cette méthode de paiement?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          onPress: () => {
            setPaymentMethods((prev) => prev.filter((m) => m.id !== methodId));
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moyens de paiement</Text>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceContainer}>
        <Card padding={24}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>Solde AXEL</Text>
            <TouchableOpacity>
              <Ionicons name="ellipsis-horizontal" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>
          <Text style={styles.balanceAmount}>200,500 FCFA</Text>
          <Text style={styles.balanceSubtext}>Disponible pour vos courses</Text>
        </Card>
      </View>

      {/* Payment Methods */}
      <View style={styles.paymentSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Méthodes enregistrées</Text>
          <TouchableOpacity onPress={() => setShowAddPayment(true)}>
            <View style={styles.addButton}>
              <Ionicons name="add" size={20} color="#10b981" />
              <Text style={styles.addButtonText}>Ajouter</Text>
            </View>
          </TouchableOpacity>
        </View>

        {paymentMethods.map((method) => (
          <Card key={method.id} padding={16} style={styles.paymentCard}>
            <View style={styles.paymentMethod}>
              <View
                style={[styles.methodIcon, { backgroundColor: `${method.color}20` }]}
              >
                <Ionicons name={method.icon} size={28} color={method.color} />
              </View>
              <View style={styles.methodInfo}>
                <Text style={styles.methodName}>{method.name}</Text>
                {method.balance && (
                  <Text style={styles.methodBalance}>{method.balance}</Text>
                )}
              </View>
              <View style={styles.methodActions}>
                <TouchableOpacity
                  onPress={() => handleSetDefault(method.id)}
                  style={styles.actionButton}
                >
                  <Ionicons name="star-outline" size={20} color="#6b7280" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeletePayment(method.id)}
                  style={styles.actionButton}
                >
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        ))}
      </View>

      {/* Add Payment Modal */}
      {showAddPayment && (
        <Card padding={20}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Ajouter une carte</Text>
            <TouchableOpacity onPress={() => setShowAddPayment(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          <Input
            label="Numéro de carte"
            placeholder="1234 5678 9012 3456"
            value={newCardNumber}
            onChangeText={setNewCardNumber}
            icon="card-outline"
            keyboardType="number-pad"
            maxLength={19}
          />

          <View style={styles.expiryCvvContainer}>
            <View style={styles.expiryCvv}>
              <Input
                label="Expiration"
                placeholder="MM/AA"
                value={newExpiry}
                onChangeText={setNewExpiry}
                keyboardType="number-pad"
                maxLength={5}
              />
            </View>
            <View style={styles.expiryCvv}>
              <Input
                label="CVV"
                placeholder="123"
                value={newCvv}
                onChangeText={setNewCvv}
                keyboardType="number-pad"
                maxLength={3}
                secureTextEntry
              />
            </View>
          </View>

          <Button
            title="Ajouter la carte"
            onPress={handleAddPayment}
            fullWidth
          />
        </Card>
      )}

      {/* Payment History */}
      <View style={styles.paymentSection}>
        <Text style={styles.sectionTitle}>Historique récent</Text>

        <Card padding={0}>
          {[
            { id: 1, type: 'Course VTC', amount: 4500, date: 'Aujourd\'hui, 14:30' },
            { id: 2, type: 'Recharge Wave', amount: 20000, date: 'Hier, 10:15' },
            { id: 3, type: 'Course Taxi', amount: 2500, date: 'Hier, 08:45' },
            { id: 4, type: 'Recharge Orange', amount: 10000, date: '12 Jan, 16:20' },
          ].map((item) => (
            <View key={item.id} style={styles.transactionItem}>
              <View style={styles.transactionIcon}>
                <Ionicons
                  name={item.type.includes('Course') ? 'car' : 'card'}
                  size={20}
                  color={item.type.includes('Course') ? '#10b981' : '#3b82f6'}
                />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionType}>{item.type}</Text>
                <Text style={styles.transactionDate}>{item.date}</Text>
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  {
                    color: item.type.includes('Course')
                      ? '#ef4444'
                      : '#10b981',
                  },
                ]}
              >
                {item.type.includes('Course') ? '-' : '+'}
                {item.amount.toLocaleString()} FCFA
              </Text>
            </View>
          ))}
        </Card>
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
  balanceContainer: {
    padding: 20,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: 14,
    color: '#9ca3af',
  },
  paymentSection: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
    marginLeft: 4,
  },
  paymentCard: {
    marginBottom: 12,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  methodIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  methodInfo: {
    flex: 1,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  methodBalance: {
    fontSize: 14,
    color: '#6b7280',
  },
  methodActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  expiryCvvContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  expiryCvv: {
    flex: 1,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#6b7280',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
