import { create } from 'zustand';
import { User, LoginResponse, RegisterResponse } from '../services/apiClient';
import { apiClient } from '../services/apiClient';
import { storageService } from '../services/storageService';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role: 'CLIENT' | 'DRIVER';
    vehicleType?: 'VTC' | 'TAXI';
    vehiclePlate?: string;
    vehicleModel?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  loadUserFromStorage: () => Promise<void>;
  clearError: () => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });

    try {
      const response: LoginResponse = await apiClient.login(email, password);

      if (response.success && response.user && response.token) {
        // Store token in API client
        apiClient.setToken(response.token);

        // Store in local storage
        await storageService.setAuthToken(response.token);
        await storageService.setUserData(response.user);

        // Store in client or driver specific storage based on role
        if (response.user.role === 'DRIVER') {
          await storageService.setDriverData(response.user);
        } else if (response.user.role === 'CLIENT') {
          await storageService.setClientData(response.user);
        }

        set({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Échec de la connexion',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la connexion',
        isLoading: false,
      });
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });

    try {
      const response: RegisterResponse = await apiClient.register(data);

      if (response.success && response.user && response.token) {
        // Store token in API client
        apiClient.setToken(response.token);

        // Store in local storage
        await storageService.setAuthToken(response.token);
        await storageService.setUserData(response.user);

        // Store in client or driver specific storage based on role
        if (response.user.role === 'DRIVER') {
          await storageService.setDriverData(response.user);
        } else if (response.user.role === 'CLIENT') {
          await storageService.setClientData(response.user);
        }

        set({
          user: response.user,
          token: response.token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Échec de l\'inscription',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de l\'inscription',
        isLoading: false,
      });
    }
  },

  logout: async () => {
    set({ isLoading: true });

    try {
      // Clear all storage
      await storageService.clearAll();

      // Clear API client token
      apiClient.clearToken();

      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error during logout:', error);
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  loadUserFromStorage: async () => {
    set({ isLoading: true });

    try {
      const token = await storageService.getAuthToken();
      const user = await storageService.getUserData();

      if (token && user) {
        apiClient.setToken(token);
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('Error loading user from storage:', error);
      set({
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),

  setUser: (user: User) => set({ user }),
}));

// Auth Provider component for React
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const loadUserFromStorage = useAuthStore((state) => state.loadUserFromStorage);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    loadUserFromStorage();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});
