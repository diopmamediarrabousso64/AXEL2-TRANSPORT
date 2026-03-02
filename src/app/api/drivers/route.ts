import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { DriverStatus } from '@prisma/client'
import { getCache, setCache } from '@/lib/cache'

// GET /api/drivers - Get all drivers or filter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    const radius = searchParams.get('radius') || '5000' // 5km default

    // Cache key
    const cacheKey = `drivers:${status || 'all'}:${lat || ''}:${lng || ''}`
    const cached = await getCache(cacheKey)
    if (cached) {
      return NextResponse.json({ success: true, drivers: cached })
    }

    const where: Record<string, unknown> = {}
    if (status) where.status = status as DriverStatus
    if (lat && lng) {
      // Find drivers within radius (simplified)
      where.currentLat = {
        gte: parseFloat(lat) - parseFloat(radius) / 111000,
        lte: parseFloat(lat) + parseFloat(radius) / 111000,
      }
      where.currentLng = {
        gte: parseFloat(lng) - parseFloat(radius) / 111000,
        lte: parseFloat(lng) + parseFloat(radius) / 111000,
      }
    }

    const drivers = await db.driver.findMany({
      where,
      include: {
        user: true,
        locationHistory: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
      },
      orderBy: { lastLocationUpdate: 'desc' },
      take: 50,
    })

    // Cache for 1 minute (drivers location changes frequently)
    await setCache(cacheKey, drivers, 60)

    return NextResponse.json({ success: true, drivers })
  } catch (error) {
    logger.error('Get drivers error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des chauffeurs' },
      { status: 500 }
    )
  }
}


