import { logger } from '@/lib/logger';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * Paymaster Service - Gestionnaire centralisé des paiements
 *
 * Service pour gérer tous les paiements AXEL:
 * - Wave
 * - Orange Money
 * - Mastercard/Visa (via Stripe)
 * - Cash
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, ...params } = body;

    let result;

    switch (action) {
      case 'create':
        result = await createPayment(params);
        break;
      case 'confirm':
        result = await confirmPayment(params);
        break;
      case 'cancel':
        result = await cancelPayment(params);
        break;
      case 'status':
        result = await getPaymentStatus(params);
        break;
      default:
        return NextResponse.json(
          { success: false, error: 'Action non reconnue' },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    logger.error('Paymaster error:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur lors du traitement du paiement' },
      { status: 500 }
    );
  }
}

/**
 * Créer un nouveau paiement
 */
async function createPayment(params: any) {
  const {
    rideId,
    clientId,
    driverId,
    method,
    amount,
    currency = 'XOF',
    metadata,
  } = params;

  // Validation
  if (!clientId || !method || !amount) {
    return {
      success: false,
      error: 'Paramètres manquants: clientId, method, amount requis',
    };
  }

  if (!['WAVE', 'ORANGE_MONEY', 'MASTERCARD', 'VISA', 'CASH'].includes(method)) {
    return {
      success: false,
      error: 'Méthode de paiement non valide',
    };
  }

  // Calculer les frais et commissions
  const { waveFee, orangeFee, stripeFee, greenTCommission, driverEarnings } =
    calculateFees(method, amount);

  // Créer le paiement
  const payment = await db.payment.create({
    data: {
      rideId,
      clientId,
      driverId,
      method: method as any,
      status: 'PENDING',
      amount,
      currency,
      waveFee,
      orangeFee,
      stripeFee,
      greenTCommission,
      driverEarnings,
      metadata: metadata ? JSON.stringify(metadata) : null,
    },
  });

  // Préparer la réponse selon la méthode
  let responseData: any = {
    success: true,
    payment: {
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      method: payment.method,
      currency: payment.currency,
      fees: {
        waveFee: payment.waveFee,
        orangeFee: payment.orangeFee,
        stripeFee: payment.stripeFee,
        greenTCommission: payment.greenTCommission,
        driverEarnings: payment.driverEarnings,
      },
    },
  };

  // Si Wave, générer un lien de paiement Wave (simulation)
  if (method === 'WAVE') {
    responseData.payment.wavePaymentUrl = `https://pay.wave.com/m/${payment.id}`;
    responseData.payment.externalReference = generateReference('WAVE', payment.id);
  }

  // Si Orange Money, générer un lien de paiement Orange Money (simulation)
  if (method === 'ORANGE_MONEY') {
    responseData.payment.orangeMoneyPaymentUrl = `https://orange.cm/m/${payment.id}`;
    responseData.payment.externalReference = generateReference('ORANGE', payment.id);
  }

  // Si Mastercard/Visa, générer un lien Stripe (simulation)
  if (method === 'MASTERCARD' || method === 'VISA') {
    responseData.payment.cardPaymentUrl = `https://stripe.com/p/${payment.id}`;
    responseData.payment.externalReference = generateReference('STRIPE', payment.id);
  }

  return responseData;
}

/**
 * Confirmer un paiement
 */
