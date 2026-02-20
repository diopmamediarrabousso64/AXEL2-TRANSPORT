# Test Manuel des Moyens de Paiement

## Objectif
Vérifier que tous les moyens de paiement (Wave, Orange Money, Visa, Mastercard, Cash) sont fonctionnels.

## Modifications Effectuées

### 1. Interface Utilisateur (Frontend)
✅ **Fichier**: `src/components/dashboard/client-view.tsx`
- Ajout de tous les moyens de paiement avec leurs icônes
- Système de sélection interactif
- Interface utilisateur moderne avec badges de sélection

✅ **Fichier**: `src/hooks/use-client-actions.ts`
- Ajout de l'état `selectedPaymentMethod`
- Transmission du moyen de paiement sélectionné lors de la réservation

### 2. Backend (API)
✅ **Fichier**: `src/app/api/rides/route.ts`
- **Calcul automatique des frais** selon le moyen de paiement:
  - Wave: 1% de frais
  - Orange Money: 1.5% de frais
  - Visa/Mastercard: 2.9% de frais (Stripe)
  - Cash: 0% de frais
- **Création automatique d'un enregistrement Payment** pour chaque course
- **Génération de références externes** et URLs de paiement
- **Calcul des revenus du chauffeur** après déduction des frais et commissions

### 3. Validation
✅ **Fichier**: `prisma/schema.prisma`
- Enum `PaymentMethod` contient: WAVE, ORANGE_MONEY, MASTERCARD, VISA, CASH
- Modèle `Payment` avec tous les champs nécessaires

## Instructions de Test

### Test 1: Vérifier l'Interface
1. Ouvrir http://localhost:3000
2. Se connecter (admin@axel.sn / admin123)
3. Aller dans l'onglet "Client"
4. Descendre jusqu'à la section "Moyens de Paiement"
5. **Vérifier que vous voyez**:
   - 🌊 Wave
   - 🟠 Orange Money
   - 💳 Visa
   - 💳 Mastercard
   - 💵 Espèces

### Test 2: Sélection des Moyens de Paiement
1. Cliquer sur chaque moyen de paiement
2. Vérifier que le badge "Sélectionné" apparaît sur celui cliqué
3. Vérifier que la couleur change (fond vert émeraude)

### Test 3: Créer une Course avec Différents Moyens
1. **Avec Wave**:
   - Sélectionner Wave
   - Entrer une destination (ex: "Mermoz")
   - Cliquer "Réserver un chauffeur"
   - Vérifier le message de succès

2. **Avec Orange Money**:
   - Sélectionner Orange Money
   - Entrer une destination (ex: "Almadies")
   - Cliquer "Réserver un chauffeur"
   - Vérifier le message de succès

3. **Avec Visa**:
   - Sélectionner Visa
   - Entrer une destination (ex: "Plateau")
   - Cliquer "Réserver un chauffeur"
   - Vérifier le message de succès

### Test 4: Vérifier dans la Base de Données
Exécuter cette commande pour voir les paiements créés:

```bash
npx prisma studio
```

Puis:
1. Ouvrir le modèle "Payment"
2. Vérifier que des enregistrements existent
3. Vérifier les champs:
   - `method`: WAVE, ORANGE_MONEY, VISA, etc.
   - `status`: PENDING
   - `amount`: montant de la course
   - `waveFee`, `orangeFee`, `stripeFee`: frais calculés
   - `greenTCommission`: commission Green T
   - `driverEarnings`: revenus du chauffeur
   - `externalReference`: référence externe générée

## Résultats Attendus

### Calcul des Frais (Exemple: Course de 5000 FCFA)
- **Wave**:
  - Frais Wave: 50 FCFA (1%)
  - Commission Green T: 600 FCFA (12%)
  - Revenus chauffeur: 4350 FCFA

- **Orange Money**:
  - Frais Orange: 75 FCFA (1.5%)
  - Commission Green T: 600 FCFA (12%)
  - Revenus chauffeur: 4325 FCFA

- **Visa/Mastercard**:
  - Frais Stripe: 145 FCFA (2.9%)
  - Commission Green T: 600 FCFA (12%)
  - Revenus chauffeur: 4255 FCFA

- **Cash**:
  - Frais: 0 FCFA
  - Commission Green T: 600 FCFA (12%)
  - Revenus chauffeur: 4400 FCFA

## Fonctionnalités Implémentées

✅ Affichage de tous les moyens de paiement
✅ Sélection interactive des moyens de paiement
✅ Création automatique d'enregistrements Payment
✅ Calcul automatique des frais selon le moyen
✅ Génération de références externes
✅ Génération d'URLs de paiement (simulation)
✅ Calcul des revenus du chauffeur
✅ Mise à jour du Ride avec l'ID du paiement

## Notes Importantes

1. **Les URLs de paiement sont des simulations** pour le développement:
   - Wave: `https://pay.wave.com/m/{paymentId}`
   - Orange Money: `https://orange.cm/m/{paymentId}`
   - Stripe: `https://stripe.com/p/{paymentId}`

2. **En production**, ces URLs devront être remplacées par les vraies URLs des APIs:
   - Wave API: https://api.wave.com
   - Orange Money API: https://api.orange.com
   - Stripe API: https://api.stripe.com

3. **Les webhooks** sont déjà configurés pour Wave dans:
   - `src/app/api/paymaster/webhooks/wave/route.ts`

## Prochaines Étapes (Production)

Pour rendre les paiements réellement fonctionnels en production:

1. **Configurer les clés API**:
   - Ajouter `WAVE_API_KEY` dans `.env`
   - Ajouter `ORANGE_MONEY_API_KEY` dans `.env`
   - Ajouter `STRIPE_SECRET_KEY` dans `.env`

2. **Implémenter les vraies intégrations**:
   - Remplacer les URLs simulées par de vrais appels API
   - Implémenter la logique de confirmation de paiement
   - Configurer les webhooks pour chaque provider

3. **Tester en environnement sandbox**:
   - Utiliser les environnements de test de chaque provider
   - Vérifier les webhooks
   - Tester les remboursements
