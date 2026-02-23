# AXEL Mobile Apps - Installation and User Guide

## 📱 Overview

The AXEL mobile applications (Android & iOS) are fully developed with React Native and Expo. They allow customers and drivers to access the GREEN T SARL mobility platform from anywhere.

### Included Applications

1. **AXEL Client** - Passenger application
2. **AXEL Driver** - Driver application

---

## 🚀 Installation

### Prerequisites

- Node.js 18+ installed
- npm, yarn, or bun
- Expo CLI (`npm install -g expo-cli`)
- For Android: Android Studio with SDK
- For iOS: Xcode (macOS only)

### Installation Steps

```bash
# Navigate to mobile apps folder
cd mobile-apps/axel-mobile

# Install dependencies
bun install
# or
npm install
# or
yarn install
```

---

## 📱 Running the App

### On Android

```bash
bun run android
```

**Note:** Make sure you have:
- An Android device with USB debugging enabled
- OR an Android emulator configured
- Android Studio installed

### On iOS

```bash
bun run ios
```

**Note:** Available only on macOS with Xcode installed

### On Web (for testing)

```bash
bun run web
```

Then open http://localhost:19006 in your browser

---

## 🔧 Required Configuration

### Google Maps API Key

The app requires a Google Maps API key. Add it in `app.json`:

```json
{
  "ios": {
    "config": {
      "googleMapsApiKey": "YOUR_KEY_HERE"
    }
  },
  "android": {
    "config": {
      "googleMaps": {
        "apiKey": "YOUR_KEY_HERE"
      }
    }
  }
}
```

### Permissions

The app requests the following permissions:

**iOS:**
- Location When In Use
- Location Always (for drivers)
- Push Notifications

**Android:**
- `ACCESS_FINE_LOCATION`
- `ACCESS_COARSE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION` (drivers)
- `INTERNET`
- `VIBRATE`

---

## 👤 Test Accounts

### Client
- **Email:** `client.test@axel.sn`
- **Password:** `Client1234`

### Driver
- **Email:** `driver.test@axel.sn`
- **Password:** `Drive1234`

### Admin
- **Email:** `boss@greent.sn`
- **Password:** `GreenT_Axel_2026`

---

## 📋 Client Features

### Login Screen
- Email/password form
- Quick login with test accounts
- Auto-redirect to client home

### Home Screen
- **Real-time map** with nearby drivers
- **Traffic indicator** (FAIBLE/MOYEN/ÉLEVÉ/CRITIQUE)
- **Booking form:**
  - Pickup (current location or address)
  - Destination
  - Vehicle type (VTC, Taxi, Intermodal)
  - Payment method (Wave, Orange Money, Stripe)
