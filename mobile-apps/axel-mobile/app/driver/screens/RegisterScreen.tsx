import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Input } from '../../shared/ui/Input';
import { Button } from '../../shared/ui/Button';
import { Card } from '../../shared/ui/Card';
import { useAuthStore } from '../../shared/state/authStore';

export const DriverRegisterScreen: React.FC = () => {
  const navigation = useNavigation();
  const { register, user, isAuthenticated } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [vehicleType, setVehicleType] = useState<'VTC' | 'TAXI'>('VTC');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');

  useEffect(() => {
    if (isAuthenticated && user?.role === 'DRIVER') {
      navigation.navigate('DriverHome' as never);
    }
  }, [isAuthenticated, user]);

  const handleRegister = async () => {
    if (!name || !email || !phone || !password || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    if (!vehiclePlate || !vehicleModel) {
      Alert.alert('Erreur', 'Veuillez remplir les informations du véhicule');
      return;
    }

    await register({
      email,
      password,
      name,
      phone,
      role: 'DRIVER',
      vehicleType,
      vehiclePlate,
      vehicleModel,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>🚗</Text>
          <Text style={styles.title}>AXEL</Text>
          <Text style={styles.subtitle}>Gain & Navigation</Text>
        </View>

        <Card padding={24}>
          <Text style={styles.welcome}>Créer un compte Chauffeur</Text>
          <Text style={styles.welcomeSub}>
            Rejoignez AXEL pour gagner de l'argent
          </Text>

          <Input
            label="Nom complet"
            placeholder="Votre nom"
            value={name}
            onChangeText={setName}
            icon="person-outline"
            autoCapitalize="words"
          />

          <Input
            label="Email"
            placeholder="votre@email.com"
            value={email}
            onChangeText={setEmail}
            icon="mail-outline"
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Input
            label="Téléphone"
            placeholder="+221 77 123 45 67"
            value={phone}
            onChangeText={setPhone}
            icon="call-outline"
            keyboardType="phone-pad"
          />

          <Input
            label="Mot de passe"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <Input
            label="Confirmer le mot de passe"
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <View style={styles.vehicleSection}>
            <Text style={styles.sectionLabel}>Type de véhicule</Text>
            <View style={styles.vehicleOptions}>
              <TouchableOpacity
                style={[
                  styles.vehicleOption,
                  vehicleType === 'VTC' && styles.vehicleOptionSelected,
                ]}
                onPress={() => setVehicleType('VTC')}
              >
                <Text
                  style={[
                    styles.vehicleOptionText,
                    vehicleType === 'VTC' && styles.vehicleOptionTextSelected,
                  ]}
                >
                  VTC
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.vehicleOption,
                  vehicleType === 'TAXI' && styles.vehicleOptionSelected,
                ]}
                onPress={() => setVehicleType('TAXI')}
              >
                <Text
                  style={[
                    styles.vehicleOptionText,
                    vehicleType === 'TAXI' && styles.vehicleOptionTextSelected,
                  ]}
                >
                  Taxi
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Input
            label="Plaque d'immatriculation"
            placeholder="DK 1234 AB"
            value={vehiclePlate}
            onChangeText={setVehiclePlate}
            icon="car-outline"
            autoCapitalize="characters"
          />

          <Input
            label="Modèle du véhicule"
            placeholder="Ex: Toyota Corolla"
            value={vehicleModel}
            onChangeText={setVehicleModel}
            icon="car-sport"
            autoCapitalize="words"
          />

          <Button
            title="S'inscrire"
            onPress={handleRegister}
            fullWidth
          />

          <View style={styles.termsContainer}>
            <Text style={styles.termsText}>
              En vous inscrivant, vous acceptez nos{' '}
              <Text style={styles.termsLink}>Conditions d'utilisation</Text>
              {' '}et{' '}
              <Text style={styles.termsLink}>Politique de confidentialité</Text>
            </Text>
          </View>
        </Card>

        <TouchableOpacity
          onPress={() => navigation.navigate('DriverLogin' as never)}
          style={styles.loginLink}
        >
          <Text style={styles.loginLinkText}>
            Déjà un compte ? Se connecter
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            GREEN T SARL © 2026
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: '#6b7280',
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeSub: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 24,
    textAlign: 'center',
  },
  vehicleSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  vehicleOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  vehicleOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    alignItems: 'center',
  },
  vehicleOptionSelected: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  vehicleOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  vehicleOptionTextSelected: {
    color: '#ffffff',
  },
  termsContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  termsText: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  termsLink: {
    color: '#10b981',
    fontWeight: '600',
  },
  loginLink: {
    alignItems: 'center',
    marginTop: 20,
  },
  loginLinkText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 40,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});
