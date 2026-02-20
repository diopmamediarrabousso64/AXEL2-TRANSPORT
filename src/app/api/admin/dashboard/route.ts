import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getCache, setCache } from '@/lib/cache'

// GET /api/admin/dashboard - Get admin dashboard data
export async function GET(request: NextRequest) {
  try {
    // Check cache
    const cacheKey = 'admin:dashboard'
    const cached = await getCache(cacheKey)
    if (cached) {
      return NextResponse.json(cached)
    }

    // Get system health
    const systemHealth = await db.systemHealth.findFirst({
      orderBy: { lastUpdatedAt: 'desc' },
    })

    // Get today's stats
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const todayRides = await db.ride.count({
      where: {
        requestedAt: { gte: today },
      },
    })

    const activeRides = await db.ride.count({
      where: {
        status: { in: ['ACCEPTED', 'DRIVER_ARRIVED', 'IN_PROGRESS'] },
      },
    })

    const activeDrivers = await db.driver.count({
      where: { status: 'ONLINE' },
    })

    const totalDrivers = await db.driver.count()

    // Calculate treasury (sum of commissions)
    const rides = await db.ride.findMany({
      where: { status: 'COMPLETED' },
      select: { greenTCommission: true, stripeFee: true },
    })

    const treasury = rides.reduce((sum, ride) => {
      return sum + ride.greenTCommission + ride.stripeFee
    }, 0)

    // Get pending payments
    const pendingPayments = await db.payout.count({
      where: { status: { in: ['PENDING', 'PROCESSING'] } },
    })

    // Get recent GLM audit reports
    const auditReports = await db.gLMAuditReport.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    // Get demand zones
    const demandZones = await db.demandZone.findMany({
      orderBy: { demandLevel: 'desc' },
    })

    // Get security alerts
    const securityAlerts = await db.securityAlert.findMany({
      where: { resolvedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })

    // Get weather data
    const weather = await db.weatherData.findFirst({
      where: { location: 'dakar' },
      orderBy: { recordedAt: 'desc' },
    })

    // Get driver list with earnings
    const drivers = await db.driver.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true } },
        rides: {
          where: { status: 'COMPLETED' },
          select: { finalPrice: true },
        },
      },
      orderBy: { earnings: 'desc' },
      take: 20,
    })

    return NextResponse.json({
      success: true,
      data: {
        systemHealth,
        stats: {
          todayRides,
          activeRides,
          activeDrivers,
          totalDrivers,
          treasury: treasury / 100, // Convert to FCFA
          pendingPayments,
        },
        drivers: drivers.map(d => ({
          id: d.id,
          name: d.user.name,
          email: d.user.email,
          phone: d.user.phone,
          licensePlate: d.licensePlate,
          vehicleModel: d.vehicleModel,
          status: d.status,
          earnings: d.earnings,
          rating: d.rating,
          totalRides: d.totalRides,
          todayRides: d.rides.length,
          todayEarnings: d.rides.reduce((sum, r) => sum + r.finalPrice, 0) / 100,
        })),
        demandZones,
        auditReports,
        securityAlerts,
        weather,
      },
    });

    // Cache for 30 seconds (dashboard data changes frequently)
    await setCache(cacheKey, result, 30);

    return NextResponse.json(result);
  } catch (error) {
    logger.error('Get admin dashboard error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du dashboard admin' },
      { status: 500 }
    );
  }
}