- **Estimated price** shown before confirmation
- **Quick stats** (today's rides, status)
- **Bottom navigation** to access other sections

### Active Ride
- **Real-time driver tracking**
- **Driver info** (name, rating, vehicle)
- **Live ride timer**
- **Route visualization** on map
- **Available actions:**
  - Call driver
  - Share trip
  - Cancel ride (before acceptance)
  - View summary after completion

### Ride History
- **Complete list** of all rides
- **Statistics** (total rides, total spent)
- **Details for each ride:**
  - Status (Completed, Cancelled, In Progress)
  - Route (pickup → destination)
  - Price paid
  - Vehicle type
  - Date and time
  - Distance

### Payment Methods
- **AXEL balance** displayed
- **Saved methods:**
  - Wave
  - Orange Money
  - Cards (Stripe)
- **Add new card**
- **Remove method**
- **Transaction history**
- **Top up balance**

### Notifications
- **Filters** (all / unread)
- **Notification types:**
  - Ride requests
  - Ride updates
  - Payments
  - Alerts and promotions
- **Mark as read**
- **Clear all**

---

## 🚗 Driver Features

### Login Screen
- Email/password form
- Quick login with test accounts
- Auto-redirect to driver home

### Home Screen
- **Online/Offline toggle**
  - Enables/disables GPS tracking
  - Updates server status
- **Boost Mode**
  - +20% on priority rides
- **Live statistics:**
  - Today's earnings
  - Today's rides
  - Pending requests
- **Real-time map** with position and other drivers
- **Vehicle info:**
  - License plate
  - Model
  - Average rating
  - Total rides
  - Total earnings
- **Pending rides alert** if rides are waiting

### Ride Requests
- **List of pending requests**
- **Request details:**
  - Pickup address
  - Destination
  - Price
  - Distance
  - Estimated duration
  - Required vehicle type
- **Actions:**
  - Accept ride
  - Reject ride

### Active Ride
- **Ride steps:**
  1. "I've arrived" (at pickup)
  2. "Start ride"
  3. "Complete ride"
- **Live timer**
- **Client info:**
  - Name
  - Phone number
- **Map with route**
- **Call client**

### Earnings
- **Today's earnings** (amount and ride count)
- **Weekly** and **monthly statistics**
- **Quick withdrawal to Wave**
- **Earnings history** with:
  - Date
  - Ride count
  - Total amount

### Settings
- **Driver profile** with photo
- **Vehicle info**
- **Withdrawal methods**
- **Notification preferences**
- **Security** (password, 2FA)
- **Help and FAQ**
- **Terms and privacy policy**

---

## 🗺️ Map and GPS Tracking

### Map Features
- **Driver markers** with:
  - Name
  - Rating
  - Vehicle type (VTC/Taxi)
  - Different color by type
- **Current location** of client
- **Destination** if ride is planned
- **Route** between pickup and destination
- **Traffic indicator**
- **Zone labels** (Dakar Plateau, Sacré-Cœur, Mermoz, etc.)

### Real-time GPS Tracking
- **Update interval:** 3 seconds
- **Background tracking** for drivers
- **Accuracy:** BestForNavigation
- **Distance update:** 10 meters
- **Auto-send** to server

---

## 🔐 Security

### Authentication
- JWT token stored in AsyncStorage
- Token sent with every API request
- Auto-logout if token invalid

### Data
- All communications over HTTPS
- Encrypted GPS data
- Secure payment data

---

## 📦 Project Structure

```
mobile-apps/axel-mobile/
├── App.tsx                          # Main entry point
├── app.json                         # Expo configuration
├── tsconfig.json                    # TypeScript config
├── babel.config.js                  # Babel config
├── metro.config.js                  # Metro config
├── package.json                     # Dependencies
├── app/
│   ├── client/                      # Client App
│   │   └── screens/
│   │       ├── LoginScreen.tsx
│   │       ├── HomeScreen.tsx
│   │       ├── ActiveRideScreen.tsx
│   │       ├── HistoryScreen.tsx
│   │       ├── PaymentScreen.tsx
│   │       └── NotificationsScreen.tsx
│   ├── driver/                      # Driver App
│   │   └── screens/
│   │       ├── LoginScreen.tsx
│   │       ├── HomeScreen.tsx
│   │       ├── ActiveRideScreen.tsx
│   │       ├── RequestsScreen.tsx
│   │       ├── EarningsScreen.tsx
│   │       └── SettingsScreen.tsx
│   └── shared/                      # Shared code
│       ├── services/
│       │   ├── apiClient.ts         # API client
│       │   ├── gpsTracker.ts        # GPS tracking
│       │   ├── socketService.ts     # WebSocket
│       │   └── storageService.ts    # Local storage
│       ├── state/
│       │   ├── authStore.ts         # Authentication
│       │   ├── rideStore.ts         # Ride management
│       │   └── driverStore.ts       # Driver state
│       └── ui/
│           ├── Button.tsx
│           ├── Card.tsx
│           ├── MapView.tsx
│           ├── Modal.tsx
│           ├── Input.tsx
│           └── Selector.tsx
```

---

## 🚢 Deployment

### Android

```bash
# Generate development APK
cd android
./gradlew assembleDebug

# Generate production APK
./gradlew assembleRelease
```

APK is located in `android/app/build/outputs/apk/`

### iOS

```bash
# Open in Xcode
open ios/axelmobile.xcworkspace

# In Xcode: Product > Archive
# Then follow steps for App Store Connect
```

---

## 🐛 Debugging

### Available Tools

1. **Expo DevTools** - Open http://localhost:19002
2. **React Native Debugger** - For Redux/State inspection
3. **Flipper** - For network, layout inspection, etc.

### Logs

```bash
# View Metro logs
bun start

# View Android logs
adb logcat

# View iOS logs
xcrun simctl spawn booted log stream --predicate 'process == "AXEL"'
```

---

## 📞 Support

For any questions or issues:

1. Check documentation in `mobile-apps/axel-mobile/README.md`
2. Check Expo DevTools logs
3. Contact GREEN T SARL technical team

---

**© 2026 GREEN T SARL - AXEL Mobility Platform**
