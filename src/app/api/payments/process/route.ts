import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// POST /api/payments/process - Process payment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { rideId, paymentMethod, paymentDetails } = body

    const ride = await db.ride.findUnique({
      where: { id: rideId },
      include: { client: true },
    })

    if (!ride) {
      return NextResponse.json(
        { error: 'Course non trouvée' },
        { status: 404 }
      )
    }

    if (ride.paymentStatus === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Paiement déjà effectué' },
        { status: 400 }
      )
    }

    // Simulate payment processing (in production, integrate with Stripe/Wave/OM APIs)
    let paymentSuccess = true
    let transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Update ride payment status
    const updatedRide = await db.ride.update({
      where: { id: rideId },
      data: {
        paymentStatus: paymentSuccess ? 'COMPLETED' : 'FAILED',
        paymentId: transactionId,
      },
    })

    if (!paymentSuccess) {
      await db.securityAlert.create({
        data: {
          userId: ride.clientId,
          type: 'PAYMENT_FAILURE',
          severity: 'MEDIUM',
          description: `Payment failed for ride ${rideId}`,
          rideId: ride.id,
        },
      })

      return NextResponse.json(
        { error: 'Paiement échoué' },
        { status: 400 }
      )
    }

    await db.auditLog.create({
      data: {
        userId: ride.clientId,
        action: 'PAYMENT_PROCESSED',
        resource: 'Payment',
        resourceId: transactionId,
        details: `Payment of ${ride.finalPrice / 100} FCFA processed via ${paymentMethod}`,
      },
    })

    return NextResponse.json({
      success: true,
      ride: updatedRide,
      transactionId,
      message: 'Paiement traité avec succès',
    })
  } catch (error) {
    console.error('Process payment error:', error)
    return NextResponse.json(
      { error: 'Erreur lors du traitement du paiement' },
      { status: 500 }
    )
  }
}
