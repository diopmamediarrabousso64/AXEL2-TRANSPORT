import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { RideStatus, RideType, PaymentMethod } from '@prisma/client'

// GET /api/rides - Get all rides or filter by status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const clientId = searchParams.get('clientId')
    const driverId = searchParams.get('driverId')

    const where: any = {}
    if (status) where.status = status as RideStatus
    if (clientId) where.clientId = clientId
    if (driverId) where.driverId = driverId

    const rides = await db.ride.findMany({
      where,
      include: {
        client: {
          include: { user: true }
        },
        driver: {
          include: { user: true }
        },
      },
      orderBy: { requestedAt: 'desc' },
      take: 50,
    })

    return NextResponse.json({ success: true, rides })
  } catch (error) {
    console.error('Get rides error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des courses' },
      { status: 500 }
    )
  }
}

// POST /api/rides - Create a new ride
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      clientId,
      pickupLat,
      pickupLng,
      pickupAddress,
      dropoffLat,
      dropoffLng,
      dropoffAddress,
      type = RideType.VTC_AXEL,
      paymentMethod = PaymentMethod.STRIPE,
      estimatedDuration,
    } = body

    // Validate required fields
    if (!clientId || !pickupLat || !pickupLng || !pickupAddress ||
        !dropoffLat || !dropoffLng || !dropoffAddress) {
      return NextResponse.json(
        { error: 'Champs manquants requis' },
        { status: 400 }
      )
    }

    // Get current weather for pricing
    const currentWeather = await db.weatherData.findFirst({
      where: { location: 'dakar' },
      orderBy: { recordedAt: 'desc' },
    })

    const weatherImpact = currentWeather?.priceImpact || false
    const weatherCondition = currentWeather?.condition || 'clear'

    // Calculate base price (simplified: 50 FCFA base + 40 FCFA per km)
    const distance = calculateDistance(pickupLat, pickupLng, dropoffLat, dropoffLng)
    let basePrice = 5000 + Math.round(distance * 4000) // in cents

    // Apply weather surcharge if raining
    let finalPrice = basePrice
    let weatherSurcharge = 0
    if (weatherImpact && weatherCondition === 'rain') {
      weatherSurcharge = Math.round(basePrice * 0.20) // +20%
      finalPrice = basePrice + weatherSurcharge
    }

    // Calculate Green T commission (12% for VTC, 8% for Taxi)
    const commissionRate = type === RideType.VTC_AXEL ? 0.12 : 0.08
    const greenTCommission = Math.round(finalPrice * commissionRate)

    // Create ride
    const ride = await db.ride.create({
      data: {
        clientId,
        type,
        status: RideStatus.REQUESTED,
        pickupLat,
        pickupLng,
        pickupAddress,
        dropoffLat,
        dropoffLng,
        dropoffAddress,
        basePrice,
        weatherSurcharge,
        finalPrice,
        greenTCommission,
        paymentMethod,
        paymentStatus: 'PENDING',
        weatherCondition,
        weatherImpact,
        estimatedDuration,
        requestedAt: new Date(),
      },
      include: {
        client: {
          include: { user: true }
        },
      },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: clientId,
        action: 'RIDE_REQUEST',
        resource: 'Ride',
        resourceId: ride.id,
        details: `New ride requested: ${pickupAddress} to ${dropoffAddress}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })

    return NextResponse.json({
      success: true,
      ride,
      message: 'Course créée avec succès',
    })
  } catch (error) {
    console.error('Create ride error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de la course' },
      { status: 500 }
    )
  }
}

// Helper function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
