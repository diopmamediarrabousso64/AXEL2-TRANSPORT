import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/clients - Get all clients
export async function GET(_request: NextRequest) {
  try {
    const clients = await db.client.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      take: 20,
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({ success: true, clients })
  } catch (error) {
    logger.error('Get clients error:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des clients' },
      { status: 500 }
    )
  }
}
