import axios, { AxiosInstance, AxiosError } from 'axios';

export interface User {
  id: string;
  email: string;
  role: 'CLIENT' | 'DRIVER' | 'ADMIN';
  name?: string;
  phone?: string;
}

export interface LoginResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}

export interface RegisterResponse {
  success: boolean;
  user?: User;
  driver?: any;
  client?: any;
  token?: string;
  message?: string;
  error?: string;
}

export interface Ride {
  id: string;
  clientId: string;
  driverId?: string;
  pickupAddress: string;
  destinationAddress: string;
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  vehicleType: 'VTC' | 'TAXI' | 'INTERMODAL';
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  price: number;
  commission: number;
  distance?: number;
  duration?: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Driver {
  id: string;
  userId: string;
  name: string;
  phone: string;
  vehicleType: 'VTC' | 'TAXI';
  vehiclePlate: string;
  vehicleModel: string;
  isOnline: boolean;
  currentLat?: number;
  currentLng?: number;
  rating: number;
  totalRides: number;
  totalEarnings: number;
}

export interface Payment {
  id: string;
  rideId: string;
  amount: number;
  method: 'WAVE' | 'ORANGE_MONEY' | 'MASTERCARD' | 'VISA' | 'CASH';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  transactionId?: string;
}

export interface LocationUpdate {
  driverId: string;
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'RIDE_REQUEST' | 'RIDE_ACCEPTED' | 'RIDE_STARTED' | 'RIDE_COMPLETED' | 'PAYMENT' | 'ALERT';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

class APIClient {
  private client: AxiosInstance;
  private baseURL: string;
  private token: string | null = null;

  constructor() {
    // Using the same port as web app (3000) - API requests will be proxied
    this.baseURL = 'http://localhost:3000/api';
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load token from storage on initialization
    this.loadToken();

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.clearToken();
        }
        return Promise.reject(error);
      }
    );
  }

  private async loadToken(): Promise<void> {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      this.token = await AsyncStorage.getItem('authToken');
    } catch (error) {
      console.error('Error loading token:', error);
    }
  }

  public setToken(token: string): void {
    this.token = token;
  }

  public clearToken(): void {
    this.token = null;
  }

  // Authentication
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response = await this.client.post<LoginResponse>('/auth/login', {
        email,
        password,
      });
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: 'Échec de la connexion. Veuillez vérifier vos identifiants.',
      };
    }
  }

  async register(data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role: 'CLIENT' | 'DRIVER';
    vehicleType?: 'VTC' | 'TAXI';
    vehiclePlate?: string;
    vehicleModel?: string;
  }): Promise<RegisterResponse> {
    try {
      const response = await this.client.post<RegisterResponse>('/auth/register', data);
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: 'Erreur lors de l\'inscription. Veuillez réessayer.',
      };
    }
  }

  // Rides
  async createRide(rideData: Partial<Ride>): Promise<{ success: boolean; ride?: Ride; error?: string }> {
    try {
      const response = await this.client.post<{ success: boolean; ride?: Ride }>('/rides', rideData);
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la création de la course',
      };
    }
  }

  async getRide(rideId: string): Promise<{ success: boolean; ride?: Ride; error?: string }> {
    try {
      const response = await this.client.get<{ success: boolean; ride?: Ride }>(`/rides/${rideId}`);
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la récupération de la course',
      };
    }
  }

  async getClientRides(clientId: string): Promise<{ success: boolean; rides?: Ride[]; error?: string }> {
    try {
      const response = await this.client.get<{ success: boolean; rides?: Ride[] }>(
        `/rides?clientId=${clientId}`
      );
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la récupération des courses',
      };
    }
  }

  async getPendingRides(): Promise<{ success: boolean; rides?: Ride[]; error?: string }> {
    try {
      const response = await this.client.get<{ success: boolean; rides?: Ride[] }>('/rides?status=PENDING');
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la récupération des demandes',
      };
    }
  }

  async updateRideStatus(
    rideId: string,
    status: string,
    driverId?: string
  ): Promise<{ success: boolean; ride?: Ride; error?: string }> {
    try {
      const response = await this.client.patch<{ success: boolean; ride?: Ride }>(`/rides/${rideId}`, {
        status,
        driverId,
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la mise à jour de la course',
      };
    }
  }

  // Drivers
  async updateDriverStatus(
    driverId: string,
    isOnline: boolean
  ): Promise<{ success: boolean; driver?: Driver; error?: string }> {
    try {
      const response = await this.client.patch<{ success: boolean; driver?: Driver }>(
        `/drivers/${driverId}`,
        { isOnline }
      );
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la mise à jour du statut',
      };
    }
  }

  async updateDriverLocation(
    driverId: string,
    lat: number,
    lng: number,
    heading?: number,
    speed?: number
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await this.client.patch<{ success: boolean }>(`/drivers/${driverId}/location`, {
        lat,
        lng,
        heading,
        speed,
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la mise à jour de la position',
      };
    }
  }

  async getDriver(driverId: string): Promise<{ success: boolean; driver?: Driver; error?: string }> {
    try {
      const response = await this.client.get<{ success: boolean; driver?: Driver }>(`/drivers/${driverId}`);
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la récupération du chauffeur',
      };
    }
  }

  // Payments
  async processPayment(
    rideId: string,
    method: string,
    phoneNumber?: string
  ): Promise<{ success: boolean; payment?: Payment; error?: string }> {
    try {
      const response = await this.client.post<{ success: boolean; payment?: Payment }>('/payments/process', {
        rideId,
        method,
        phoneNumber,
      });
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors du traitement du paiement',
      };
    }
  }

  // Admin Dashboard
  async getDashboardData(): Promise<{
    success: boolean;
    data?: {
      totalRevenue: number;
      activeRides: number;
      onlineDrivers: number;
      weatherData: any;
      demandZones: any[];
    };
    error?: string;
  }> {
    try {
      const response = await this.client.get('/admin/dashboard');
      return response.data;
    } catch (error) {
      return {
        success: false,
        error: 'Erreur lors de la récupération des données',
      };
    }
  }
}

// Singleton instance
export const apiClient = new APIClient();
