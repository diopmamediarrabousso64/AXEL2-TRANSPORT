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

export const DriverLoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const { login, user, isAuthenticated, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // If already authenticated as driver, redirect to home
    if (isAuthenticated && user?.role === 'DRIVER') {
      navigation.navigate('DriverHome' as never);
    }
  }, [isAuthenticated, user]);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    await login(email, password);

    // Navigation is handled by the useEffect above
  };

  const handleQuickLogin = async (testEmail: string, testPassword: string) => {
    await login(testEmail, testPassword);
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
          <Text style={styles.welcome}>Espace Chauffeur</Text>
          <Text style={styles.welcomeSub}>
            Connectez-vous pour commencer à gagner
          </Text>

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
            label="Mot de passe"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            icon="lock-closed-outline"
            secureTextEntry
          />

          <Button
            title="Se connecter"
            onPress={handleLogin}
            loading={isLoading}
            fullWidth
          />

          <TouchableOpacity
            onPress={() => navigation.navigate('DriverRegister' as never)}
            style={styles.registerLink}
          >
            <Text style={styles.registerLinkText}>
              Pas encore de compte ? S'inscrire
            </Text>
          </TouchableOpacity>
        </Card>

        <Card padding={20}>
          <Text style={styles.testTitle}>Comptes de test</Text>
          <Button
            title="🚗 Chauffeur Test"
            variant="outline"
            onPress={() =>
              handleQuickLogin('driver.test@axel.sn', 'Drive1234')
            }
            fullWidth
            style={styles.testButton}
          />
          <Button
            title="👤 Client Test"
            variant="secondary"
            onPress={() =>
              handleQuickLogin('client.test@axel.sn', 'Client1234')
            }
            fullWidth
            style={styles.testButton}
          />
        </Card>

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
  registerLink: {
    alignItems: 'center',
    marginTop: 16,
  },
  registerLinkText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  testTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  testButton: {
    marginTop: 12,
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
