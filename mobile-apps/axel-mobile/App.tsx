import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Client App Screens
import { ClientLoginScreen } from './app/client/screens/LoginScreen';
import { ClientRegisterScreen } from './app/client/screens/RegisterScreen';
import { ClientHomeScreen } from './app/client/screens/HomeScreen';
import { ClientActiveRideScreen } from './app/client/screens/ActiveRideScreen';
import { ClientHistoryScreen } from './app/client/screens/HistoryScreen';
import { ClientPaymentScreen } from './app/client/screens/PaymentScreen';
import { ClientNotificationsScreen } from './app/client/screens/NotificationsScreen';

// Driver App Screens
import { DriverLoginScreen } from './app/driver/screens/LoginScreen';
import { DriverRegisterScreen } from './app/driver/screens/RegisterScreen';
import { DriverHomeScreen } from './app/driver/screens/HomeScreen';
import { DriverActiveRideScreen } from './app/driver/screens/ActiveRideScreen';
import { DriverRequestsScreen } from './app/driver/screens/RequestsScreen';
import { DriverEarningsScreen } from './app/driver/screens/EarningsScreen';
import { DriverSettingsScreen } from './app/driver/screens/SettingsScreen';

import { AuthProvider } from './app/shared/state/authStore';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <Stack.Navigator
            initialRouteName="ClientLogin"
            screenOptions={{
              headerShown: true,
              headerStyle: {
                backgroundColor: '#10b981',
              },
              headerTintColor: '#ffffff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }}
          >
            {/* Client App Navigation */}
            <Stack.Screen
              name="ClientLogin"
              component={ClientLoginScreen}
              options={{ headerShown: false, title: 'AXEL Client' }}
            />
            <Stack.Screen
              name="ClientRegister"
              component={ClientRegisterScreen}
              options={{ headerShown: false, title: 'Inscription Client' }}
            />
            <Stack.Screen
              name="ClientHome"
              component={ClientHomeScreen}
              options={{ title: 'Mobilité Totale' }}
            />
            <Stack.Screen
              name="ClientActiveRide"
              component={ClientActiveRideScreen}
              options={{ title: 'Course en cours' }}
            />
            <Stack.Screen
              name="ClientHistory"
              component={ClientHistoryScreen}
              options={{ title: 'Mes courses' }}
            />
            <Stack.Screen
              name="ClientPayment"
              component={ClientPaymentScreen}
              options={{ title: 'Moyens de paiement' }}
            />
            <Stack.Screen
              name="ClientNotifications"
              component={ClientNotificationsScreen}
              options={{ title: 'Notifications' }}
            />

            {/* Driver App Navigation */}
            <Stack.Screen
              name="DriverLogin"
              component={DriverLoginScreen}
              options={{ headerShown: false, title: 'AXEL Driver' }}
            />
            <Stack.Screen
              name="DriverRegister"
              component={DriverRegisterScreen}
              options={{ headerShown: false, title: 'Inscription Chauffeur' }}
            />
            <Stack.Screen
              name="DriverHome"
              component={DriverHomeScreen}
              options={{ title: 'Gain & Navigation' }}
            />
            <Stack.Screen
              name="DriverActiveRide"
              component={DriverActiveRideScreen}
              options={{ title: 'Course active' }}
            />
            <Stack.Screen
              name="DriverRequests"
              component={DriverRequestsScreen}
              options={{ title: 'Demandes de course' }}
            />
            <Stack.Screen
              name="DriverEarnings"
              component={DriverEarningsScreen}
              options={{ title: 'Mes gains' }}
            />
            <Stack.Screen
              name="DriverSettings"
              component={DriverSettingsScreen}
              options={{ title: 'Paramètres' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
