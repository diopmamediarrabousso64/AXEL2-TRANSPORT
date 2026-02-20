import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/admin/full-audit - Get complete audit log
export async function GET(
  request: NextRequest
) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '100')
    const offset = parseInt(searchParams.get('offset') || '0')
    const action = searchParams.get('action') || undefined
    const resource = searchParams.get('resource') || undefined

    // Build where clause
    const where: any = {}
    if (action) {
      where.action = { contains: action, mode: 'insensitive' }
    }
    if (resource) {
      where.resource = { contains: resource, mode: 'insensitive' }
    }

    // Fetch audit logs with pagination
    const [auditLogs, totalCount] = await Promise.all([
      db.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.auditLog.count({ where }),
    ])

    // Calculate statistics
    const actionCounts = await db.auditLog.groupBy({
      by: ['action'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 20,
    })

    const resourceCounts = await db.auditLog.groupBy({
      by: ['resource'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    })

    return NextResponse.json({
      success: true,
      auditLogs: auditLogs.map(log => ({
        id: log.id,
        action: log.action,
        resource: log.resource,
        resourceId: log.resourceId,
        details: log.details,
        ipAddress: log.ipAddress,
        userAgent: log.userAgent,
        createdAt: log.createdAt,
        user: log.user,
      })),
      statistics: {
        total: totalCount,
        pagination: {
          limit,
          offset,
          hasMore: offset + limit < totalCount,
        },
        byAction: actionCounts.map(item => ({
          action: item.action,
          count: item._count.id,
        })),
        byResource: resourceCounts.map(item => ({
          resource: item.resource,
          count: item._count.id,
        })),
      },
      message: `${auditLogs.length} logs d'audit récupérés`,
    })
  } catch (error) {
    logger.error('Full audit error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des logs d\'audit' },
      { status: 500 }
    )
  }
}
