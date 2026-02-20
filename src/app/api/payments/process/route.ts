import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { paymentProcessSchema } from '@/lib/validations/payments'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ApiError, handleApiError, successResponse } from '@/lib/api-error'
import { logApiActivity } from '@/lib/logger'

// POST /api/payments/process - Process payment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      throw new ApiError('Non autorisé', 401)
    }

    const body = await request.json()

    // Zod Validation
    const result = paymentProcessSchema.safeParse(body)
    if (!result.success) {
      throw new ApiError('Données invalides', 400, result.error.flatten())
    }

    const { rideId, paymentMethod } = result.data

    const ride = await db.ride.findUnique({
      where: { id: rideId },
      include: { client: true },
    })

    if (!ride) {
      throw new ApiError('Course non trouvée', 404)
    }

    // Security Check
    if (session.user.role === 'CLIENT' && ride.clientId !== session.user.clientId) {
      throw new ApiError('Action non autorisée sur cette course', 403)
    }

    if (ride.paymentStatus === 'COMPLETED') {
      throw new ApiError('Paiement déjà effectué', 400)
    }

    const amountToPay = ride.finalPrice
    let transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Update ride payment status
    const updatedRide = await db.ride.update({
      where: { id: rideId },
      data: {
        paymentStatus: 'COMPLETED',
        paymentId: transactionId,
        paymentMethod: paymentMethod,
      },
    })

    // Create Payment Record
    await db.payment.create({
      data: {
        clientId: ride.clientId,
        rideId: ride.id,
        amount: amountToPay,
        method: paymentMethod,
        status: 'COMPLETED',
        driverId: ride.driverId,
        externalReference: transactionId,
        greenTCommission: ride.greenTCommission,
        driverEarnings: amountToPay - ride.greenTCommission,
      }
    })

    // Structured Logging (Phase 3)
    logApiActivity('PAYMENT_PROCESSED', {
      transactionId,
      amount: amountToPay,
      method: paymentMethod,
      userId: session.user.id,
      rideId: ride.id
    })

    // Audit Log (Phase 1)
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'PAYMENT_PROCESSED',
        resource: 'Payment',
        resourceId: transactionId,
        details: `Payment of ${amountToPay / 100} FCFA processed via ${paymentMethod}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })

    return successResponse({
      ride: updatedRide,
      transactionId,
      message: 'Paiement traité avec succès',
    })
  } catch (error) {
    return handleApiError(error)
  }
}
