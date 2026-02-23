import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Traiter un remboursement
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { paymentId, amount, reason } = body;

    // Validation
    if (!paymentId) {
      return NextResponse.json(
        { success: false, error: 'ID de paiement requis' },
        { status: 400 }
      );
    }

    // Récupérer le paiement original
    const originalPayment = await db.payment.findUnique({
      where: { id: paymentId },
      include: {
        client: true,
        driver: true,
      },
    });

    if (!originalPayment) {
      return NextResponse.json(
        { success: false, error: 'Paiement non trouvé' },
        { status: 404 }
      );
    }

    if (originalPayment.status !== 'COMPLETED') {
      return NextResponse.json(
        { success: false, error: 'Seul les paiements complétés peuvent être remboursés' },
        { status: 400 }
      );
    }

    if (originalPayment.status !== 'COMPLETED') {
      return NextResponse.json(
        { success: false, error: 'Seuls les paiements complétés peuvent être remboursés' },
        { status: 400 }
      );
    }

    if (originalPayment.status === 'REFUNDED') {
      return NextResponse.json(
        { success: false, error: 'Ce paiement a déjà été remboursé' },
        { status: 400 }
      );
    }

    // Calculer le montant à rembourser (si non spécifié, rembourser le montant total)
    const refundAmount = amount || originalPayment.amount;
    const refundId = generateRefundId(paymentId);

    // Mettre à jour le paiement original
    await db.payment.update({
      where: { id: paymentId },
      data: {
        status: 'REFUNDED',
        refundId,
        refundAmount,
        refundReason: reason || 'Remboursement',
        refundedAt: new Date(),
      },
    });

    // Si le paiement était lié à une course, mettre à jour le ride
    if (originalPayment.rideId) {
      await db.ride.update({
        where: { id: originalPayment.rideId },
        data: {
          paymentStatus: 'REFUNDED',
        },
      });
    }

    // Si c'était un paiement chauffeur, déduire de son solde
    if (originalPayment.driverId && originalPayment.driverEarnings > 0) {
      await db.driver.update({
        where: { id: originalPayment.driverId },
        data: {
          availableBalance: {
            decrement: originalPayment.driverEarnings / 100,
          },
          earnings: {
            decrement: originalPayment.driverEarnings / 100,
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      refund: {
        id: refundId,
        originalPaymentId: paymentId,
        amount: refundAmount,
        currency: originalPayment.currency,
        reason,
        refundedAt: new Date(),
      },
      message: 'Remboursement traité avec succès',
    });
  } catch (error) {
    logger.error('Refund error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors du traitement du remboursement' },
      { status: 500 }
    );
  }
}

/**
 * Obtenir l'historique des remboursements pour un utilisateur
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const clientId = searchParams.get('clientId');
    const driverId = searchParams.get('driverId');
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
    const where: any = {
      status: 'REFUNDED',
    };

    if (clientId) {
      where.clientId = clientId;
    }

    if (driverId) {
      where.driverId = driverId;
    }

    // Récupérer les remboursements
    const refunds = await db.payment.findMany({
      where,
      include: {
        client: true,
        driver: true,
      },
      orderBy: { refundedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    // Récupérer le total
    const total = await db.payment.count({ where });

    return NextResponse.json({
      success: true,
      refunds: refunds.map((payment) => ({
        id: payment.refundId,
        originalPaymentId: payment.id,
        amount: payment.refundAmount,
        currency: payment.currency,
        reason: payment.refundReason,
        refundedAt: payment.refundedAt,
        method: payment.method,
      })),
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error) {
    logger.error('Refunds history error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors de la récupération de l\'historique' },
      { status: 500 }
    );
  }
}

/**
 * Générer un ID de remboursement
 */
function generateRefundId(_paymentId: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `REF_${timestamp}_${random}`;
}
