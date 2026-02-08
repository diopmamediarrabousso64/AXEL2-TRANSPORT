import { NextResponse } from 'next/server';

/**
 * Obtenir les méthodes de paiement disponibles
 */
export async function GET() {
  const paymentMethods = [
    {
      id: 'WAVE',
      name: 'Wave',
      icon: '🌊',
      color: '#00A6E6',
      description: 'Paiement mobile rapide',
      provider: 'Wave',
      fee: '1%',
      feeDescription: '1% du montant de la transaction',
      enabled: true,
    },
    {
      id: 'ORANGE_MONEY',
      name: 'Orange Money',
      icon: '🟠',
      color: '#FF7900',
      description: 'Paiement mobile Orange',
      provider: 'Orange',
      fee: '1.5%',
      feeDescription: '1.5% du montant de la transaction',
      enabled: true,
    },
    {
      id: 'MASTERCARD',
      name: 'Mastercard',
      icon: '💳',
      color: '#EB001B',
      description: 'Carte de crédit Mastercard',
      provider: 'Stripe',
      fee: '2.9%',
      feeDescription: '2.9% du montant de la transaction (Stripe)',
      enabled: true,
    },
    {
      id: 'VISA',
      name: 'Visa',
      icon: '💳',
      color: '#1A1F71',
      description: 'Carte de crédit Visa',
      provider: 'Stripe',
      fee: '2.9%',
      feeDescription: '2.9% du montant de la transaction (Stripe)',
      enabled: true,
    },
    {
      id: 'CASH',
      name: 'Espèces',
      icon: '💵',
      color: '#22C55E',
      description: 'Paiement en espèces au chauffeur',
      provider: 'AXEL',
      fee: '0%',
      feeDescription: 'Aucuns frais pour le client',
      enabled: true,
    },
  ];

  return NextResponse.json({
    success: true,
    methods: paymentMethods,
  });
}
