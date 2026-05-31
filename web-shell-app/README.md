# Web Shell App — User Guide

Turn any website into a **branded Android app** with its own name, icon, and launcher entry. Each build wraps **one URL** in a full-screen WebView.

> **Web Hub vs Web Shell**
> - **Web Hub** (`../web-hub-app`) — multi-app launcher; add many sites, search, categories, PIN lock.
> - **Web Shell** (this project) — one site per APK; configure at build time, ship to users.

---

## What you need

- **Node.js** 18+ and npm
- **Android Studio** (for device builds) or a connected phone with USB debugging
- **JDK 17** (required by Expo SDK 56 / Gradle)
- A **PNG icon** (square, 512×512 or larger recommended)
- The **website URL** you want to wrap

---

## Quick start (first branded app)

Open a terminal in this folder:

```bash
cd e:\Desktop\Norsamelco\REACT\web-shell-app
npm install
```

Configure your app (name, URL, icon, Android package id):

```bash
npm run configure -- --name "Acme Portal" --url "https://acme.com" --icon "./brand/acme.png" --package "com.norsamelco.acme"
```

Generate the native Android project (first time only, or after changing package/icon):

```bash
npx expo prebuild --platform android
```

Build a release APK for real phones (ARM):

```bash
npm run build:apk
```

Install the APK from:

```
android/app/build/outputs/apk/release/app-release.apk
```

Copy it to your phone and open it to install.

---

## Step-by-step workflow

### 1. Prepare your icon

1. Create a square PNG (transparent or solid background).
2. Save it anywhere, e.g. `brand/acme.png`.
3. The configure script copies it to `brand/icon.png` and generates all launcher/splash sizes.

### 2. Run `configure`

```bash
npm run configure -- --name "App Name" --url "https://yoursite.com" --icon "./brand/your-icon.png" --package "com.yourcompany.appname"
```

| Option | Required | Description |
|--------|----------|-------------|
| `--name` | Yes | Name shown under the icon on the home screen |
| `--url` | Yes | Website loaded when the app opens (`https://` added if omitted) |
| `--icon` | Yes | Path to your source PNG |
| `--package` | Yes | Unique Android id, e.g. `com.norsamelco.shop` (reverse-domain style) |
| `--slug` | No | Internal Expo slug (auto-derived from name if omitted) |
| `--splash-bg` | No | Hex background for splash/adaptive icon, default `#FFFFFF` |

Help:

```bash
npm run configure -- --help
```

This updates `shell.config.json` and regenerates everything in `assets/`.

### 3. Preview during development

With an emulator or phone connected:

```bash
npm start
# then press `a` for Android, or:
npm run android
```

The app opens directly to your configured URL — there is no settings screen.

### 4. Build for production

After `configure`, run prebuild if the `android/` folder is missing or you changed package/icon:

```bash
npx expo prebuild --platform android
npm run build:apk
```

---

## Configuration file

After running `configure`, settings live in [`shell.config.json`](./shell.config.json):

```json
{
  "appName": "Acme Portal",
  "slug": "acme-portal",
  "url": "https://acme.com",
  "androidPackage": "com.norsamelco.acme",
  "iconSource": "./brand/icon.png",
  "splashBackgroundColor": "#FFFFFF"
}
```

You can edit this file manually, then regenerate assets:

```bash
npm run generate:assets
```

**Important:** Changing name, URL, package, or icon requires a **rebuild** (`prebuild` + `build:apk`) for the APK to reflect those changes.

---

## Creating another branded app

Each client/site needs its own configuration. Two approaches:

### Option A — Reconfigure the same project

1. Run `configure` with new name, URL, icon, and **package id**.
2. Run `npx expo prebuild --platform android --clean` (package change needs a clean prebuild).
3. Run `npm run build:apk`.

### Option B — Copy the whole folder

1. Copy `web-shell-app` to a new folder (e.g. `acme-portal-app`).
2. Run `npm install` in the copy.
3. Run `configure` and build.

Option B keeps separate projects if you maintain multiple apps long-term.

---

## What the app does at runtime

- Opens **full-screen** to your configured URL
- **Pull to refresh** the page
- **Progress bar** while loading
- Opens `tel:`, `mailto:`, `sms:`, and similar links in system apps
- **Downloads** on Android are saved to the app cache folder
- Shows an error screen if the build was misconfigured (missing URL)

There is **no** in-app settings, dashboard, or way to change the URL after install — everything is set at build time.

---

## Troubleshooting

### APK won't install on my phone

The debug build may target emulators only. Use the **release** APK from:

`android/app/build/outputs/apk/release/app-release.apk`

Built via `npm run build:apk` (includes ARM architectures for real devices).

### App shows "Configuration missing"

`shell.config.json` has no valid URL, or the app was not rebuilt after configuring. Run `configure` again, then `prebuild` and `build:apk`.

### Icon or name didn't change on the phone

Launcher icon and display name are baked in at build time. After `configure`:

```bash
npx expo prebuild --platform android --clean
npm run build:apk
```

Uninstall the old app first if the package id is the same.

### Package id already in use

Each app on a device needs a **unique** `--package` value. Use something like `com.norsamelco.clientname`.

### `gradlew.bat` not found

Run prebuild first:

```bash
npx expo prebuild --platform android
```

### Website doesn't load / blank screen

- Confirm the URL works in Chrome on the same device.
- Use `https://` (required for many sites).
- Some sites block embedded WebViews; test with your target URL before shipping.

---

## Project layout

```
web-shell-app/
  shell.config.json       ← your app settings (generated by configure)
  app.config.ts           ← Expo config (reads shell.config.json)
  brand/icon.png            ← source icon (copied by configure)
  assets/                   ← generated icons & splash (do not edit by hand)
  scripts/
    configure.mjs           ← CLI to set name, url, icon, package
    generate-assets.mjs     ← builds icon.png, adaptive icons, splash
  src/screens/
    ShellWebViewScreen.tsx  ← full-screen WebView
```

---

## Command reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run configure -- ...` | Set name, URL, icon, package; regenerate assets |
| `npm run generate:assets` | Regenerate icons from `brand/icon.png` |
| `npm start` | Start Expo dev server |
| `npm run android` | Run on Android emulator/device |
| `npx expo prebuild --platform android` | Create/update `android/` native project |
| `npm run build:apk` | Build release APK for phones |

---

## Example: shop app

```bash
npm install

npm run configure -- \
  --name "My Shop" \
  --url "https://shop.example.com" \
  --icon "./brand/shop-logo.png" \
  --package "com.norsamelco.myshop" \
  --splash-bg "#F3F4F6"

npx expo prebuild --platform android
npm run build:apk
```

Share `android/app/build/outputs/apk/release/app-release.apk` with users. They install it like any other Android app and tap the icon to open your shop in a native shell.
