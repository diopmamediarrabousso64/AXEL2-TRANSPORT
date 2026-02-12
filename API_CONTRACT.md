# CONTRAT API - PLATEFORME AXEL2
## GREEN T SARL - Plateforme de Mobilité

**Version :** 1.0.0  
**Base URL :** `https://api.axel.greent.sn` (Production) | `http://localhost:3000` (Développement)  
**Format :** JSON  
**Authentification :** JWT via NextAuth.js  

---

## AUTHENTIFICATION

### POST /api/auth/[...nextauth]
**Description :** Endpoint NextAuth pour l'authentification

**Headers :**
```
Content-Type: application/json
```

**Body :**
```json
{
  "email": "string",
  "password": "string"
}
```

**Réponses :**
- `200 OK` : Authentification réussie
  ```json
  {
    "user": {
      "id": "string",
      "email": "string",
      "role": "ADMIN|CLIENT|DRIVER",
      "name": "string",
      "clientId": "string?",
      "driverId": "string?"
    },
    "token": "string"
  }
  ```
- `401 Unauthorized` : Identifiants invalides
- `403 Forbidden` : Compte bloqué/suspendu

### POST /api/auth/register
**Description :** Inscription d'un nouvel utilisateur

**Body :**
```json
{
  "email": "string",
  "password": "string",
  "name": "string",
  "phone": "string?",
  "role": "CLIENT|DRIVER"
}
```

**Réponses :**
- `201 Created` : Utilisateur créé
- `400 Bad Request` : Données invalides
- `409 Conflict` : Email déjà utilisé

### POST /api/auth/login
**Description :** Connexion utilisateur

**Body :**
```json
{
  "email": "string",
  "password": "string"
}
```

**Réponses :**
- `200 OK` : Connexion réussie
- `401 Unauthorized` : Identifiants invalides

---

## GESTION DES COURSES

### GET /api/rides
**Description :** Lister les courses avec filtres et pagination

**Headers :**
```
Authorization: Bearer {token}
```

**Query Parameters :**
- `status` : `REQUESTED|ACCEPTED|DRIVER_ARRIVED|IN_PROGRESS|COMPLETED|CANCELLED|NO_SHOW`
- `clientId` : string (admin/driver seulement)
- `driverId` : string (admin seulement)
- `page` : number (défaut: 1)
- `limit` : number (défaut: 50)

**Réponses :**
- `200 OK` : Liste des courses
  ```json
  {
    "rides": [
      {
        "id": "string",
        "clientId": "string",
        "driverId": "string?",
        "pickupAddress": "string",
        "dropoffAddress": "string",
        "status": "string",
        "type": "VTC_AXEL|TAXI_JAUNE|INTERMODAL",
        "price": "number",
        "createdAt": "string"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number",
      "pages": "number"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### POST /api/rides
**Description :** Créer une nouvelle course

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "pickupLat": "number",
  "pickupLng": "number",
  "pickupAddress": "string",
  "dropoffLat": "number",
  "dropoffLng": "number",
  "dropoffAddress": "string",
  "type": "VTC_AXEL|TAXI_JAUNE|INTERMODAL",
  "paymentMethod": "WAVE|ORANGE_MONEY|MASTERCARD|VISA|CASH",
  "estimatedDuration": "number?"
}
```

