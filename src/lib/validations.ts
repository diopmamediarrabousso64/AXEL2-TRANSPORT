import { z } from 'zod'

// Ride validations
export const createRideSchema = z.object({
  pickupLocation: z.string().min(1),
  dropoffLocation: z.string().min(1),
  pickupLat: z.number().min(-90).max(90),
  pickupLng: z.number().min(-180).max(180),
  dropoffLat: z.number().min(-90).max(90),
  dropoffLng: z.number().min(-180).max(180),
  vehicleType: z.enum(['STANDARD', 'PREMIUM', 'VAN']).optional(),
})

export const updateRideStatusSchema = z.object({
  rideId: z.string().uuid(),
  status: z.enum(['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
})

// Payment validations
export const createPaymentSchema = z.object({
  rideId: z.string().uuid(),
  amount: z.number().positive(),
  method: z.enum(['WAVE', 'ORANGE_MONEY', 'VISA', 'MASTERCARD', 'CASH']),
  phoneNumber: z.string().optional(),
})

export const refundPaymentSchema = z.object({
  paymentId: z.string().uuid(),
  reason: z.string().min(10).max(500),
})

// User validations
export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional(),
  email: z.string().email().optional(),
})

// Driver validations
export const updateLocationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

export const acceptRideSchema = z.object({
  rideId: z.string().uuid(),
  estimatedArrival: z.number().positive().optional(),
})

// Admin validations
export const updateCommissionSchema = z.object({
  method: z.enum(['WAVE', 'ORANGE_MONEY', 'VISA', 'MASTERCARD', 'CASH']),
  rate: z.number().min(0).max(100),
})

// Webhook validations
export const webhookPayloadSchema = z.object({
  event: z.string(),
  data: z.record(z.string(), z.any()),
  signature: z.string().optional(),
})
