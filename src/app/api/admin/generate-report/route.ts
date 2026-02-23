import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCache, setCache } from '@/lib/cache'
import { handleApiError, successResponse } from '@/lib/api-error'

// POST /api/admin/generate-report - Generate comprehensive system report
export async function POST(_request: NextRequest) {
  try {
    const cacheKey = 'admin:report:latest'
    const cachedReport = await getCache(cacheKey)
    if (cachedReport) {
      return successResponse({
        success: true,
        report: cachedReport,
        message: 'Rapport récupéré du cache',
        cached: true
      })
    }

    // Fetch all necessary data
    const [
      totalRides,
      activeRides,
      cancelledRides,
      completedRides,
      totalClients,
      totalDrivers,
      auditLogsCount,
      recentRides,
      recentLogs,
      totalRevenueData,
      averagePriceData
    ] = await Promise.all([
      db.ride.count(),
      db.ride.count({ where: { status: 'REQUESTED' } }),
      db.ride.count({ where: { status: 'CANCELLED' } }),
      db.ride.count({ where: { status: 'COMPLETED' } }),
      db.client.count(),
      db.driver.count(),
      db.auditLog.count(),
      db.ride.findMany({
        take: 10,
        orderBy: { requestedAt: 'desc' },
        include: {
          client: { include: { user: { select: { name: true } } } },
          driver: { include: { user: { select: { name: true } } } },
        },
      }),
      db.auditLog.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true } },
        },
      }),
      db.ride.aggregate({ _sum: { finalPrice: true } }),
      db.ride.aggregate({ _avg: { finalPrice: true } })
    ])

    // Generate report
    const report = {
      generatedAt: new Date().toISOString(),
      summary: {
        totalRides,
        activeRides,
        cancelledRides,
        completedRides,
        completionRate: totalRides > 0 ? ((completedRides / totalRides) * 100).toFixed(2) : 0,
        totalClients,
        totalDrivers,
        totalAuditLogs: auditLogsCount,
      },
      financials: {
        totalRevenue: (totalRevenueData._sum.finalPrice || 0) / 100,
        averageRidePrice: (averagePriceData._avg.finalPrice || 0) / 100,
      },
      recentActivity: {
        rides: recentRides.map(ride => ({
          id: ride.id,
          status: ride.status,
          type: ride.type,
          pickup: ride.pickupAddress,
          dropoff: ride.dropoffAddress,
          clientName: ride.client?.user?.name || 'Inconnu',
          driverName: ride.driver?.user?.name || 'Non assigné',
          price: ride.finalPrice / 100,
          createdAt: ride.requestedAt,
        })),
        auditLogs: recentLogs.map(log => ({
          id: log.id,
          action: log.action,
          resource: log.resource,
          details: log.details,
          userName: log.user?.name || 'Système',
          createdAt: log.createdAt,
        })),
      },
    }

    // Cache for 5 minutes
    await setCache(cacheKey, report, 300)

    return successResponse({
      success: true,
      report,
      message: 'Rapport généré avec succès',
    })
  } catch (error) {
    return handleApiError(error)
  }
}
