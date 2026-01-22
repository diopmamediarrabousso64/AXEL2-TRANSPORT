import * as Location from 'expo-location';
import { apiClient } from './apiClient';

export interface LocationData {
  latitude: number;
  longitude: number;
  altitude?: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

export class GPSTracker {
  private subscription: Location.LocationSubscription | null = null;
  private driverId: string | null = null;
  private isTracking: boolean = false;
  private updateInterval: number = 3000; // 3 seconds default
  private updateTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeLocationServices();
  }

  private async initializeLocationServices(): Promise<void> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        console.error('Location permission not granted');
        return;
      }

      // Request background permissions for driver tracking
      const { status: backgroundStatus } =
        await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus === 'granted') {
        console.log('Background location permission granted');
      }
    } catch (error) {
      console.error('Error initializing location services:', error);
    }
  }

  async startDriverTracking(driverId: string): Promise<void> {
    if (this.isTracking) {
      console.log('Already tracking driver');
      return;
    }

    this.driverId = driverId;
    this.isTracking = true;

    try {
      // Start watching position
      this.subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          distanceInterval: 10, // Update every 10 meters
          timeInterval: this.updateInterval, // Update every 3 seconds
        },
        (location) => {
          this.handleLocationUpdate(location);
        }
      );

      console.log(`Started tracking driver: ${driverId}`);
    } catch (error) {
      console.error('Error starting driver tracking:', error);
      this.isTracking = false;
    }
  }

  async startClientTracking(): Promise<any> {
    try {
      // Get current location once (for ride booking)
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return location;
    } catch (error) {
      console.error('Error getting client location:', error);
      throw error;
    }
  }

  private async handleLocationUpdate(location: Location.LocationObject): Promise<void> {
    if (!this.driverId || !this.isTracking) {
      return;
    }

    const { latitude, longitude, altitude, accuracy, heading, speed } = location.coords;

    // Send location update to server
    try {
      await apiClient.updateDriverLocation(
        this.driverId,
        latitude,
        longitude,
        heading || 0,
        speed || 0
      );
      console.log(`Location updated: ${latitude}, ${longitude}`);
    } catch (error) {
      console.error('Error updating location:', error);
    }
  }

  stopTracking(): void {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }

    if (this.updateTimer) {
      clearInterval(this.updateTimer);
      this.updateTimer = null;
    }

    this.isTracking = false;
    this.driverId = null;
    console.log('Stopped tracking');
  }

  async getCurrentLocation(): Promise<LocationData> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude,
        accuracy: location.coords.accuracy,
        heading: location.coords.heading,
        speed: location.coords.speed,
        timestamp: location.timestamp,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      throw error;
    }
  }

  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  setUpdateInterval(intervalMs: number): void {
    this.updateInterval = intervalMs;
    // Restart tracking if needed to apply new interval
    if (this.isTracking && this.driverId) {
      this.stopTracking();
      this.startDriverTracking(this.driverId);
    }
  }
}

// Singleton instance
export const gpsTracker = new GPSTracker();
