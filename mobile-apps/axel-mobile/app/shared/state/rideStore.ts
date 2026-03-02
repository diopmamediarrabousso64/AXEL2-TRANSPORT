import { create } from 'zustand';
import { Ride } from '../services/apiClient';
import { apiClient } from '../services/apiClient';
import { storageService } from '../services/storageService';

interface RideState {
  activeRide: Ride | null;
  rideHistory: Ride[];
  isLoading: boolean;
  error: string | null;

  // Actions
  createRide: (rideData: Partial<Ride>) => Promise<void>;
  getRide: (rideId: string) => Promise<void>;
  getRideHistory: (clientId: string) => Promise<void>;
  updateRideStatus: (rideId: string, status: string, driverId?: string) => Promise<void>;
  setActiveRide: (ride: Ride | null) => Promise<void>;
  clearActiveRide: () => Promise<void>;
  clearError: () => void;
}

export const useRideStore = create<RideState>((set, get) => ({
  activeRide: null,
  rideHistory: [],
  isLoading: false,
  error: null,

  createRide: async (rideData: Partial<Ride>) => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.createRide(rideData);

      if (response.success && response.ride) {
        // Store as active ride
        await storageService.setActiveRide(response.ride);
        set({
          activeRide: response.ride,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la création de la course',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la création de la course',
        isLoading: false,
      });
    }
  },

  getRide: async (rideId: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.getRide(rideId);

      if (response.success && response.ride) {
        set({
          activeRide: response.ride,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la récupération de la course',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la récupération de la course',
        isLoading: false,
      });
    }
  },

  getRideHistory: async (clientId: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.getClientRides(clientId);

      if (response.success && response.rides) {
        set({
          rideHistory: response.rides,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la récupération de l\'historique',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la récupération de l\'historique',
        isLoading: false,
      });
    }
  },

  updateRideStatus: async (rideId: string, status: string, driverId?: string) => {
    set({ isLoading: true, error: null });

    try {
      const response = await apiClient.updateRideStatus(rideId, status, driverId);

      if (response.success && response.ride) {
        await storageService.setActiveRide(response.ride);
        set({
          activeRide: response.ride,
          isLoading: false,
        });
      } else {
        set({
          error: response.error || 'Erreur lors de la mise à jour',
          isLoading: false,
        });
      }
    } catch (error: any) {
      set({
        error: error.message || 'Erreur lors de la mise à jour',
        isLoading: false,
      });
    }
  },

  setActiveRide: async (ride: Ride | null) => {
    if (ride) {
      await storageService.setActiveRide(ride);
    } else {
      await storageService.removeActiveRide();
    }
    set({ activeRide: ride });
  },

  clearActiveRide: async () => {
    await storageService.removeActiveRide();
    set({ activeRide: null });
  },

  clearError: () => set({ error: null }),
}));
