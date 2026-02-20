import { logger } from '@/lib/logger';
import { getCache, setCache } from '@/lib/cache'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * Dynamic Pricer Agent - Competitive Pricing vs Yango
 *
 * Responsibilities:
 * - Monitor Yango prices
 * - Maintain AXEL = 5% less than Yango
 * - Protect margins
 * - Coordinate with SkyWatch (rain/heat)
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, zone, competitorPrice } = body

    if (action === 'update-competitor-price') {
      return await updateCompetitorPrice(zone, competitorPrice)
    } else if (action === 'calculate-price') {
      const { distance, duration, weatherSurcharge } = body
      return await calculatePrice(zone, distance, duration, weatherSurcharge)
    }

    return NextResponse.json(
      { error: 'Action invalide' },
      { status: 400 }
    )
  } catch (error) {
    logger.error('Dynamic Pricer Agent error:', error)
    return NextResponse.json(
      { error: 'Erreur Dynamic Pricer Agent' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const zone = searchParams.get('zone')

    const pricingHistory = await db.pricingHistory.findMany({
      where: zone ? { zone } : undefined,
      orderBy: { recordedAt: 'desc' },
      take: 10,
    })

    return NextResponse.json({
      success: true,
      pricingHistory,
      agent: 'Dynamic Pricer',
      status: 'ACTIVE',
    })
  } catch (error) {
    logger.error('Get pricing error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des prix' },
      { status: 500 }
    )
  }
}

async function updateCompetitorPrice(zone: string, competitorPrice: number) {
  // Get current AXEL price
  const basePrice = 20000 // 200 FCFA per km base

  // Calculate AXEL price (5% less than competitor)
  let currentPrice = Math.round(competitorPrice * 0.95)

  // Get weather modifier from SkyWatch
  const latestWeather = await db.weatherData.findFirst({
    where: { location: 'dakar' },
    orderBy: { recordedAt: 'desc' },
  })

  const weatherModifier = latestWeather?.priceImpact ? 1.2 : 1.0

  // Calculate final price
  currentPrice = Math.round(basePrice * weatherModifier)

  // Save pricing history
  await db.pricingHistory.create({
    data: {
      zone,
      basePrice,
      competitorPrice,
      currentPrice,
      weatherModifier,
      demandModifier: 1.0,
      recordedAt: new Date(),
    },
  })

  return NextResponse.json({
    success: true,
    message: 'Prix mis à jour',
    data: {
      zone,
      competitorPrice: competitorPrice / 100,
      axelPrice: currentPrice / 100,
      margin: Math.round((1 - currentPrice / competitorPrice) * 100),
      weatherModifier: weatherModifier === 1.2 ? '+20%' : 'Aucun',
    },
  })
}

async function calculatePrice(zone: string, distance: number, duration: number, weatherSurcharge: number) {
  // Base price calculation
  const basePricePerKm = 200 // 200 FCFA per km
  const basePrice = 500 + (distance * basePricePerKm) // 500 FCFA base + per km

  // Get weather impact
  const latestWeather = await db.weatherData.findFirst({
    where: { location: 'dakar' },
    orderBy: { recordedAt: 'desc' },
  })

  const weatherModifier = latestWeather?.priceImpact ? 1.2 : 1.0

  // Apply weather surcharge
  let finalPrice = Math.round(basePrice * weatherModifier)
  const weatherSurchargeAmount = finalPrice - basePrice

  return NextResponse.json({
    success: true,
    pricing: {
      basePrice: Math.round(basePrice),
      weatherModifier,
      weatherSurcharge: Math.round(weatherSurchargeAmount),
      finalPrice: Math.round(finalPrice),
      currency: 'FCFA',
      breakdown: {
        base: Math.round(basePrice),
        weather: Math.round(weatherSurchargeAmount),
      },
    },
  })
}
