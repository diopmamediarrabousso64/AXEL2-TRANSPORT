# AXEL Mobile Apps - GREEN T SARL

## 📁 Structure

```
mobile-apps/
└── axel-mobile/
    ├── android/          # Android native code (Kotlin/Java)
    ├── ios/              # iOS native code (Swift)
    ├── shared/           # Shared code (TypeScript/JavaScript)
    │   ├── services/     # API services, WebSocket, Location
    │   ├── state/        # State management (Zustand/Redux)
    │   ├── ui/           # Shared UI components
    │   └── tracking/     # GPS tracking logic
    └── tests/            # Test files
```

## 🚀 Technologies

- **Framework**: React Native (Expo for cross-platform)
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation
- **Maps**: React Native Maps
- **Location**: Expo Location
- **WebSocket**: Socket.io-client
- **HTTP**: Axios/Fetch

## 🔧 Setup Instructions

### Prerequisites

- Node.js 18+
- Watchman (for file watching)
- Android Studio (for Android)
- Xcode (for iOS, macOS only)

### Installation

```bash
cd mobile-apps/axel-mobile
npm install
# or
yarn install
# or
bun install
```

### Running on Android

```bash
npm run android
```

### Running on iOS

```bash
npm run ios
```

## 📍 Key Features

### Client App
- Book rides (VTC, Taxi, Intermodal)
- Real-time driver tracking
- Multiple payment methods (Wave, Orange Money, Stripe)
- Ride history and receipts
- Promotions and loyalty points

### Driver App
- Accept/reject ride requests
- Real-time location tracking (3-5s interval)
- Earnings dashboard
- Instant payout to Wave
- Demand heatmap display
- Intermodal instructions

### Shared Services

#### Tracking Service
```typescript
// shared/tracking/gps-tracker.ts
export class GPSTracker {
  async startTracking(driverId: string): Promise<void>
  async stopTracking(): Promise<void>
  async updateLocation(lat: number, lng: number): Promise<void>
}
```

#### API Services
```typescript
// shared/services/api-client.ts
export const apiClient = {
  rides: { create, get, update, cancel },
  drivers: { updateStatus, updateLocation },
  payments: { process },
}
```

## 🔐 Security

- All API requests use token-based authentication
- GPS data encrypted end-to-end
- Tokens per ride for location tracking
- SSL/TLS for all communications

## 🧪 Testing

```bash
npm test
```

## 📱 Build for Production

### Android
```bash
cd android
./gradlew assembleRelease
```

### iOS
```bash
cd ios
xcodebuild -workspace AXEL.xcworkspace -scheme AXEL archive
```

## 🚦 Deployment

### Android
- Upload APK to Google Play Console
- Follow Play Store review process

### iOS
- Archive and upload to App Store Connect
- Follow App Store review process

## 📊 Real-time Features

- WebSocket connection for live updates
- Push notifications for ride updates
- Background location tracking (with permission)
- Demand heatmap updates every 30s

## 🎨 UI/UX

- Consistent with web dashboard
- Responsive design for all screen sizes
- Dark mode support
- Offline mode for critical features

---

**Note**: This is the initial structure. Implementations to be completed by mobile development team.
