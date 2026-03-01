import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Webhook Wave - Notifications de paiement Wave
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Log le webhook
    logger.info('Wave Webhook received:', body);

    // Extraire les informations du webhook Wave
    const {
      payment_id,
      status,
      amount: _amount,
      reference: _reference,
      client_reference: _client_reference,
    } = body;

    if (!payment_id) {
      return NextResponse.json(
        { success: false, error: 'payment_id manquant' },
        { status: 400 }
      );
    }

    // Trouver le paiement dans la base de données
    const payment = await db.payment.findUnique({
      where: { externalReference: payment_id },
      include: {
        client: true,
        driver: true,
      },
    });

    if (!payment) {
      logger.info('Payment not found for reference:', payment_id);
      return NextResponse.json({ received: true });
    }

    // Mettre à jour le paiement selon le statut Wave
    let updateData: any = {};

    if (status === 'success' || status === 'completed') {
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
    } else if (status === 'failed' || status === 'cancelled') {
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

    logger.info('Wave webhook processed successfully');
    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error('Wave webhook error:', error);
    // Toujours retourner 200 pour éviter que Wave renvoie le webhook
    return NextResponse.json({ received: true });
  }
}
