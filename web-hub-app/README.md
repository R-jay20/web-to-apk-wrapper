# Web Hub

Web Hub is a React Native (Expo) Android application that turns any website or web application into an app-like experience using a WebView. It acts as a local launcher and dashboard for multiple web apps — all configurations are stored on the device and work offline.

## Features

- **Dashboard** — Grid layout with search, category filters, favorites, and pull-to-refresh
- **WebView** — Full browser toolbar (back, forward, refresh, home), progress bar, downloads, external link handling
- **Local storage** — All apps persisted with AsyncStorage; icons stored on device
- **Export / Import** — JSON backup and restore (import replaces all apps)
- **Dark mode** — Material Design 3 light/dark themes
- **App lock** — Optional 4-digit PIN and biometric unlock

## Requirements

- Node.js 18+
- npm or yarn
- Android Studio (for emulator or local builds)
- Expo Go app (for quick development testing)

## Installation

```bash
cd web-hub-app
npm install
```

## Development

Start the Expo development server:

```bash
npm start
```

Run on Android emulator or device:

```bash
npm run android
```

Press `a` in the Expo CLI to open on a connected Android emulator.

## Project Structure

```
src/
├── assets/          # Static assets
├── components/      # Reusable UI components
├── context/         # Theme, Apps, Security providers
├── hooks/           # Custom hooks
├── navigation/      # React Navigation setup
├── screens/         # App screens
├── services/        # Storage, export, import, security
├── types/           # TypeScript types
└── utils/           # Validation, constants, sorting
```

## Android Production Build

### Option 1: EAS Build (Recommended)

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview    # APK for testing
eas build -p android --profile production # AAB for Play Store
```

### Option 2: Local Release Build

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
```

The release APK will be at `android/app/build/outputs/apk/release/app-release.apk`.

## Configuration Backup Format

Export produces a JSON file:

```json
{
  "version": 1,
  "exportedAt": "2026-05-30T12:00:00.000Z",
  "apps": [
    {
      "id": "uuid",
      "name": "Power Rates",
      "url": "https://example.com",
      "icon": "file:///path/to/icon.jpg",
      "category": "Finance",
      "favorite": true,
      "createdAt": "2026-05-30T12:00:00.000Z"
    }
  ]
}
```

Importing a backup **replaces all existing apps** after confirmation.

## Security

- PIN is hashed with SHA-256 and stored in Expo SecureStore
- Biometric unlock uses `expo-local-authentication`
- App locks when returning from background (if enabled)

## Tech Stack

- Expo SDK 56
- React Native Paper (Material Design 3)
- React Navigation 7
- react-native-webview
- AsyncStorage
- Expo FileSystem, SecureStore, ImagePicker, DocumentPicker, Sharing

## License

Private — Norsamelco
