import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Obtenir l'historique des paiements
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clientId = searchParams.get('clientId');
    const driverId = searchParams.get('driverId');
    const status = searchParams.get('status');
    const method = searchParams.get('method');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Validation
    if (!clientId && !driverId) {
      return NextResponse.json(
        { success: false, error: 'clientId ou driverId requis' },
        { status: 400 }
      );
    }

    // Construire les filtres
    const where: any = {};

    if (clientId) {
      where.clientId = clientId;
    }

    if (driverId) {
      where.driverId = driverId;
    }

    if (status) {
      where.status = status;
    }

    if (method) {
      where.method = method;
    }

    // Récupérer les paiements
    const payments = await db.payment.findMany({
      where,
      include: {
        client: true,
        driver: true,
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    // Récupérer le total
    const total = await db.payment.count({ where });

    return NextResponse.json({
      success: true,
      payments,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    logger.error('Payment history error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la récupération de l\'historique' },
      { status: 500 }
    );
  }
}