**Réponses :**
- `201 Created` : Course créée
  ```json
  {
    "ride": {
      "id": "string",
      "clientId": "string",
      "pickupAddress": "string",
      "dropoffAddress": "string",
      "status": "REQUESTED",
      "type": "string",
      "basePrice": "number",
      "finalPrice": "number",
      "estimatedDuration": "number?",
      "createdAt": "string"
    }
  }
  ```
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### GET /api/rides/{id}
**Description :** Obtenir les détails d'une course

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Détails de la course
  ```json
  {
    "ride": {
      "id": "string",
      "clientId": "string",
      "driverId": "string?",
      "pickupAddress": "string",
      "dropoffAddress": "string",
      "status": "string",
      "type": "string",
      "price": "number",
      "paymentMethod": "string",
      "paymentStatus": "string",
      "createdAt": "string",
      "acceptedAt": "string?",
      "startedAt": "string?",
      "completedAt": "string?",
      "client": {
        "name": "string",
        "phone": "string?"
      },
      "driver": {
        "name": "string?",
        "phone": "string?",
        "vehiclePlate": "string?"
      }
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Accès non autorisé
- `404 Not Found` : Course non trouvée

### PATCH /api/rides/{id}
**Description :** Mettre à jour une course (statut, driver, etc.)

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "status": "ACCEPTED|DRIVER_ARRIVED|IN_PROGRESS|COMPLETED|CANCELLED",
  "driverId": "string?",
  "actualDuration": "number?",
  "clientRating": "number?",
  "driverRating": "number?"
}
```

**Réponses :**
- `200 OK` : Course mise à jour
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Course non trouvée

