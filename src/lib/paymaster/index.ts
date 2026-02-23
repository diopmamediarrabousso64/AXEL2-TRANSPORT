/**
 * Paymaster SDK - Bibliothèque client pour gérer les paiements
 *
 * Ce SDK facilite l'intégration avec le système Paymaster
 */

import { logger } from '../logger';

export interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  provider: string;
  fee: string;
  feeDescription: string;
  enabled: boolean;
}

export interface PaymentRequest {
  rideId?: string;
  clientId: string;
  driverId?: string;
  method: 'WAVE' | 'ORANGE_MONEY' | 'MASTERCARD' | 'VISA' | 'CASH';
  amount: number; // en centimes de FCFA
  metadata?: Record<string, any>;
}

export interface PaymentResponse {
  success: boolean;
  payment?: {
    id: string;
    status: string;
    amount: number;
    method: string;
    currency: string;
    wavePaymentUrl?: string;
    orangeMoneyPaymentUrl?: string;
    cardPaymentUrl?: string;
    externalReference?: string;
    fees?: {
      waveFee: number;
      orangeFee: number;
      stripeFee: number;
      greenTCommission: number;
      driverEarnings: number;
    };
  };
  error?: string;
  message?: string;
}

export interface PaymentStatusResponse {
  success: boolean;
  payment?: {
    id: string;
    status: string;
    method: string;
    amount: number;
    currency: string;
    provider?: string;
    externalReference?: string;
    createdAt: Date;
    completedAt?: Date;
    failedAt?: Date;
  };
  error?: string;
}

export interface RefundRequest {
  paymentId: string;
  amount?: number;
  reason?: string;
}

export interface RefundResponse {
  success: boolean;
  refund?: {
    id: string;
    originalPaymentId: string;
    amount: number;
    currency: string;
    reason?: string;
    refundedAt: Date;
  };
  error?: string;
  message?: string;
}

/**
 * Paymaster Client SDK
 */
export class PaymasterClient {
  private baseUrl: string;

  constructor(baseUrl: string = '/api/paymaster') {
    this.baseUrl = baseUrl;
  }

  /**
   * Créer un nouveau paiement
   */
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'create',
          ...request,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster createPayment error:', error);
      return {
        success: false,
        error: 'Erreur lors de la création du paiement',
      };
    }
  }

  /**
   * Confirmer un paiement
   */
  async confirmPayment(paymentId: string, provider?: string, externalReference?: string): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'confirm',
          paymentId,
          provider,
          externalReference,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster confirmPayment error:', error);
      return {
        success: false,
        error: 'Erreur lors de la confirmation du paiement',
      };
    }
  }

  /**
   * Annuler un paiement
   */
  async cancelPayment(paymentId: string, reason?: string): Promise<PaymentResponse> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'cancel',
          paymentId,
          reason,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster cancelPayment error:', error);
      return {
        success: false,
        error: 'Erreur lors de l\'annulation du paiement',
      };
    }
  }

  /**
   * Obtenir le statut d'un paiement
   */
  async getPaymentStatus(paymentId: string): Promise<PaymentStatusResponse> {
    try {
      const response = await fetch(`${this.baseUrl}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'status',
          paymentId,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster getPaymentStatus error:', error);
      return {
        success: false,
        error: 'Erreur lors de la récupération du statut',
      };
    }
  }

  /**
   * Obtenir l'historique des paiements
   */
  async getPaymentHistory(params: {
    clientId?: string;
    driverId?: string;
    status?: string;
    method?: string;
    limit?: number;
    offset?: number;
  }): Promise<any> {
    try {
      const queryParams = new URLSearchParams();

      if (params.clientId) queryParams.append('clientId', params.clientId);
      if (params.driverId) queryParams.append('driverId', params.driverId);
      if (params.status) queryParams.append('status', params.status);
      if (params.method) queryParams.append('method', params.method);
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.offset) queryParams.append('offset', params.offset.toString());

      const response = await fetch(`${this.baseUrl}/history?${queryParams.toString()}`);
      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster getPaymentHistory error:', error);
      return {
        success: false,
        error: 'Erreur lors de la récupération de l\'historique',
      };
    }
  }

  /**
   * Obtenir les méthodes de paiement disponibles
   */
  async getPaymentMethods(): Promise<{ success: boolean; methods?: PaymentMethod[]; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/methods`);
      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster getPaymentMethods error:', error);
      return {
        success: false,
        error: 'Erreur lors de la récupération des méthodes de paiement',
      };
    }
  }

  /**
   * Créer un remboursement
   */
  async createRefund(request: RefundRequest): Promise<RefundResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/refunds`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster createRefund error:', error);
      return {
        success: false,
        error: 'Erreur lors de la création du remboursement',
      };
    }
  }

  /**
   * Obtenir l'historique des remboursements
   */
  async getRefundHistory(params: {
    clientId?: string;
    driverId?: string;
    limit?: number;
    offset?: number;
  }): Promise<any> {
    try {
      const queryParams = new URLSearchParams();

      if (params.clientId) queryParams.append('clientId', params.clientId);
      if (params.driverId) queryParams.append('driverId', params.driverId);
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.offset) queryParams.append('offset', params.offset.toString());

      const response = await fetch(`${this.baseUrl}/refunds?${queryParams.toString()}`);
      const data = await response.json();
      return data;
    } catch (error) {
      logger.error('Paymaster getRefundHistory error:', error);
      return {
        success: false,
        error: 'Erreur lors de la récupération de l\'historique des remboursements',
      };
    }
  }
}

// Export d'une instance par défaut
export const paymaster = new PaymasterClient();

// Hook React pour utiliser Paymaster
export function usePaymaster() {
  return {
    paymaster,
  };
}
