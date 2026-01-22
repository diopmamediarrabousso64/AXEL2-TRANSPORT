# AXEL Mobile Apps - Guide d'Installation et d'Utilisation

## 📱 Vue d'ensemble

Les applications mobiles AXEL (Android & iOS) sont complètement développées avec React Native et Expo. Elles permettent aux clients et chauffeurs d'accéder à la plateforme de mobilité GREEN T SARL de n'importe où.

### Applications incluses

1. **AXEL Client** - Application pour les passagers
2. **AXEL Driver** - Application pour les chauffeurs

---

## 🚀 Installation

### Prérequis

- Node.js 18+ installé
- npm, yarn, ou bun
- Expo CLI (`npm install -g expo-cli`)
- Pour Android: Android Studio avec SDK
- Pour iOS: Xcode (macOS uniquement)

### Étapes d'installation

```bash
# Naviguer vers le dossier des applications mobiles
cd mobile-apps/axel-mobile

# Installer les dépendances
bun install
# ou
npm install
# ou
yarn install
```

---

## 📱 Lancement de l'application

### Sur Android

```bash
bun run android
```

**Note:** Assurez-vous d'avoir:
- Un appareil Android avec USB debugging activé
- OU un émulateur Android configuré
- Android Studio installé

### Sur iOS

```bash
bun run ios
```

**Note:** Disponible uniquement sur macOS avec Xcode installé

### Sur Web (pour test)

```bash
bun run web
```

Puis ouvrez http://localhost:19006 dans votre navigateur

---

## 🔧 Configuration requise

### Google Maps API Key

L'application nécessite une clé Google Maps API. Ajoutez-la dans `app.json`:

```json
{
  "ios": {
    "config": {
      "googleMapsApiKey": "VOTRE_CLE_ICI"
    }
  },
  "android": {
    "config": {
      "googleMaps": {
        "apiKey": "VOTRE_CLE_ICI"
      }
    }
  }
}
```

### Permissions

L'application demande les permissions suivantes:

**iOS:**
- Localisation en cours d'utilisation
- Localisation en arrière-plan (pour chauffeurs)
- Notifications push

