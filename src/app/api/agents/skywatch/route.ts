import { logger } from '@/lib/logger';
import { getCache, setCache } from '@/lib/cache'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

/**
 * SkyWatch Agent - Weather Monitoring & Price Adjustments
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === 'scan') {
      return await scanWeather()
    } else if (action === 'update') {
      const { location, condition, temperature, humidity, windSpeed } = body
      return await updateWeather(location, condition, temperature, humidity, windSpeed)
    }

    return NextResponse.json(
      { error: 'Action invalide' },
      { status: 400 }
    )
  } catch (error) {
    logger.error('SkyWatch Agent error:', error)
    return NextResponse.json(
      { error: 'Erreur SkyWatch Agent' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const location = searchParams.get('location') || 'dakar'

    const weather = await db.weatherData.findFirst({
      where: { location },
      orderBy: { recordedAt: 'desc' },
    })

    return NextResponse.json({
      success: true,
      weather,
      agent: 'SkyWatch',
      status: 'ACTIVE',
    })
  } catch (error) {
    logger.error('Get weather error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération météo' },
      { status: 500 }
    )
  }
}

async function scanWeather() {
  const dakarWeather = await simulateWeatherAPI('dakar')
  const suburbsWeather = await simulateWeatherAPI('thies')

  await db.weatherData.create({
    data: {
      location: 'dakar',
      condition: dakarWeather.condition,
      temperature: dakarWeather.temperature,
      humidity: dakarWeather.humidity,
      windSpeed: dakarWeather.windSpeed,
      priceImpact: dakarWeather.condition === 'rain',
      surcharge: dakarWeather.condition === 'rain' ? 20 : 0,
      recordedAt: new Date(),
    },
  })

  if (dakarWeather.condition === 'rain') {
    await triggerDynamicPricer('dakar', true, 1.2)
  }

  return NextResponse.json({
    success: true,
    message: 'Scan météo complété',
    weather: { dakar: dakarWeather, thies: suburbsWeather },
    priceAdjustment: dakarWeather.condition === 'rain' ? '+20%' : 'Aucun',
  })
}

async function updateWeather(location: string, condition: string, temperature: number, humidity: number, windSpeed: number) {
  const priceImpact = condition === 'rain'
  const surcharge = condition === 'rain' ? 20 : 0

  await db.weatherData.create({
    data: { location, condition, temperature, humidity, windSpeed, priceImpact, surcharge, recordedAt: new Date() },
  })

  if (priceImpact) {
    await triggerDynamicPricer(location, true, 1.2)
  }

  return NextResponse.json({
    success: true,
    message: 'Météo mise à jour',
    priceAdjustment: priceImpact ? '+20%' : 'Aucun',
  })
}

async function simulateWeatherAPI(location: string) {
  const isRainy = Math.random() > 0.7
  return {
    location,
    condition: isRainy ? 'rain' : 'clear',
    temperature: 25 + Math.random() * 10,
    humidity: 60 + Math.random() * 30,
    windSpeed: 5 + Math.random() * 15,
  }
}

async function triggerDynamicPricer(zone: string, weatherImpact: boolean, modifier: number) {
  logger.info(`[SkyWatch] Signaling Dynamic Pricer for ${zone}, weather impact: ${weatherImpact}`)

  await db.pricingHistory.create({
    data: { zone, basePrice: 20000, currentPrice: 20000, weatherModifier: modifier, demandModifier: 1.0, recordedAt: new Date() },
  })
}
