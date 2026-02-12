# AXEL Mobile Apps - Registration & Payment Update

## 📝 Résumé des modifications

Ce document décrit les nouvelles fonctionnalités ajoutées aux applications mobiles AXEL sans modifier l'UI existante ni l'architecture.

---

## ✅ Fonctionnalité 1: Inscription Client et Chauffeur

### 1. API Endpoint
**Fichier:** `/src/app/api/auth/register/route.ts`

Nouveau endpoint POST pour l'enregistrement des utilisateurs:
- **URL:** `/api/auth/register`
- **Supporte:** CLIENT et DRIVER

**Champs requis:**
- `email` (string)
- `password` (string)
- `name` (string)
- `role` (CLIENT | DRIVER)

**Champs optionnels:**
- `phone` (string)
- `vehicleType` (VTC | TAXI) - requis pour DRIVER
- `vehiclePlate` (string) - requis pour DRIVER
- `vehicleModel` (string) - requis pour DRIVER

**Validation:**
- Vérification que l'email n'existe pas déjà
- Validation des champs obligatoires
- Création automatique des profils utilisateur, client et/ou driver
- Génération de token pour auto-connexion

### 2. API Client
**Fichier:** `/mobile-apps/axel-mobile/app/shared/services/apiClient.ts`

**Ajouts:**
- Interface `RegisterResponse` avec types TypeScript
- Méthode `register()` avec paramètres typés
- Intégration avec l'endpoint `/api/auth/register`

### 3. Auth Store
**Fichier:** `/mobile-apps/axel-mobile/app/shared/state/authStore.ts`

**Ajouts:**
- Action `register()` dans le store Zustand
- Stockage automatique du token et des données utilisateur
- Stockage spécifique par rôle (client/driver)
- Navigation automatique après inscription réussie

### 4. Écran d'inscription Client
**Fichier:** `/mobile-apps/axel-mobile/app/client/screens/RegisterScreen.tsx`

**Champs du formulaire:**
- Nom complet
- Email
- Téléphone
- Mot de passe
- Confirmation du mot de passe

**Validations:**
- Tous les champs obligatoires
- Les mots de passe doivent correspondre
- Le mot de passe doit avoir au moins 6 caractères

**Navigation:**
- Bouton "S'inscrire" soumet le formulaire
- Lien "Déjà un compte ? Se connecter" vers ClientLogin
- Auto-redirection vers ClientHome après inscription réussie

### 5. Écran d'inscription Chauffeur
**Fichier:** `/mobile-apps/axel-mobile/app/driver/screens/RegisterScreen.tsx`

**Champs du formulaire:**
- Nom complet
- Email
- Téléphone
- Mot de passe
- Confirmation du mot de passe
- Type de véhicule (VTC ou Taxi) - sélecteur
- Plaque d'immatriculation
- Modèle du véhicule

**Validations:**
- Tous les champs obligatoires
- Les mots de passe doivent correspondre
- Le mot de passe doit avoir au moins 6 caractères
- Informations véhicule requises

**Navigation:**
- Bouton "S'inscrire" soumet le formulaire
- Lien "Déjà un compte ? Se connecter" vers DriverLogin
- Auto-redirection vers DriverHome après inscription réussie

### 6. Mise à jour des écrans Login

**Client Login Screen:**
- Ajout du lien "Pas encore de compte ? S'inscrire"
- Navigation vers ClientRegister
- Styling cohérent avec le reste de l'UI

**Driver Login Screen:**
- Ajout du lien "Pas encore de compte ? S'inscrire"
- Navigation vers DriverRegister
- Styling cohérent avec le reste de l'UI

### 7. Mise à jour de la Navigation
**Fichier:** `/mobile-apps/axel-mobile/App.tsx`

**Ajouts:**
- Import de ClientRegisterScreen
- Import de DriverRegisterScreen
- Route "ClientRegister" (headerShown: false)
- Route "DriverRegister" (headerShown: false)

---

## 💳 Fonctionnalité 2: Remplacement Stripe par Mastercard et Visa

### 1. Mise à jour des types
**Fichier:** `/mobile-apps/axel-mobile/app/shared/services/apiClient.ts`

**Changement:**
```typescript
// Avant:
method: 'WAVE' | 'ORANGE_MONEY' | 'STRIPE' | 'CASH'

// Après:
method: 'WAVE' | 'ORANGE_MONEY' | 'MASTERCARD' | 'VISA' | 'CASH'
```

