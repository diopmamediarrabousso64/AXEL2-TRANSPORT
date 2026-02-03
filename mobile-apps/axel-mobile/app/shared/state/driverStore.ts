import { create } from 'zustand';
import { Driver, Ride } from '../services/apiClient';
import { apiClient } from '../services/apiClient';
import { storageService } from '../services/storageService';

interface DriverState {
  driver: Driver | null;
  isOnline: boolean;
  isBoostMode: boolean;
  pendingRides: Ride[];
  todayEarnings: number;
  todayRides: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  setDriver: (driver: Driver) => Promise<void>;
  getDriver: (driverId: string) => Promise<void>;
  updateStatus: (isOnline: boolean) => Promise<void>;
  getPendingRides: () => Promise<void>;
  toggleBoostMode: () => void;
  acceptRide: (ride: Ride) => void;
  rejectRide: (ride: Ride) => void;
  clearError: () => void;
}

export const useDriverStore = create<DriverState>((set, get) => ({
  driver: null,
  isOnline: false,
  isBoostMode: false,
  pendingRides: [],
  todayEarnings: 0,
  todayRides: 0,
  isLoading: false,
  error: null,

  setDriver: async (driver: Driver) => {
    set({
      driver,
      isOnline: driver.isOnline,
    });
    await storageService.setDriverData(driver);
  },

  getDriver: async (driverId: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.getDriver(driverId);

      if (response.success && response.driver) {
        set({
          driver: response.driver,
          isOnline: response.driver.isOnline,
          todayEarnings: response.driver.totalEarnings,
          todayRides: response.driver.totalRides,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la récupération du chauffeur',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la récupération du chauffeur',
        isLoading: false,
      });
    }
  },

  updateStatus: async (isOnline: boolean) => {
    const { driver } = get();
    if (!driver) return;

    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.updateDriverStatus(driver.id, isOnline);

      if (response.success && response.driver) {
        set({
          isOnline: response.driver.isOnline,
          driver: response.driver,
          isLoading: false,
        });
        await storageService.setDriverData(response.driver);
      } else {
        set({
          error: response.error || 'Erreur lors de la mise à jour du statut',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la mise à jour du statut',
        isLoading: false,
      });
    }
  },

  getPendingRides: async () => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.getPendingRides();

      if (response.success && response.rides) {
        set({
          pendingRides: response.rides,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la récupération des demandes',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la récupération des demandes',
        isLoading: false,
      });
    }
  },

  toggleBoostMode: () => {
    const currentBoost = get().isBoostMode;
    set({ isBoostMode: !currentBoost });
  },

  acceptRide: (ride: Ride) => {
    const { pendingRides } = get();
    set({
      pendingRides: pendingRides.filter((r) => r.id !== ride.id),
    });
  },

  rejectRide: (ride: Ride) => {
    const { pendingRides } = get();
    set({
      pendingRides: pendingRides.filter((r) => r.id !== ride.id),
    });
  },

  clearError: () => set({ error: null }),
}));
