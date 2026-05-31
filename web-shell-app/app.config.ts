import { ExpoConfig, ConfigContext } from 'expo/config';
import shellConfig from './shell.config.json';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: shellConfig.appName,
  slug: shellConfig.slug,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  extra: {
    webUrl: shellConfig.url,
    appName: shellConfig.appName,
  },
  android: {
    package: shellConfig.androidPackage,
    adaptiveIcon: {
      backgroundColor: shellConfig.splashBackgroundColor,
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    permissions: ['INTERNET', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE'],
    predictiveBackGestureEnabled: false,
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    [
      'expo-build-properties',
      {
        android: {
          minSdkVersion: 24,
          buildArchs: ['armeabi-v7a', 'arm64-v8a', 'x86', 'x86_64'],
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: shellConfig.splashBackgroundColor,
        image: './assets/splash-icon.png',
        imageWidth: 120,
        dark: {
          backgroundColor: '#121212',
          image: './assets/splash-icon.png',
        },
      },
    ],
    'expo-font',
  ],
});
