import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCache, setCache } from '@/lib/cache'

/**
 * Loyalty Creator Agent - Customer Retention & Promotions
 *
 * Responsibilities:
 * - Analyze customer habits
 * - Trigger SMS/Push notifications
 * - Target off-peak hours
 * - Personalized promos
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, clientId } = body

    if (action === 'analyze') {
      // Check cache for analysis
      const cacheKey = `loyalty:analyze:${clientId}`
      const cached = await getCache(cacheKey)
      if (cached) return NextResponse.json(cached)
      
      const result = await analyzeClient(clientId)
      await setCache(cacheKey, result, 300) // 5 min
      return result
    } else if (action === 'send-promo') {
      const { promoCode, message } = body
      return await sendPromo(clientId, promoCode, message)
    } else if (action === 'target-off-peak') {
      return await targetOffPeak()
    } else if (action === 'add-loyalty-points') {
      const { points, reason } = body
      return await addLoyaltyPoints(clientId, points, reason)
    }

    return NextResponse.json(
      { error: 'Action invalide' },
      { status: 400 }
    )
  } catch (error) {
    logger.error('Loyalty Creator Agent error:', error)
    return NextResponse.json(
      { error: 'Erreur Loyalty Creator Agent' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientId = searchParams.get('clientId')

    if (clientId) {
      const client = await db.client.findUnique({
        where: { id: clientId },
        include: { rides: true, notifications: true },
      })

      const analysis = analyzeClientData(client)

      return NextResponse.json({
        success: true,
        client,
        analysis,
        agent: 'Loyalty Creator',
        status: 'ACTIVE',
      })
    }

    const promotions = await db.promotion.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      success: true,
      promotions,
      agent: 'Loyalty Creator',
      status: 'ACTIVE',
    })
  } catch (error) {
    logger.error('Get loyalty data error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des données de fidélité' },
      { status: 500 }
    )
  }
}

async function analyzeClient(clientId: string) {
  const client = await db.client.findUnique({
    where: { id: clientId },
    include: {
      rides: {
        where: { status: 'COMPLETED' },
        orderBy: { requestedAt: 'desc' },
        take: 50,
      },
    },
  })

  if (!client) {
    return NextResponse.json(
      { error: 'Client non trouvé' },
      { status: 404 }
    )
  }

  const analysis = analyzeClientData(client)

  // Generate personalized promo recommendations
  const recommendations = generatePromoRecommendations(analysis)

  return NextResponse.json({
    success: true,
    client,
    analysis,
    recommendations,
  })
}

function analyzeClientData(client: any) {
  const rides = client.rides || []

  // Calculate ride frequency
  const ridesByHour = rides.reduce((acc: Record<number, number>, ride: any) => {
    const hour = new Date(ride.requestedAt).getHours()
    acc[hour] = (acc[hour] || 0) + 1
    return acc
  }, {})

  const peakHours = Object.entries(ridesByHour)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 3)
    .map(([hour]) => parseInt(hour))

  // Calculate average spend
  const avgSpend = rides.length > 0
    ? rides.reduce((sum: number, ride: any) => sum + ride.finalPrice, 0) / rides.length / 100
    : 0

  // Determine loyalty tier
  let loyaltyTier = 'Bronze'
  if (client.loyaltyPoints >= 1000) loyaltyTier = 'Silver'
  if (client.loyaltyPoints >= 2500) loyaltyTier = 'Gold'
  if (client.loyaltyPoints >= 5000) loyaltyTier = 'Platinum'

  // Determine most used payment method
  const paymentMethods = rides.reduce((acc: Record<string, number>, ride: any) => {
    acc[ride.paymentMethod] = (acc[ride.paymentMethod] || 0) + 1
    return acc
  }, {})
  const preferredPayment = Object.entries(paymentMethods)
    .sort((a, b) => (b[1] as number) - (a[1] as number))[0]?.[0] || 'STRIPE'

  return {
    loyaltyTier,
    totalRides: rides.length,
    avgSpend: Math.round(avgSpend),
    peakHours,
    preferredPayment,
    rideFrequency: rides.length > 10 ? 'High' : rides.length > 5 ? 'Medium' : 'Low',
    lastRideDate: rides[0]?.requestedAt || null,
    daysSinceLastRide: rides.length > 0
      ? Math.floor((Date.now() - new Date(rides[0].requestedAt).getTime()) / (1000 * 60 * 60 * 24))
      : null,
  }
}

function generatePromoRecommendations(analysis: any) {
  const recommendations = []

  if (analysis.daysSinceLastRide > 14) {
    recommendations.push({
      type: 'Retention',
      promo: 'WELCOME_BACK20',
      message: 'On vous a manqué ! 20% de réduction sur votre prochaine course',
      urgency: 'High',
    })
  }

  if (analysis.rideFrequency === 'Low' && analysis.totalRides < 10) {
    recommendations.push({
      type: 'Acquisition',
      promo: 'HEURESCREUSES',
      message: 'Profitez de 500 FCFA de réduction en heures creuses',
      urgency: 'Medium',
    })
  }

  if (analysis.loyaltyTier === 'Silver' || analysis.loyaltyTier === 'Gold') {
    recommendations.push({
      type: 'Upsell',
      promo: 'LOYALTY_BONUS',
      message: `Bonus fidélité : Gagnez 100 points supplémentaires`,
      urgency: 'Low',
    })
  }

  return recommendations
}

async function sendPromo(clientId: string, promoCode: string, message: string) {
  const notification = await db.notification.create({
    data: {
      clientId,
      type: 'PROMO',
      title: 'Offre Spéciale !',
      message: `${message} - Code: ${promoCode}`,
    },
  })

  // In production, trigger SMS/Push notification
  logger.info(`[Loyalty Creator] Sending promo to ${clientId}: ${promoCode} - ${message}`)

  return NextResponse.json({
    success: true,
    notification,
    message: 'Promo envoyée',
  })
}

async function targetOffPeak() {
  const currentHour = new Date().getHours()
  const isOffPeak = currentHour >= 10 && currentHour <= 14 // 10h-14h

  if (!isOffPeak) {
    return NextResponse.json({
      success: true,
      message: 'Heures de pointe, pas de promo off-peak',
    })
  }

  // Find clients who ride during peak hours
  const allClients = await db.client.findMany({
    where: { totalRides: { gte: 5 } },
    take: 100,
  })

  // Send promo to off-peak targetable clients
  for (const client of allClients) {
    await db.notification.create({
      data: {
        clientId: client.id,
        type: 'PROMO',
        title: 'Heures Creuses',
        message: 'Profitez de 500 FCFA de réduction maintenant ! Code: HEURESCREUSES',
      },
    })
  }

  return NextResponse.json({
    success: true,
    targetedClients: allClients.length,
    message: 'Promos heures creuses envoyées',
  })
}

async function addLoyaltyPoints(clientId: string, points: number, reason: string) {
  const updatedClient = await db.client.update({
    where: { id: clientId },
    data: {
      loyaltyPoints: { increment: points },
    },
  })

  await db.notification.create({
    data: {
      clientId,
      type: 'SYSTEM',
      title: 'Points Fidélité',
      message: `+${points} points ajoutés: ${reason}`,
    },
  })

  return NextResponse.json({
    success: true,
    client: updatedClient,
    message: 'Points fidélité ajoutés',
  })
}