**Android:**
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION` (chauffeurs)
- `INTERNET`
- `VIBRATE`

---

## 👤 Comptes de test

### Client
- **Email:** `client.test@axel.sn`
- **Mot de passe:** `Client1234`

### Chauffeur
- **Email:** `driver.test@axel.sn`
- **Mot de passe:** `Drive1234`

### Admin
- **Email:** `boss@greent.sn`
- **Mot de passe:** `GreenT_Axel_2026`

---

## 📋 Fonctionnalités Client

### Écran de connexion
- Formulaire email/mot de passe
- Connexion rapide avec comptes de test
- Redirection automatique vers l'accueil client

### Écran d'accueil
- **Carte en temps réel** avec les chauffeurs proches
- **Indicateur de trafic** (FAIBLE/MOYEN/ÉLEVÉ/CRITIQUE)
- **Formulaire de réservation:**
  - Point de départ (position actuelle ou adresse)
  - Destination
  - Type de véhicule (VTC, Taxi, Intermodal)
  - Méthode de paiement (Wave, Orange Money, Stripe)
- **Prix estimé** affiché avant confirmation
- **Statistiques rapides** (courses du jour, statut)
- **Navigation inférieure** pour accéder aux autres sections

### Course en cours
- **Suivi en temps réel** du chauffeur
- **Informations chauffeur** (nom, note, véhicule)
- **Timer de course** en direct
- **Itinéraire visuel** sur la carte
- **Actions disponibles:**
  - Appeler le chauffeur
  - Partager le trajet
  - Annuler la course (avant acceptation)
  - Voir le récapitulatif après fin

### Historique des courses
- **Liste complète** de toutes les courses
- **Statistiques** (total courses, total dépensé)
- **Détails de chaque course:**
  - Statut (Terminée, Annulée, En cours)
  - Trajet (départ → arrivée)
  - Prix payé
  - Type de véhicule
  - Date et heure
  - Distance

### Moyens de paiement
- **Solde AXEL** affiché
- **Méthodes enregistrées:**
  - Wave
  - Orange Money
  - Cartes (Stripe)
- **Ajouter une nouvelle carte**
- **Supprimer une méthode**
- **Historique des transactions**
- **Recharger le solde**

### Notifications
- **Filtres** (toutes / non lues)
- **Types de notifications:**
  - Demandes de course
  - Mises à jour de course
  - Paiements
  - Alertes et promotions
- **Marquer comme lu**
- **Tout effacer**

---

## 🚗 Fonctionnalités Chauffeur

### Écran de connexion
- Formulaire email/mot de passe
- Connexion rapide avec comptes de test
- Redirection automatique vers l'accueil chauffeur

### Écran d'accueil
- **Toggle En ligne/Hors ligne**
  - Active/désactive le suivi GPS
  - Met à jour le statut sur le serveur
- **Mode Boost**
  - +20% sur les courses prioritaires
- **Statistiques en direct:**
  - Gains du jour
  - Courses du jour
  - Demandes en attente
- **Carte en temps réel** avec position et autres chauffeurs
- **Informations véhicule:**
  - Plaque d'immatriculation
  - Modèle
  - Note moyenne
  - Total courses
  - Gains totaux
- **Alerte demandes** si des courses sont en attente

### Demandes de course
- **Liste des demandes** en attente
- **Détails de chaque demande:**
  - Adresse de départ
  - Destination
  - Prix
  - Distance
  - Durée estimée
  - Type de véhicule requis
- **Actions:**
  - Accepter la course
  - Refuser la course

### Course active
- **Étapes de la course:**
  1. "Je suis arrivé" (au point de départ)
  2. "Démarrer la course"
  3. "Terminer la course"
- **Timer en temps réel**
- **Informations client:**
  - Nom
  - Numéro de téléphone
- **Carte avec itinéraire**
- **Appeler le client**

### Mes gains
- **Gains du jour** (montant et nombre de courses)
- **Statistiques hebdomadaires** et mensuelles
- **Retrait rapide vers Wave**
- **Historique des gains** avec:
  - Date
  - Nombre de courses
  - Montant total

### Paramètres
- **Profil chauffeur** avec photo
- **Informations véhicule**
- **Méthodes de retrait**
- **Préférences de notification**
- **Sécurité** (mot de passe, 2FA)
- **Aide et FAQ**
- **CGU et politique de confidentialité**

---

## 🗺️ Carte et Suivi GPS

### Fonctionnalités de la carte
- **Marqueurs chauffeurs** avec:
  - Nom
  - Note
  - Type de véhicule (VTC/Taxi)
  - Couleur différente par type
- **Position actuelle** du client
- **Destination** si une course est planifiée
- **Itinéraire** entre départ et arrivée
- **Indicateur de trafic**
- **Labels de zones** (Dakar Plateau, Sacré-Cœur, Mermoz, etc.)

### Suivi GPS en temps réel
- **Intervalle de mise à jour:** 3 secondes
- **Background tracking** pour chauffeurs
- **Précision:** BestForNavigation
- **Mise à jour de distance:** 10 mètres
- **Envoi automatique** au serveur

---

## 🔐 Sécurité

### Authentification
- Token JWT stocké dans AsyncStorage
- Token envoyé avec chaque requête API
- Déconnexion automatique si token invalide

### Données
- Toutes les communications HTTPS
- GPS chiffré
- Données de paiement sécurisées

---

## 📦 Structure du projet

```
mobile-apps/axel-mobile/
├── App.tsx                          # Point d'entrée principal
├── app.json                         # Configuration Expo
├── tsconfig.json                    # Configuration TypeScript
├── babel.config.js                  # Configuration Babel
├── metro.config.js                  # Configuration Metro
├── package.json                     # Dépendances
├── app/
│   ├── client/                      # Application Client
│   │   └── screens/
│   │       ├── LoginScreen.tsx
│   │       ├── HomeScreen.tsx
│   │       ├── ActiveRideScreen.tsx
│   │       ├── HistoryScreen.tsx
│   │       ├── PaymentScreen.tsx
│   │       └── NotificationsScreen.tsx
│   ├── driver/                      # Application Chauffeur
│   │   └── screens/
│   │       ├── LoginScreen.tsx
│   │       ├── HomeScreen.tsx
│   │       ├── ActiveRideScreen.tsx
│   │       ├── RequestsScreen.tsx
│   │       ├── EarningsScreen.tsx
│   │       └── SettingsScreen.tsx
│   └── shared/                      # Code partagé
│       ├── services/
│       │   ├── apiClient.ts         # Client API
│       │   ├── gpsTracker.ts        # Suivi GPS
│       │   ├── socketService.ts     # WebSocket
│       │   └── storageService.ts    # Stockage local
│       ├── state/
│       │   ├── authStore.ts         # Authentification
│       │   ├── rideStore.ts         # Gestion des courses
│       │   └── driverStore.ts       # État chauffeur
│       └── ui/
│           ├── Button.tsx
│           ├── Card.tsx
│           ├── MapView.tsx
│           ├── Modal.tsx
│           ├── Input.tsx
│           └── Selector.tsx
```

---

## 🚢 Déployment

### Android

```bash
# Générer l'APK de développement
cd android
./gradlew assembleDebug

# Générer l'APK de production
./gradlew assembleRelease
```

L'APK se trouve dans `android/app/build/outputs/apk/`

### iOS

```bash
# Ouvrir dans Xcode
open ios/axelmobile.xcworkspace

# Dans Xcode: Product > Archive
# Puis suivre les étapes pour App Store Connect
```

---

## 🐛 Débogage

### Outils disponibles

1. **Expo DevTools** - Ouvrez http://localhost:19002
2. **React Native Debugger** - Pour inspection Redux/State
3. **Flipper** - Pour inspection réseau, layout, etc.

### Logs

```bash
# Voir les logs Metro
bun start

# Voir les logs Android
adb logcat

# Voir les logs iOS
xcrun simctl spawn booted log stream --predicate 'process == "AXEL"'
```

---

## 📞 Support

Pour toute question ou problème:

1. Consultez la documentation dans `mobile-apps/axel-mobile/README.md`
2. Vérifiez les logs Expo DevTools
3. Contactez l'équipe technique GREEN T SARL

---

**© 2026 GREEN T SARL - AXEL Mobility Platform**
