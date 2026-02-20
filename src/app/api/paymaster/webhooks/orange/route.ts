import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Webhook Orange Money - Notifications de paiement Orange Money
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Log le webhook
    logger.info('Orange Money Webhook received:', body);

    // Extraire les informations du webhook Orange Money
    const {
      payment_id,
      status,
      amount: _amount,
      reference: _reference,
      transaction_id,
    } = body;

    if (!payment_id || !transaction_id) {
      return NextResponse.json(
        { success: false, error: 'payment_id ou transaction_id manquant' },
        { status: 400 }
      );
    }

    // Trouver le paiement dans la base de données
    const payment = await db.payment.findUnique({
      where: { externalReference: transaction_id },
      include: {
        client: true,
        driver: true,
      },
    });

    if (!payment) {
      logger.info('Payment not found for reference:', transaction_id);
      return NextResponse.json({ received: true });
    }

    // Mettre à jour le paiement selon le statut Orange Money
    let updateData: any = {};

    if (status === 'success' || status === 'completed' || status === 'approved') {
      updateData = {
        status: 'COMPLETED',
        completedAt: new Date(),
      };

      // Mettre à jour le ride associé
      if (payment.rideId) {
        await db.ride.update({
          where: { id: payment.rideId },
          data: {
            paymentStatus: 'PAID',
          },
        });
      }

      // Créer un enregistrement de revenus pour le chauffeur
      if (payment.driverId && payment.driverEarnings > 0) {
        await db.earningsRecord.create({
          data: {
            driverId: payment.driverId,
            rideId: payment.rideId,
            amount: payment.driverEarnings / 100,
            commission: payment.greenTCommission / 100,
            netEarnings: payment.driverEarnings / 100,
          },
        });

        // Mettre à jour le solde du chauffeur
        await db.driver.update({
          where: { id: payment.driverId },
          data: {
            availableBalance: {
              increment: payment.driverEarnings / 100,
            },
            earnings: {
              increment: payment.driverEarnings / 100,
            },
          },
        });
      }
    } else if (status === 'failed' || status === 'cancelled' || status === 'rejected') {
      updateData = {
        status: 'FAILED',
        failureReason: body.error_message || 'Paiement échoué',
        failureCode: body.error_code,
        failedAt: new Date(),
      };
    }

    // Mettre à jour le paiement
    await db.payment.update({
      where: { id: payment.id },
      data: updateData,
    });

    logger.info('Orange Money webhook processed successfully');
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Orange Money webhook error:', error);
    // Toujours retourner 200 pour éviter que Orange Money renvoie le webhook
    return NextResponse.json({ received: true });
  }
}
