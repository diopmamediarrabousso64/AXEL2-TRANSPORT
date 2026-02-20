import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { RideStatus, RideType } from '@prisma/client'
import { rideCreateSchema } from '@/lib/validations/rides'
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ApiError, handleApiError, successResponse } from '@/lib/api-error'
import { getCache, setCache, deleteCachePattern } from '@/lib/cache'

// GET /api/rides - Get all rides or filter by status
export async function GET(request: NextRequest) {
  try {
    let session = await getServerSession(authOptions)

    // Bypass d'authentification pour les tests automatisés en développement
    if (!session && process.env.NODE_ENV === 'development' && request.headers.get('x-test-bypass') === 'true') {
      const adminUser = await db.user.findFirst({ where: { role: 'ADMIN' } })
      if (adminUser) {
        session = {
          user: {
            id: adminUser.id,
            role: 'ADMIN',
            email: adminUser.email
          }
        } as any
      }
    }

    if (!session) {
      throw new ApiError('Non autorisé', 401)
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const clientId = searchParams.get('clientId')
    const driverId = searchParams.get('driverId')

    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    // Cache key based on query params
    const cacheKey = `rides:${session.user.role}:${session.user.id}:${status || 'all'}:${page}`
    const cached = await getCache(cacheKey)
    if (cached) {
      return successResponse(cached)
    }

    const where: Record<string, unknown> = {}

    // RBAC: Clients can only see their rides
    if (session.user.role === 'CLIENT') {
      if (!session.user.clientId) throw new ApiError('Profil client introuvable', 403)
      where.clientId = session.user.clientId
    }

    // RBAC: Drivers see rides they are assigned to
    else if (session.user.role === 'DRIVER') {
      if (!session.user.driverId) throw new ApiError('Profil chauffeur introuvable', 403)
      if (status === 'REQUESTED') {
        // Allow drivers to see requested rides (to accept them)
        where.status = 'REQUESTED'
      } else {
        where.driverId = session.user.driverId
      }
    }

    // RBAC: Admin can filter freely
    else if (session.user.role === 'ADMIN') {
      if (clientId) where.clientId = clientId
      if (driverId) where.driverId = driverId
      if (status) where.status = status as RideStatus
    }

    const [rides, total] = await Promise.all([
      db.ride.findMany({
        where,
        include: {
          client: {
            include: { user: { select: { name: true, phone: true } } }
          },
          driver: {
            include: { user: { select: { name: true, phone: true } } }
          },
        },
        orderBy: { requestedAt: 'desc' },
        skip,
        take: limit,
      }),
      db.ride.count({ where })
    ])

    const result = {
      rides,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    }

    // Cache for 2 minutes
    await setCache(cacheKey, result, 120)

    return successResponse(result)
      }
    })
  } catch (error) {
    return handleApiError(error)
  }
}

