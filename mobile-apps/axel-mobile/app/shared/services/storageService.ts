import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StorageKeys {
  AUTH_TOKEN: string;
  USER_DATA: string;
  DRIVER_DATA: string;
  CLIENT_DATA: string;
  ACTIVE_RIDE: string;
  NOTIFICATIONS: string;
  SETTINGS: string;
}

const STORAGE_KEYS: StorageKeys = {
  AUTH_TOKEN: '@axel_auth_token',
  USER_DATA: '@axel_user_data',
  DRIVER_DATA: '@axel_driver_data',
  CLIENT_DATA: '@axel_client_data',
  ACTIVE_RIDE: '@axel_active_ride',
  NOTIFICATIONS: '@axel_notifications',
  SETTINGS: '@axel_settings',
};

class StorageService {
  // Auth
  async setAuthToken(token: string): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      console.error('Error storing auth token:', error);
      throw error;
    }
  }

  async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  async removeAuthToken(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error removing auth token:', error);
    }
  }

  // User data
  async setUserData(data: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Error storing user data:', error);
      throw error;
    }
  }

  async getUserData(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  async removeUserData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA);
    } catch (error) {
      console.error('Error removing user data:', error);
    }
  }

  // Driver data
  async setDriverData(data: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DRIVER_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Error storing driver data:', error);
      throw error;
    }
  }

  async getDriverData(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DRIVER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting driver data:', error);
      return null;
    }
  }

  async removeDriverData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.DRIVER_DATA);
    } catch (error) {
      console.error('Error removing driver data:', error);
    }
  }

  // Client data
  async setClientData(data: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CLIENT_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Error storing client data:', error);
      throw error;
    }
  }

  async getClientData(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CLIENT_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting client data:', error);
      return null;
    }
  }

  async removeClientData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.CLIENT_DATA);
    } catch (error) {
      console.error('Error removing client data:', error);
    }
  }

  // Active ride
  async setActiveRide(rideData: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_RIDE, JSON.stringify(rideData));
    } catch (error) {
      console.error('Error storing active ride:', error);
      throw error;
    }
  }

  async getActiveRide(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_RIDE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error getting active ride:', error);
      return null;
    }
  }

  async removeActiveRide(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.ACTIVE_RIDE);
    } catch (error) {
      console.error('Error removing active ride:', error);
    }
  }

  // Notifications
  async setNotifications(notifications: any[]): Promise<void> {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(notifications)
      );
    } catch (error) {
      console.error('Error storing notifications:', error);
      throw error;
    }
  }

  async getNotifications(): Promise<any[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  }

  async addNotification(notification: any): Promise<void> {
    try {
      const notifications = await this.getNotifications();
      notifications.unshift(notification);
      await AsyncStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(notifications)
      );
    } catch (error) {
      console.error('Error adding notification:', error);
      throw error;
    }
  }

  async clearNotifications(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  }

  // Settings
  async setSettings(settings: any): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error storing settings:', error);
      throw error;
    }
  }

  async getSettings(): Promise<any> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error('Error getting settings:', error);
      return {};
    }
  }

  // Clear all data (logout)
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.USER_DATA,
        STORAGE_KEYS.DRIVER_DATA,
        STORAGE_KEYS.CLIENT_DATA,
        STORAGE_KEYS.ACTIVE_RIDE,
      ]);
      console.log('All storage cleared');
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }

  // Debug method to see all stored data
  async getAllKeys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  }

  async clearAllCompletely(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('All AsyncStorage data cleared');
    } catch (error) {
      console.error('Error clearing all AsyncStorage:', error);
      throw error;
    }
  }
}

// Singleton instance
export const storageService = new StorageService();