async function confirmPayment(params: any) {
  const { paymentId, provider, externalReference } = params;

  if (!paymentId) {
    return {
      success: false,
      error: 'ID de paiement requis',
    };
  }

  // Vérifier que le paiement existe
  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: {
      client: true,
      driver: true,
    },
  });

  if (!payment) {
    return {
      success: false,
      error: 'Paiement non trouvé',
    };
  }

  if (payment.status !== 'PENDING' && payment.status !== 'PROCESSING') {
    return {
      success: false,
      error: 'Paiement déjà traité',
    };
  }

  // Mettre à jour le paiement
  const updatedPayment = await db.payment.update({
    where: { id: paymentId },
    data: {
      status: 'COMPLETED',
      externalReference: externalReference || payment.externalReference,
      provider: provider || payment.provider,
      completedAt: new Date(),
    },
  });

  // Si c'est un paiement de course, mettre à jour le ride
  if (payment.rideId) {
    await db.ride.update({
      where: { id: payment.rideId },
      data: {
        paymentId: updatedPayment.id,
        paymentStatus: 'PAID',
      },
    });
  }

  // Créer un enregistrement de revenus pour le chauffeur
  if (payment.driverId) {
    await db.earningsRecord.create({
      data: {
        driverId: payment.driverId,
        rideId: payment.rideId,
        amount: payment.driverEarnings / 100, // Convertir de cents en FCFA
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

  return {
    success: true,
    payment: updatedPayment,
    message: 'Paiement confirmé avec succès',
  };
}

/**
 * Annuler un paiement
 */
async function cancelPayment(params: any) {
  const { paymentId, reason } = params;

  if (!paymentId) {
    return {
      success: false,
      error: 'ID de paiement requis',
    };
  }

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    return {
      success: false,
      error: 'Paiement non trouvé',
    };
  }

  if (payment.status !== 'PENDING' && payment.status !== 'PROCESSING') {
    return {
      success: false,
      error: 'Seul les paiements en attente peuvent être annulés',
    };
  }

  const updatedPayment = await db.payment.update({
    where: { id: paymentId },
    data: {
      status: 'CANCELLED',
      failureReason: reason || 'Annulé par l\'utilisateur',
      failedAt: new Date(),
    },
  });

  return {
    success: true,
    payment: updatedPayment,
    message: 'Paiement annulé',
  };
}

/**
 * Obtenir le statut d'un paiement
 */
async function getPaymentStatus(params: any) {
  const { paymentId } = params;

  if (!paymentId) {
    return {
      success: false,
      error: 'ID de paiement requis',
    };
  }

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: {
      client: true,
      driver: true,
    },
  });

  if (!payment) {
    return {
      success: false,
      error: 'Paiement non trouvé',
    };
  }

  return {
    success: true,
    payment: {
      id: payment.id,
      status: payment.status,
      method: payment.method,
      amount: payment.amount,
      currency: payment.currency,
      provider: payment.provider,
      externalReference: payment.externalReference,
      createdAt: payment.createdAt,
      completedAt: payment.completedAt,
      failedAt: payment.failedAt,
      fees: {
        waveFee: payment.waveFee,
        orangeFee: payment.orangeFee,
        stripeFee: payment.stripeFee,
        greenTCommission: payment.greenTCommission,
        driverEarnings: payment.driverEarnings,
      },
    },
  };
}

/**
 * Calculer les frais et commissions
 */
function calculateFees(method: string, amount: number) {
  let waveFee = 0;
  let orangeFee = 0;
  let stripeFee = 0;
  let greenTCommission = 0;
  let driverEarnings = 0;

  // Frais Wave: 1%
  if (method === 'WAVE') {
    waveFee = Math.round(amount * 0.01);
  }

  // Frais Orange Money: 1.5%
  if (method === 'ORANGE_MONEY') {
    orangeFee = Math.round(amount * 0.015);
  }

  // Frais Stripe (Mastercard/Visa): 2.9%
  if (method === 'MASTERCARD' || method === 'VISA') {
    stripeFee = Math.round(amount * 0.029);
  }

  // Commission Green T: 12% pour VTC, 8% pour Taxi
  const commissionRate = 0.12; // Pour simplifier, on utilise 12%
  greenTCommission = Math.round(amount * commissionRate);

  // Revenus chauffeur = Montant - Frais - Commission
  driverEarnings = amount - waveFee - orangeFee - stripeFee - greenTCommission;

  return {
    waveFee,
    orangeFee,
    stripeFee,
    greenTCommission,
    driverEarnings,
  };
}

/**
 * Générer une référence de paiement externe
 */
function generateReference(provider: string, paymentId: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${provider}_${timestamp}_${random}_${paymentId.substring(0, 8)}`;
}