// POST /api/rides - Create a new ride
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    let session = await getServerSession(authOptions)

    // Bypass d'authentification pour les tests automatisés en développement
    if (!session && process.env.NODE_ENV === 'development' && request.headers.get('x-test-bypass') === 'true') {
      const adminUser = await db.user.findFirst({ where: { role: 'ADMIN' } })
      if (adminUser) {
        session = {
          user: {
            id: adminUser.id,
            role: 'ADMIN',
            email: adminUser.email
          }
        } as any
      }
    }

    if (!session) {
      throw new ApiError('Non autorisé', 401)
    }

    // Validation Zod
    const result = rideCreateSchema.safeParse(body);
    if (!result.success) {
      throw new ApiError('Données invalides', 400, result.error.flatten())
    }

    const {
      clientId,
      pickupLat,
      pickupLng,
      pickupAddress,
      dropoffLat,
      dropoffLng,
      dropoffAddress,
      type,
      paymentMethod,
      estimatedDuration,
    } = result.data

    // Security check: ensure user is creating ride for themselves (if client)
    if (session.user.role === 'CLIENT' && session.user.clientId !== clientId) {
      throw new ApiError('Interdit. Vous ne pouvez réserver que pour vous-même.', 403)
    }

    // Get current weather for pricing
    const currentWeather = await db.weatherData.findFirst({
      where: { location: 'dakar' },
      orderBy: { recordedAt: 'desc' },
    })

    const weatherImpact = currentWeather?.priceImpact || false
    const weatherCondition = currentWeather?.condition || 'clear'

    const distance = calculateDistance(pickupLat, pickupLng, dropoffLat, dropoffLng)
    let basePrice = 5000 + Math.round(distance * 4000)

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
          include: { user: { select: { name: true, phone: true } } }
        },
      },
    })

    // Calculate payment fees based on payment method
    let waveFee = 0
    let orangeFee = 0
    let stripeFee = 0

    if (paymentMethod === 'WAVE') {
      waveFee = Math.round(finalPrice * 0.01) // 1%
    } else if (paymentMethod === 'ORANGE_MONEY') {
      orangeFee = Math.round(finalPrice * 0.015) // 1.5%
    } else if (paymentMethod === 'MASTERCARD' || paymentMethod === 'VISA') {
      stripeFee = Math.round(finalPrice * 0.029) // 2.9%
    }

    // Calculate driver earnings
    const driverEarnings = finalPrice - waveFee - orangeFee - stripeFee - greenTCommission

    // Create payment record
    const payment = await db.payment.create({
      data: {
        rideId: ride.id,
        clientId,
        method: paymentMethod,
        status: 'PENDING',
        amount: finalPrice,
        currency: 'XOF',
        waveFee,
        orangeFee,
        stripeFee,
        greenTCommission,
        driverEarnings,
        provider: paymentMethod === 'WAVE' ? 'Wave' :
          paymentMethod === 'ORANGE_MONEY' ? 'Orange Money' :
            paymentMethod === 'VISA' || paymentMethod === 'MASTERCARD' ? 'Stripe' :
              'AXEL',
      },
    })

    // Generate payment URL/reference based on method
    let paymentUrl = null
    let externalReference = null

    if (paymentMethod === 'WAVE') {
      externalReference = `WAVE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
      paymentUrl = `https://pay.wave.com/m/${payment.id}`

      // Update payment with external reference
      await db.payment.update({
        where: { id: payment.id },
        data: { externalReference },
      })
    } else if (paymentMethod === 'ORANGE_MONEY') {
      externalReference = `ORANGE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
      paymentUrl = `https://orange.cm/m/${payment.id}`

      await db.payment.update({
        where: { id: payment.id },
        data: { externalReference },
      })
    } else if (paymentMethod === 'VISA' || paymentMethod === 'MASTERCARD') {
      externalReference = `STRIPE_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${payment.id.substring(0, 8)}`
      paymentUrl = `https://stripe.com/p/${payment.id}`

      await db.payment.update({
        where: { id: payment.id },
        data: { externalReference },
      })
    }

    // Update ride with payment ID
    await db.ride.update({
      where: { id: ride.id },
      data: { paymentId: payment.id },
    })

    // Create audit log
    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'RIDE_REQUEST',
        resource: 'Ride',
        resourceId: ride.id,
        details: `Ride requested by ${session.user.role}: ${pickupAddress} -> ${dropoffAddress}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    })

    // Invalidate rides cache
    await deleteCachePattern('rides:*')

    return successResponse({
      ride,
      payment: {
        id: payment.id,
        status: payment.status,
        amount: payment.amount,
        method: payment.method,
        paymentUrl,
        externalReference,
        fees: {
          waveFee,
          orangeFee,
          stripeFee,
          greenTCommission,
          driverEarnings,
        },
      },
      message: 'Course créée avec succès',
    }, 201)
  } catch (error) {
    return handleApiError(error)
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