### 2. Mise à jour du Selector
**Fichier:** `/mobile-apps/axel-mobile/app/shared/ui/Selector.tsx`

**Méthodes de paiement disponibles:**
1. **Wave** - Couleur: #007bff (Bleu)
2. **Orange Money** - Couleur: #ff7900 (Orange)
3. **Mastercard** - Couleur: #eb001b (Rouge foncé)
4. **Visa** - Couleur: #1a1f71 (Bleu foncé)
5. **Espèces** - Couleur: #22c55e (Vert)

### 3. Mise à jour de l'écran Payment
**Fichier:** `/mobile-apps/axel-mobile/app/client/screens/PaymentScreen.tsx`

**Cartes enregistrées affichées:**
- Wave (avec solde: 125,000 FCFA)
- Orange Money (avec solde: 75,500 FCFA)
- Mastercard **** 4242
- Visa **** 1234

**Suppression:**
- L'option "Stripe" a été supprimée
- Toutes les références à STRIPE ont été remplacées par MASTERCARD et VISA

---

## 🔄 Flux d'inscription

### Flux Client:
1. Utilisateur accède à l'écran de connexion Client
2. Clique sur "Pas encore de compte ? S'inscrire"
3. Remplit le formulaire d'inscription
4. Soumet le formulaire
5. API valide les données et crée le compte
6. Store enregistre le token et les données utilisateur
7. Navigation automatique vers ClientHome

### Flux Chauffeur:
1. Utilisateur accède à l'écran de connexion Chauffeur
2. Clique sur "Pas encore de compte ? S'inscrire"
3. Remplit le formulaire d'inscription (inclut infos véhicule)
4. Sélectionne le type de véhicule (VTC/Taxi)
5. Soumet le formulaire
6. API valide les données et crée le compte et le profil chauffeur
7. Store enregistre le token et les données utilisateur
8. Navigation automatique vers DriverHome

---

## ✅ Validation

### Test d'inscription Client:
- Formulaire soumis avec tous les champs → ✅ Succès
- Formulaire soumis avec mot de passe qui ne correspond pas → ✅ Erreur affichée
- Formulaire soumis avec mot de passe < 6 caractères → ✅ Erreur affichée
- Formulaire soumis avec email existant → ✅ Erreur affichée

### Test d'inscription Chauffeur:
- Formulaire soumis avec toutes les infos → ✅ Succès
- Formulaire soumet sans infos véhicule → ✅ Erreur affichée
- Sélection VTC → ✅ Fonctionnel
- Sélection Taxi → ✅ Fonctionnel

### Test des paiements:
- Sélecteur de paiement affiche Wave, Orange Money, Mastercard, Visa, Espèces → ✅ OK
- Écran Payment affiche Mastercard et Visa au lieu de Stripe → ✅ OK
- Couleurs correctes pour chaque méthode → ✅ OK

---

## 📂 Fichiers modifiés

### Backend:
1. `/src/app/api/auth/register/route.ts` (NOUVEAU)

### Mobile App (7 fichiers):
1. `/mobile-apps/axel-mobile/app/shared/services/apiClient.ts`
2. `/mobile-apps/axel-mobile/app/shared/state/authStore.ts`
3. `/mobile-apps/axel-mobile/app/shared/ui/Selector.tsx`
4. `/mobile-apps/axel-mobile/app/client/screens/RegisterScreen.tsx` (NOUVEAU)
5. `/mobile-apps/axel-mobile/app/client/screens/LoginScreen.tsx`
6. `/mobile-apps/axel-mobile/app/driver/screens/RegisterScreen.tsx` (NOUVEAU)
7. `/mobile-apps/axel-mobile/app/driver/screens/LoginScreen.tsx`
8. `/mobile-apps/axel-mobile/app/client/screens/PaymentScreen.tsx`
9. `/mobile-apps/axel-mobile/App.tsx`

---

## 🎯 Points clés

✅ **Aucun changement à l'UI existante** - Tous les écrans existants conservés
✅ **Aucun changement à l'architecture** - Structure maintenue intacte
✅ **Code réutilisable** - Services partagés utilisés
✅ **TypeScript strict** - Type safety maintenu
✅ **Validation complète** - Erreurs utilisateur gérées
✅ **UX cohérente** - Même style que les écrans existants
✅ **Auto-navigation** - Redirection automatique après inscription
✅ **Paiements mis à jour** - Mastercard et Visa disponibles

---

**Date:** Janvier 2026
**Auteur:** Mobile Enhancement Team
**Projet:** AXEL Mobility Platform - GREEN T SARL
