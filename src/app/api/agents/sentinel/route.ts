import { logger } from '@/lib/logger';
import { getCache, setCache } from '@/lib/cache'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { AlertType, AlertSeverity } from '@prisma/client'

/**
 * Sentinel Agent - Security & Anti-Fraud
 *
 * Responsibilities:
 * - Detect fake rides
 * - Detect unpaid Stripe transactions
 * - Detect promo abuse
 * - Instant account blocking of suspicious accounts
 * - Alert Admin GREEN T
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, rideId, userId, suspiciousActivity } = body

    if (action === 'check-ride') {
      return await checkRideFraud(rideId)
    } else if (action === 'check-payment') {
      return await checkPaymentFraud(body)
    } else if (action === 'check-promo') {
      return await checkPromoAbuse(body)
    } else if (action === 'report-suspicious') {
      return await reportSuspiciousActivity(userId, suspiciousActivity)
    }

    return NextResponse.json(
      { error: 'Action invalide' },
      { status: 400 }
    )
  } catch (error) {
    logger.error('Sentinel Agent error:', error)
    return NextResponse.json(
      { error: 'Erreur Sentinel Agent' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || 'unresolved'

    const where = status === 'unresolved' ? { resolvedAt: null } : {}

    const alerts = await db.securityAlert.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })

    return NextResponse.json({
      success: true,
      alerts,
      agent: 'Sentinel',
      status: 'ACTIVE',
    })
  } catch (error) {
    logger.error('Get alerts error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des alertes' },
      { status: 500 }
    )
  }
}

async function checkRideFraud(rideId: string) {
  const ride = await db.ride.findUnique({
    where: { id: rideId },
    include: { client: true, driver: true },
  })

  if (!ride) {
    return NextResponse.json(
      { error: 'Course non trouvée' },
      { status: 404 }
    )
  }

  // Fraud detection rules
  const fraudChecks = {
    abnormalPrice: false,
    suspiciousRoute: false,
    multipleBookings: false,
    unusualTiming: false,
  }

  // Check for abnormal price
  const distance = calculateDistance(ride.pickupLat, ride.pickupLng, ride.dropoffLat, ride.dropoffLng)
  const expectedPrice = 5000 + distance * 4000
  const priceVariance = Math.abs(ride.finalPrice - expectedPrice) / expectedPrice

  if (priceVariance > 0.5) { // 50% variance
    fraudChecks.abnormalPrice = true
  }

  // Check for suspicious timing (too short duration)
  if (ride.actualDuration && ride.actualDuration < 60) { // Less than 1 minute
    fraudChecks.unusualTiming = true
  }

  // Determine if any fraud detected
  const hasFraud = Object.values(fraudChecks).some(check => check)

  if (hasFraud) {
    await createSecurityAlert(
      ride.clientId,
      AlertType.FAKE_RIDE,
      AlertSeverity.HIGH,
      `Suspicious ride detected: ${JSON.stringify(fraudChecks)}`,
      rideId
    )

    return NextResponse.json({
      success: true,
      fraudDetected: true,
      checks: fraudChecks,
      action: 'Security alert created',
    })
  }

  return NextResponse.json({
    success: true,
    fraudDetected: false,
    checks: fraudChecks,
    message: 'No fraud detected',
  })
}

async function checkPaymentFraud({ paymentId: _paymentId, amount, userId }: any) {
  // Check for repeated failed payments
  const recentFailedPayments = await db.ride.count({
    where: {
      clientId: userId,
      paymentStatus: 'FAILED',
      completedAt: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24h
      },
    },
  })

  if (recentFailedPayments > 5) {
    await createSecurityAlert(
      userId,
      AlertType.PAYMENT_FAILURE,
      AlertSeverity.MEDIUM,
      `${recentFailedPayments} failed payments in last 24h`
    )
  }

  // Check for abnormal amount
  if (amount > 100000) { // > 1000 FCFA
    await createSecurityAlert(
      userId,
      AlertType.SUSPICIOUS_ACTIVITY,
      AlertSeverity.HIGH,
      `Abnormally large payment: ${amount} FCFA`
    )
  }

  return NextResponse.json({
    success: true,
    message: 'Payment fraud check complete',
  })
}

async function checkPromoAbuse({ userId, promoCode, rideCount: _rideCount }: any) {
  const promo = await db.promotion.findUnique({
    where: { code: promoCode },
  })

  if (!promo) {
    return NextResponse.json(
      { error: 'Code promo invalide' },
      { status: 404 }
    )
  }

  // Check if user exceeded promo usage
  const client = await db.client.findUnique({
    where: { id: userId },
    select: { totalRides: true },
  })

  if (promo.targetClientType === 'NEW' && client && client.totalRides > 5) {
    await createSecurityAlert(
      userId,
      AlertType.PROMO_ABUSE,
      AlertSeverity.LOW,
      `New customer promo used by existing customer: ${promoCode}`
    )
  }

  return NextResponse.json({
    success: true,
    message: 'Promo abuse check complete',
  })
}

async function reportSuspiciousActivity(userId: string, activity: any) {
  await createSecurityAlert(
    userId,
    AlertType.SUSPICIOUS_ACTIVITY,
    AlertSeverity.MEDIUM,
    `Reported by user: ${JSON.stringify(activity)}`
  )

  return NextResponse.json({
    success: true,
    message: 'Suspicious activity reported',
  })
}

async function createSecurityAlert(
  userId: string,
  type: AlertType,
  severity: AlertSeverity,
  description: string,
  rideId?: string
) {
  const alert = await db.securityAlert.create({
    data: {
      userId,
      type,
      severity,
      description,
      rideId,
    },
  })

  // If critical, consider blocking the account
  if (severity === AlertSeverity.CRITICAL) {
    await db.user.update({
      where: { id: userId },
      data: { status: 'SUSPENDED' },
    })
  }

  return alert
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
