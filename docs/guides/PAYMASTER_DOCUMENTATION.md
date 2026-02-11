# 🏦 Paymaster - Agent de Gestion des Paiements AXEL

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-d'ensemble)
2. [Architecture](#architecture)
3. [Base de données](#base-de-données)
4. [APIs Disponibles](#apis-disponibles)
5. [SDK Client](#sdk-client)
6. [Webhooks](#webhooks)
7. [Frais et Commissions](#frais-et-commissions)
8. [Intégration](#intégration)
9. [Tests](#tests)

---

## 🎯 Vue d'ensemble

Paymaster est l'agent centralisé de gestion des paiements pour la plateforme AXEL. Il gère toutes les transactions financières entre les clients et les chauffeurs, supportant plusieurs méthodes de paiement.

### Méthodes de Paiement Supportées

| Méthode | Provider | Frais | Description |
|---------|----------|-------|-------------|
| 🌊 Wave | Wave | 1% | Paiement mobile rapide et sécurisé |
| 🟠 Orange Money | Orange | 1.5% | Paiement mobile Orange |
| 💳 Mastercard | Stripe | 2.9% | Paiement par carte Mastercard |
| 💳 Visa | Stripe | 2.9% | Paiement par carte Visa |
| 💵 Espèces | AXEL | 0% | Paiement en espèces au chauffeur |

### Fonctionnalités Principales

- ✅ Création de paiements
- ✅ Confirmation de paiements
- ✅ Annulation de paiements
- ✅ Suivi de statut en temps réel
- ✅ Historique des paiements
- ✅ Remboursements
- ✅ Webhooks pour notifications externes
- ✅ Calcul automatique des frais et commissions
- ✅ Gestion des soldes chauffeurs

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Application Frontend                 │
│              (Client / Chauffeur)                    │
└─────────────────────────┬───────────────────────────────┘
                      │
                      ▼
              ┌─────────────────┐
              │  Paymaster    │
              │     API        │
              └────────┬────────┘
                       │
        ┌──────────────┼──────────────┐
        ▼              ▼              ▼
   ┌────────┐    ┌────────┐    ┌────────┐
   │  Wave  │    │ Orange  │    │ Stripe │
   │ API    │    │  Money  │    │  API   │
   └────────┘    └────────┘    └────────┘
```

### Composants

1. **API REST Paymaster** (`/api/paymaster`)
2. **SDK Client** (`/lib/paymaster/index.ts`)
3. **Webhooks** (`/api/paymaster/webhooks`)
4. **Base de données** (`Payment` model in Prisma)

---

## 💾 Base de Données

### Modèle Payment

```prisma
model Payment {
  id                String       @id @default(cuid())
  rideId            String?
  clientId          String
  driverId          String?

  client            Client       @relation(fields: [clientId], references: [id])
  driver            Driver?      @relation(fields: [driverId], references: [id])

  // Payment Details
  method            PaymentMethod
  status            PaymentStatus @default(PENDING)
  amount            Int          // in FCFA cents
  currency          String       @default("XOF")
  externalReference String?      // Wave/Orange Money/Stripe transaction ID
  provider          String?      // Wave, Orange Money, Stripe, etc.

  // Fees & Commissions
  waveFee           Int          @default(0)
  orangeFee         Int          @default(0)
  stripeFee         Int          @default(0)
  greenTCommission  Int          @default(0)
  driverEarnings    Int          @default(0)

  // Refund Info
  refundId          String?
  refundAmount       Int?
  refundReason      String?
  refundedAt        DateTime?

  // Metadata
  metadata          String?      // JSON with additional details
  failureReason     String?
  failureCode       String?

  // Timing
  createdAt         DateTime     @default(now())
  completedAt       DateTime?
  failedAt          DateTime?
}
```

### Statuts de Paiement

| Statut | Description |
|--------|-------------|
| PENDING | Paiement en attente de confirmation |
| PROCESSING | Paiement en cours de traitement |
| COMPLETED | Paiement réussi et confirmé |
| FAILED | Paiement échoué |
| REFUNDED | Paiement remboursé |
| CANCELLED | Paiement annulé par l'utilisateur |

---

## 🔌 APIs Disponibles

### 1. POST `/api/paymaster` - Endpoint Principal

**Action: create**

Créer un nouveau paiement.

```typescript
{
  "action": "create",
  "rideId": "cmkxxx",
  "clientId": "cmkyyy",
  "driverId": "cmkzzz",
  "method": "WAVE",
  "amount": 5000, // en centimes de FCFA (50 FCFA)
  "metadata": {
    "pickup": "Dakar, Sénégal",
    "dropoff": "Aéroport, Sénégal"
  }
}
```

**Réponse:**
```json
{
  "success": true,
  "payment": {
    "id": "payment_id",
    "status": "PENDING",
    "amount": 5000,
    "method": "WAVE",
    "currency": "XOF",
    "wavePaymentUrl": "https://pay.wave.com/m/payment_id",
    "externalReference": "WAVE_1234567890_ABCDEFGH_payment",
    "fees": {
      "waveFee": 50,
      "orangeFee": 0,
      "stripeFee": 0,
      "greenTCommission": 600,
      "driverEarnings": 4350
    }
  }
}
```

---

**Action: confirm**

Confirmer un paiement (généralement appelé par les webhooks).

```typescript
{
  "action": "confirm",
  "paymentId": "payment_id",
  "provider": "WAVE",
  "externalReference": "WAVE_1234567890_ABCDEFGH_payment"
}
```

---

**Action: cancel**

Annuler un paiement en attente.

```typescript
{
  "action": "cancel",
  "paymentId": "payment_id",
  "reason": "Client a annulé la course"
}
```

---

**Action: status**

Obtenir le statut d'un paiement.

```typescript
{
  "action": "status",
  "paymentId": "payment_id"
}
```

---

### 2. GET `/api/paymaster/history` - Historique des Paiements

Obtenir l'historique des paiements d'un client ou chauffeur.

**Paramètres:**
- `clientId` - ID du client (optionnel)
- `driverId` - ID du chauffeur (optionnel)
- `status` - Filtrer par statut (optionnel)
- `method` - Filtrer par méthode (optionnel)
- `limit` - Nombre de résultats (défaut: 20)
- `offset` - Pagination (défaut: 0)

**Exemple:**
```
GET /api/paymaster/history?clientId=client_id&limit=10&offset=0
```

**Réponse:**
```json
{
  "success": true,
  "payments": [
    {
      "id": "payment_id",
      "status": "COMPLETED",
      "amount": 5000,
      "method": "WAVE",
      "currency": "XOF",
      "createdAt": "2026-01-22T12:00:00.000Z",
      "completedAt": "2026-01-22T12:00:05.000Z",
      "client": { ... },
      "driver": { ... }
    }
  ],
  "pagination": {
    "total": 50,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```

---

### 3. GET `/api/paymaster/methods` - Méthodes de Paiement

Obtenir la liste des méthodes de paiement disponibles.

**Réponse:**
```json
{
  "success": true,
  "methods": [
    {
      "id": "WAVE",
      "name": "Wave",
      "icon": "🌊",
      "color": "#00A6E6",
      "description": "Paiement mobile rapide",
      "provider": "Wave",
      "fee": "1%",
      "feeDescription": "1% du montant de la transaction",
      "enabled": true
    },
    {
      "id": "ORANGE_MONEY",
      "name": "Orange Money",
      "icon": "🟠",
      "color": "#FF7900",
      "description": "Paiement mobile Orange",
      "provider": "Orange",
      "fee": "1.5%",
      "feeDescription": "1.5% du montant de la transaction",
      "enabled": true
    },
    {
      "id": "MASTERCARD",
      "name": "Mastercard",
      "icon": "💳",
      "color": "#EB001B",
      "description": "Carte de crédit Mastercard",
      "provider": "Stripe",
      "fee": "2.9%",
      "feeDescription": "2.9% du montant de la transaction (Stripe)",
      "enabled": true
    },
    {
      "id": "VISA",
      "name": "Visa",
      "icon": "💳",
      "color": "#1A1F71",
      "description": "Carte de crédit Visa",
      "provider": "Stripe",
      "fee": "2.9%",
      "feeDescription": "2.9% du montant de la transaction (Stripe)",
      "enabled": true
    },
    {
      "id": "CASH",
      "name": "Espèces",
      "icon": "💵",
      "color": "#22C55E",
      "description": "Paiement en espèces au chauffeur",
      "provider": "AXEL",
      "fee": "0%",
      "feeDescription": "Aucuns frais pour le client",
      "enabled": true
    }
  ]
}
```

---

### 4. POST `/api/paymaster/refunds` - Remboursements

Créer un remboursement pour un paiement existant.

**Requête:**
```typescript
{
  "paymentId": "payment_id",
  "amount": 5000, // Optionnel - si omis, remboursement total
  "reason": "Course annulée par le client"
}
```

**Réponse:**
```json
{
  "success": true,
  "refund": {
    "id": "REF_1234567890_ABC",
    "originalPaymentId": "payment_id",
    "amount": 5000,
    "currency": "XOF",
    "reason": "Course annulée par le client",
    "refundedAt": "2026-01-22T12:00:00.000Z"
  },
  "message": "Remboursement traité avec succès"
}
```

**GET avec paramètres:**
- `clientId` - ID du client (optionnel)
- `driverId` - ID du chauffeur (optionnel)
- `limit` - Nombre de résultats (défaut: 20)
- `offset` - Pagination (défaut: 0)

---

## 🪝 Webhooks

Les webhooks permettent aux providers externes de notifier AXEL des changements de statut des paiements.

### POST `/api/paymaster/webhooks/wave` - Webhook Wave

**Notifications supportées:**
- `success` - Paiement réussi
- `completed` - Paiement complété
- `failed` - Paiement échoué
- `cancelled` - Paiement annulé

**Format attendu:**
```json
{
  "payment_id": "WAVE_transaction_id",
  "status": "success",
  "amount": 5000,
  "reference": "ref_123",
  "client_reference": "payment_id"
}
```

---

### POST `/api/paymaster/webhooks/orange` - Webhook Orange Money

**Notifications supportées:**
- `success` - Paiement réussi
- `completed` - Paiement complété
- `failed` - Paiement échoué
- `cancelled` - Paiement annulé
- `rejected` - Paiement rejeté

**Format attendu:**
```json
{
  "payment_id": "ORANGE_transaction_id",
  "status": "success",
  "amount": 5000,
  "transaction_id": "txn_123",
  "reference": "ref_456"
}
```

**Comportement:**
- ✅ Logs les webhooks entrants
- ✅ Met à jour automatiquement les paiements
- ✅ Met à jour les courses associées
- ✅ Met à jour les soldes chauffeurs
- ✅ Retourne toujours 200 (pour éviter les renotifications)

---

## 💰 Frais et Commissions

### Structure des Frais

Pour un paiement de **5000 FCFA** (500 centimes):

| Méthode | Frais Provider | Commission Green T | Revenus Chauffeur | Total Client |
|---------|---------------|------------------|-----------------|--------------|
| Wave | 50 FCFA | 600 FCFA | 4350 FCFA | 5000 FCFA |
| Orange Money | 75 FCFA | 600 FCFA | 4325 FCFA | 5000 FCFA |
| Mastercard | 145 FCFA | 600 FCFA | 4255 FCFA | 5000 FCFA |
| Visa | 145 FCFA | 600 FCFA | 4255 FCFA | 5000 FCFA |
| Espèces | 0 FCFA | 600 FCFA | 4400 FCFA | 5000 FCFA |

### Formules de Calcul

```typescript
// Frais Wave (1%)
waveFee = Math.round(amount * 0.01)

// Frais Orange Money (1.5%)
orangeFee = Math.round(amount * 0.015)

// Frais Stripe/Card (2.9%)
stripeFee = Math.round(amount * 0.029)

// Commission Green T (12% VTC, 8% Taxi)
greenTCommission = Math.round(amount * commissionRate)

// Revenus Chauffeur
driverEarnings = amount - waveFee - orangeFee - stripeFee - greenTCommission
```

---

## 🔌 SDK Client

### Installation

Le SDK est disponible dans `/lib/paymaster/index.ts`.

### Utilisation

```typescript
import { PaymasterClient, paymaster } from '@/lib/paymaster';

// Créer un paiement
const response = await paymaster.createPayment({
  rideId: 'ride_id',
  clientId: 'client_id',
  method: 'WAVE',
  amount: 5000,
});

if (response.success) {
  const { wavePaymentUrl } = response.payment!;
  // Rediriger l'utilisateur vers l'URL de paiement
  window.location.href = wavePaymentUrl;
}

// Obtenir le statut
const status = await paymaster.getPaymentStatus('payment_id');

// Obtenir l'historique
const history = await paymaster.getPaymentHistory({
  clientId: 'client_id',
  limit: 20,
});

// Obtenir les méthodes disponibles
const methods = await paymaster.getPaymentMethods();

// Créer un remboursement
const refund = await paymaster.createRefund({
  paymentId: 'payment_id',
  reason: 'Service non conforme',
});
```

---

## 🔧 Intégration

### Étape 1: Configurer les webhooks

**Wave:**
```
https://votre-domaine.com/api/paymaster/webhooks/wave
```

**Orange Money:**
```
https://votre-domaine.com/api/paymaster/webhooks/orange
```

### Étape 2: Créer un paiement

```typescript
const response = await paymaster.createPayment({
  rideId: rideId,
  clientId: userId,
  method: selectedMethod,
  amount: priceInCents,
});
```

### Étape 3: Rediriger vers le paiement

```typescript
if (response.payment?.wavePaymentUrl) {
  router.push(response.payment.wavePaymentUrl);
} else if (response.payment?.orangeMoneyPaymentUrl) {
  router.push(response.payment.orangeMoneyPaymentUrl);
} else if (response.payment?.cardPaymentUrl) {
  router.push(response.payment.cardPaymentUrl);
}
```

### Étape 4: Webhook confirme automatiquement

Les webhooks confirmeront le paiement et mettront à jour la base de données.

---

## 🧪 Tests

### Test API Paymaster

```bash
# Créer un paiement Wave
curl -X POST http://localhost:3000/api/paymaster \
  -H "Content-Type: application/json" \
  -d '{
    "action": "create",
    "clientId": "client_id",
    "method": "WAVE",
    "amount": 5000
  }'

# Obtenir le statut
curl -X POST http://localhost:3000/api/paymaster \
  -H "Content-Type: application/json" \
  -d '{
    "action": "status",
    "paymentId": "payment_id"
  }'

# Obtenir l'historique
curl "http://localhost:3000/api/paymaster/history?clientId=client_id&limit=10"

# Obtenir les méthodes
curl "http://localhost:3000/api/paymaster/methods"
```

---

## 📊 Monitoring et Logging

### Logs

Tous les webhooks et erreurs sont loggés dans la console du serveur.

**Logs Paymaster:**
- `Wave Webhook received:` - Webhook Wave reçu
- `Orange Money Webhook received:` - Webhook Orange reçu
- `Paymaster error:` - Erreur Paymaster
- `Wave webhook processed successfully` - Webhook Wave traité
- `Orange Money webhook processed successfully` - Webhook Orange traité

### Sécurité

- ✅ Validation des paramètres d'entrée
- ✅ Vérification des permissions (clientId ou driverId requis)
- ✅ Protection contre les paiements en double
- ✅ Transactions atomiques pour la cohérence des données
- ✅ Webhooks sécurisés avec retour HTTP 200

---

## 📈 Statistiques

L'agent Paymaster fournit des statistiques via le modèle `SystemHealth`:

```prisma
model SystemHealth {
  pendingPayments   Int      @default(0)
  // ... autres métriques
}
```

---

## 🎉 Conclusion

L'agent Paymaster est maintenant **entièrement opérationnel** et prêt à gérer tous les paiements AXEL.

### Fonctionnalités Disponibles

✅ Création de paiements multi-méthodes
✅ Suivi de statut en temps réel
✅ Historique des paiements
✅ Remboursements automatiques
✅ Webhooks pour notifications externes
✅ Calcul automatique des frais et commissions
✅ Gestion des soldes chauffeurs
✅ SDK client pour intégration facile
✅ Documentation complète

---

**Pour utiliser l'agent Paymaster, intégrez le SDK client dans votre application frontend et utilisez les APIs REST.**

---

*Version: 1.0.0*
*Date: 2026-01-22*
*Plateforme: AXEL Mobility Platform*
