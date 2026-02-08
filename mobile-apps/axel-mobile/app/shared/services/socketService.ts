import { io, Socket } from 'socket.io-client';

export interface SocketEvent {
  type: string;
  data: any;
}

export interface RideRequestEvent {
  rideId: string;
  clientId: string;
  pickupAddress: string;
  destinationAddress: string;
  price: number;
  vehicleType: string;
}

export interface RideUpdateEvent {
  rideId: string;
  status: string;
  driverId?: string;
  message?: string;
}

export interface LocationUpdateEvent {
  driverId: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
}

class SocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 3000; // 3 seconds

  connect(): void {
    if (this.socket?.connected) {
      console.log('Socket already connected');
      return;
    }

    // Using the gateway approach with XTransformPort
    // Note: For WebSocket, we use port 3003 which will be the tracking service
    const SOCKET_URL = '/?XTransformPort=3003';

    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: this.reconnectDelay,
      reconnectionAttempts: this.maxReconnectAttempts,
    });

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.socket?.disconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Custom event handlers
    this.socket.on('ride_request', (data: RideRequestEvent) => {
      console.log('New ride request:', data);
    });

    this.socket.on('ride_update', (data: RideUpdateEvent) => {
      console.log('Ride update:', data);
    });

    this.socket.on('location_update', (data: LocationUpdateEvent) => {
      console.log('Location update:', data);
    });

    this.socket.on('new_notification', (data: any) => {
      console.log('New notification:', data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      console.log('Socket disconnected');
    }
  }

  // Driver methods
  driverJoin(driverId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('driver_join', { driverId });
      console.log(`Driver ${driverId} joined`);
    }
  }

  driverLeave(driverId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('driver_leave', { driverId });
      console.log(`Driver ${driverId} left`);
    }
  }

  acceptRide(rideId: string, driverId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('accept_ride', { rideId, driverId });
      console.log(`Ride ${rideId} accepted by driver ${driverId}`);
    }
  }

  rejectRide(rideId: string, driverId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('reject_ride', { rideId, driverId });
      console.log(`Ride ${rideId} rejected by driver ${driverId}`);
    }
  }

  startRide(rideId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('start_ride', { rideId });
      console.log(`Ride ${rideId} started`);
    }
  }

  completeRide(rideId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('complete_ride', { rideId });
      console.log(`Ride ${rideId} completed`);
    }
  }

  updateDriverLocation(driverId: string, lat: number, lng: number): void {
    if (this.socket?.connected) {
      this.socket.emit('driver_location', { driverId, lat, lng });
    }
  }

  // Client methods
  clientJoin(clientId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('client_join', { clientId });
      console.log(`Client ${clientId} joined`);
    }
  }

  requestRide(rideData: any): void {
    if (this.socket?.connected) {
      this.socket.emit('request_ride', rideData);
      console.log('Ride requested');
    }
  }

  cancelRide(rideId: string, clientId: string): void {
    if (this.socket?.connected) {
      this.socket.emit('cancel_ride', { rideId, clientId });
      console.log(`Ride ${rideId} cancelled`);
    }
  }

  // Event subscription methods
  onRideRequest(callback: (data: RideRequestEvent) => void): void {
    this.socket?.on('ride_request', callback);
  }

  onRideUpdate(callback: (data: RideUpdateEvent) => void): void {
    this.socket?.on('ride_update', callback);
  }

  onLocationUpdate(callback: (data: LocationUpdateEvent) => void): void {
    this.socket?.on('location_update', callback);
  }

  onNotification(callback: (data: any) => void): void {
    this.socket?.on('new_notification', callback);
  }

  onConnect(callback: () => void): void {
    this.socket?.on('connect', callback);
  }

  onDisconnect(callback: (reason: string) => void): void {
    this.socket?.on('disconnect', callback);
  }

  // Remove event listeners
  offRideRequest(callback: (data: RideRequestEvent) => void): void {
    this.socket?.off('ride_request', callback);
  }

  offRideUpdate(callback: (data: RideUpdateEvent) => void): void {
    this.socket?.off('ride_update', callback);
  }

  offLocationUpdate(callback: (data: LocationUpdateEvent) => void): void {
    this.socket?.off('location_update', callback);
  }

  offNotification(callback: (data: any) => void): void {
    this.socket?.off('new_notification', callback);
  }

  // Utility methods
  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

// Singleton instance
export const socketService = new SocketService();