### POST /api/rides/{id}/call-driver
**Description :** Appeler le conducteur d'une course

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Appel initié
  ```json
  {
    "success": "boolean",
    "message": "string"
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Course non trouvée

### POST /api/rides/{id}/call-client
**Description :** Appeler le client d'une course

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Appel initié
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Course non trouvée

### POST /api/rides/{id}/share
**Description :** Partager les détails d'une course

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : URL de partage générée
  ```json
  {
    "shareUrl": "string",
    "expiresAt": "string"
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Course non trouvée

---

## GESTION DES CONDUCTEURS

### GET /api/drivers
**Description :** Lister les conducteurs avec filtres

**Headers :**
```
Authorization: Bearer {token}
```

**Query Parameters :**
- `status` : `OFFLINE|ONLINE|ON_RIDE|BREAK`
- `vehicleType` : `VTC_AXEL|TAXI_JAUNE`
- `page` : number (défaut: 1)
- `limit` : number (défaut: 50)

**Réponses :**
- `200 OK` : Liste des conducteurs
  ```json
  {
    "drivers": [
      {
        "id": "string",
        "userId": "string",
        "name": "string",
        "phone": "string",
        "vehicleType": "string",
        "licensePlate": "string",
        "status": "string",
        "currentLat": "number?",
        "currentLng": "number?",
        "rating": "number",
        "totalRides": "number",
        "earnings": "number"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number",
      "pages": "number"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### GET /api/drivers/{id}
**Description :** Obtenir les détails d'un conducteur

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Détails du conducteur
  ```json
  {
    "driver": {
      "id": "string",
      "userId": "string",
      "name": "string",
      "phone": "string",
      "vehicleType": "string",
      "licensePlate": "string",
      "status": "string",
      "currentLat": "number?",
      "currentLng": "number?",
      "rating": "number",
      "totalRides": "number",
      "earnings": "number",
      "availableBalance": "number",
      "pendingBalance": "number",
      "documentsVerified": "boolean",
      "createdAt": "string"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Conducteur non trouvé

### POST /api/drivers/{id}
**Description :** Mettre à jour un conducteur

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "status": "OFFLINE|ONLINE|ON_RIDE|BREAK",
  "currentLat": "number?",
  "currentLng": "number?",
  "documentsVerified": "boolean?"
}
```

**Réponses :**
- `200 OK` : Conducteur mis à jour
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Conducteur non trouvé

### DELETE /api/drivers/{id}
**Description :** Désactiver un conducteur

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `204 No Content` : Conducteur désactivé
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant
- `404 Not Found` : Conducteur non trouvé

---

## GESTION DES CLIENTS

### GET /api/clients
**Description :** Lister les clients

**Headers :**
```
Authorization: Bearer {token}
```

**Query Parameters :**
- `page` : number (défaut: 1)
- `limit` : number (défaut: 50)

**Réponses :**
- `200 OK` : Liste des clients
  ```json
  {
    "clients": [
      {
        "id": "string",
        "userId": "string",
        "name": "string",
        "email": "string",
        "phone": "string?",
        "totalRides": "number",
        "totalSpent": "number",
        "loyaltyPoints": "number",
        "createdAt": "string"
      }
    ],
    "pagination": {
      "page": "number",
      "limit": "number",
      "total": "number",
      "pages": "number"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

---

## SYSTÈME DE PAIEMENT (PAYMASTER)

### POST /api/paymaster
**Description :** Gestion centralisée des paiements

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "create|confirm|cancel|status",
  "paymentId": "string?",
  "rideId": "string?",
  "amount": "number",
  "method": "WAVE|ORANGE_MONEY|MASTERCARD|VISA|CASH",
  "provider": "string?",
  "externalReference": "string?",
  "reason": "string?"
}
```

**Réponses :**
- `200 OK` : Action exécutée
  ```json
  {
    "success": "boolean",
    "payment": {
      "id": "string",
      "status": "PENDING|PROCESSING|COMPLETED|FAILED|REFUNDED|CANCELLED",
      "amount": "number",
      "method": "string",
      "reference": "string?",
      "createdAt": "string"
    },
    "error": "string?"
  }
  ```
- `400 Bad Request` : Action non reconnue
- `401 Unauthorized` : Non authentifié

### GET /api/paymaster/history
**Description :** Historique des paiements

**Headers :**
```
Authorization: Bearer {token}
```

**Query Parameters :**
- `clientId` : string
- `driverId` : string
- `status` : string
- `method` : string
- `page` : number (défaut: 1)
- `limit` : number (défaut: 50)

**Réponses :**
- `200 OK` : Historique des paiements
- `401 Unauthorized` : Non authentifié

### GET /api/paymaster/methods
**Description :** Méthodes de paiement disponibles

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Liste des méthodes
  ```json
  {
    "methods": [
      {
        "code": "WAVE",
        "name": "Wave",
        "fee": 1.0,
        "available": true
      },
      {
        "code": "ORANGE_MONEY",
        "name": "Orange Money",
        "fee": 1.5,
        "available": true
      }
    ]
  }
  ```
- `401 Unauthorized` : Non authentifié

### POST /api/paymaster/refunds
**Description :** Créer un remboursement

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "paymentId": "string",
  "amount": "number",
  "reason": "string"
}
```

**Réponses :**
- `200 OK` : Remboursement créé
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié

### POST /api/paymaster/webhooks/wave
**Description :** Webhook Wave pour les notifications de paiement

**Headers :**
```
X-Wave-Signature: string
```

**Body :** (Format Wave)
```json
{
  "transaction_id": "string",
  "amount": "number",
  "status": "SUCCESS|FAILED",
  "metadata": "object"
}
```

**Réponses :**
- `200 OK` : Webhook traité
- `400 Bad Request` : Signature invalide

### POST /api/paymaster/webhooks/orange
**Description :** Webhook Orange Money pour les notifications de paiement

**Headers :**
```
X-Orange-Signature: string
```

**Body :** (Format Orange Money)
```json
{
  "transactionId": "string",
  "amount": "number",
  "status": "SUCCESS|FAILED",
  "metadata": "object"
}
```

**Réponses :**
- `200 OK` : Webhook traité
- `400 Bad Request` : Signature invalide

---

## ADMINISTRATION

### GET /api/admin/dashboard
**Description :** Tableau de bord administrateur

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Statistiques système
  ```json
  {
    "stats": {
      "totalRides": "number",
      "activeRides": "number",
      "totalDrivers": "number",
      "onlineDrivers": "number",
      "totalClients": "number",
      "totalRevenue": "number",
      "todayRevenue": "number"
    },
    "recentRides": "array",
    "systemHealth": {
      "api": "number",
      "database": "number",
      "payments": "number"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### POST /api/admin/full-audit
**Description :** Exécuter un audit complet du système

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Rapport d'audit
  ```json
  {
    "audit": {
      "timestamp": "string",
      "checks": [
        {
          "name": "string",
          "passed": "boolean",
          "details": "string"
        }
      ],
      "score": "number",
      "recommendations": "array"
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### GET /api/admin/config
**Description :** Obtenir la configuration système

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Configuration
  ```json
  {
    "config": {
      "pricing": {
        "vtcBasePrice": "number",
        "taxiBasePrice": "number",
        "commissionVtc": "number",
        "commissionTaxi": "number"
      },
      "paymentFees": {
        "wave": "number",
        "orangeMoney": "number",
        "cards": "number"
      },
      "system": {
        "maintenanceMode": "boolean",
        "maxRideDistance": "number"
      }
    }
  }
  ```
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

### POST /api/admin/generate-report
**Description :** Générer un rapport personnalisé

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "type": "DAILY|WEEKLY|MONTHLY|CUSTOM",
  "startDate": "string",
  "endDate": "string",
  "format": "JSON|CSV|PDF"
}
```

**Réponses :**
- `200 OK` : Rapport généré
- `400 Bad Request` : Paramètres invalides
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Rôle insuffisant

---

## AGENTS IA

### POST /api/agents/skywatch
**Description :** Agent de surveillance météorologique

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "scan|update|trigger",
  "location": "string"
}
```

**Réponses :**
- `200 OK` : Données météo
  ```json
  {
    "weather": {
      "location": "string",
      "condition": "string",
      "temperature": "number",
      "humidity": "number",
      "priceImpact": "boolean",
      "surcharge": "number"
    }
  }
  ```

### POST /api/agents/dynamic-pricer
**Description :** Agent de tarification dynamique

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "calculate|update",
  "zone": "string",
  "demandLevel": "LOW|MEDIUM|HIGH|CRITICAL"
}
```

**Réponses :**
- `200 OK` : Prix calculé
  ```json
  {
    "pricing": {
      "zone": "string",
      "basePrice": "number",
      "currentPrice": "number",
      "demandModifier": "number",
      "weatherModifier": "number"
    }
  }
  ```

### POST /api/agents/sentinel
**Description :** Agent de détection de fraude

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "check|report",
  "rideId": "string?",
  "paymentId": "string?"
}
```

**Réponses :**
- `200 OK` : Analyse de sécurité
  ```json
  {
    "security": {
      "riskLevel": "LOW|MEDIUM|HIGH|CRITICAL",
      "alerts": "array",
      "recommendations": "array"
    }
  }
  ```

### POST /api/agents/loyalty-creator
**Description :** Agent de gestion de fidélité

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "analyze|promo",
  "clientId": "string"
}
```

**Réponses :**
- `200 OK` : Analyse de fidélité
  ```json
  {
    "loyalty": {
      "clientId": "string",
      "points": "number",
      "tier": "string",
      "recommendations": "array"
    }
  }
  ```

### POST /api/agents/glm-audit
**Description :** Agent d'audit automatique

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "action": "run|test",
  "checkType": "UI_TEST|API_TEST|PRICE_CONSISTENCY|PAYMENT_VERIFICATION"
}
```

**Réponses :**
- `200 OK` : Rapport d'audit
  ```json
  {
    "audit": {
      "timestamp": "string",
      "checks": "array",
      "score": "number",
      "issues": "array"
    }
  }
  ```

---

## MONITORING ET SANTÉ

### GET /api/health
**Description :** Vérifier la santé de l'API

**Réponses :**
- `200 OK` : Système opérationnel
  ```json
  {
    "status": "healthy",
    "timestamp": "string",
    "version": "string",
    "uptime": "number"
  }
  ```
- `503 Service Unavailable` : Problèmes détectés

### GET /api/metrics
**Description :** Métriques système

**Headers :**
```
Authorization: Bearer {token}
```

**Réponses :**
- `200 OK` : Métriques
  ```json
  {
    "metrics": {
      "requests": {
        "total": "number",
        "lastHour": "number",
        "errors": "number"
      },
      "performance": {
        "responseTime": "number",
        "uptime": "number"
      },
      "business": {
        "ridesPerHour": "number",
        "conversionRate": "number"
      }
    }
  }
  ```
- `401 Unauthorized` : Non authentifié

---

## PROCESSUS DE PAIEMENT

### POST /api/payments/process
**Description :** Traiter un paiement

**Headers :**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Body :**
```json
{
  "rideId": "string",
  "method": "WAVE|ORANGE_MONEY|MASTERCARD|VISA|CASH",
  "amount": "number",
  "clientPhone": "string?",
  "cardToken": "string?"
}
```

**Réponses :**
- `200 OK` : Paiement traité
  ```json
  {
    "success": "boolean",
    "payment": {
      "id": "string",
      "status": "string",
      "transactionId": "string?",
      "amount": "number",
      "fee": "number",
      "netAmount": "number"
    },
    "error": "string?"
  }
  ```
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié

---

## CODES D'ERREUR

### Erreurs d'Authentification
- `AUTH_001` : Token JWT invalide
- `AUTH_002` : Token expiré
- `AUTH_003` : Rôle insuffisant
- `AUTH_004` : Compte suspendu

### Erreurs de Validation
- `VAL_001` : Données requises manquantes
- `VAL_002` : Format invalide
- `VAL_003` : Valeur hors limites
- `VAL_004` : Contrainte violée

### Erreurs Métier
- `BIZ_001` : Course non trouvée
- `BIZ_002` : Conducteur non disponible
- `BIZ_003` : Paiement échoué
- `BIZ_004` : Solde insuffisant

### Erreurs Système
- `SYS_001` : Base de données indisponible
- `SYS_002` : Service externe indisponible
- `SYS_003` : Erreur interne
- `SYS_004` : Maintenance en cours

---

## SÉCURITÉ

### Headers de Sécurité
- `Authorization: Bearer {token}` : Authentification JWT
- `X-API-Key` : Clé API pour les services externes
- `X-Request-ID` : ID de requête pour le tracing

### Rate Limiting
- **Clients** : 100 requêtes/minute
- **Conducteurs** : 200 requêtes/minute
- **Administrateurs** : 500 requêtes/minute
- **Webhooks** : 10 requêtes/seconde

### Validation
- Toutes les entrées sont validées avec Zod
- Sanitisation des données utilisateur
- Protection contre les injections SQL
- Validation des signatures webhook

---

## VERSIONING

### Format de Version
```
/v1/api/{endpoint}
```

### Politique de Version
- **Version majeure** : Changements incompatibles
- **Version mineure** : Nouvelles fonctionnalités
- **Correctifs** : Corrections de bugs

### Support des Versions
- Version actuelle : v1
- Support minimum : 6 mois après nouvelle version
- Déprication : 3 mois de préavis

---

## EXEMPLES D'UTILISATION

### Créer une course
```bash
curl -X POST "https://api.axel.greent.sn/api/rides" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "pickupLat": 14.6928,
    "pickupLng": -17.4467,
    "pickupAddress": "Dakar Plateau",
    "dropoffLat": 14.7167,
    "dropoffLng": -17.4677,
    "dropoffAddress": "Ouakam",
    "type": "VTC_AXEL",
    "paymentMethod": "WAVE"
  }'
```

### Payer une course
```bash
curl -X POST "https://api.axel.greent.sn/api/payments/process" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "rideId": "clxyz123456",
    "method": "WAVE",
    "amount": 2500,
    "clientPhone": "+221771234567"
  }'
```

### Obtenir le statut d'un conducteur
```bash
curl -X GET "https://api.axel.greent.sn/api/drivers/clabc123456" \
  -H "Authorization: Bearer {token}"
```

---

**Dernière mise à jour :** 12 février 2026  
**Contact API :** api-support@greent.sn  
**Documentation :** https://docs.axel.greent.sn  
**Support :** support@greent.sn
