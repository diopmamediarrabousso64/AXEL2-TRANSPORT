import { UserRole, UserStatus, RideStatus, RideType, DriverStatus, VehicleType, PaymentMethod } from "@prisma/client"

export interface User {
    id: string
    email: string
    name: string
    phone?: string | null
    role: UserRole
    status: UserStatus
    avatar?: string | null
    clientId?: string | null
    driverId?: string | null
}

export interface Ride {
    id: string
    clientId: string
    driverId?: string | null
    type: RideType
    status: RideStatus
    pickupLat: number
    pickupLng: number
    pickupAddress: string
    dropoffLat: number
    dropoffLng: number
    dropoffAddress: string
    basePrice: number
    weatherSurcharge: number
    finalPrice: number
    paymentMethod: PaymentMethod
    paymentStatus: string
    requestedAt: string | Date
    acceptedAt?: string | Date | null
    client?: {
        user: {
            name: string
            phone: string
        }
    }
    driver?: {
        user: {
            name: string
            phone: string
        }
    }
}

export interface DriverEarnings {
    id: string
    earnings: number
    availableBalance: number
    pendingBalance: number
    rating: number
    totalRides: number
}

export interface AuditLog {
    id: string
    userId: string
    action: string
    resource: string
    details?: string | null
    createdAt: string | Date
    user?: {
        name: string
        role: string
    }
}

export interface AdminReport {
    summary: {
        totalRides: number
        totalRevenue: number
        activeDrivers: number
    }
    financials: {
        totalRevenue: number
        greenTCommission: number
        driverPayouts: number
    }
}
