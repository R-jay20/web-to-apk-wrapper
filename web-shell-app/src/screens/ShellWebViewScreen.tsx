import React, { useCallback, useRef, useState } from 'react';
import {
  Linking,
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system/legacy';
import * as SplashScreen from 'expo-splash-screen';
import { Colors, Radius } from '../theme/tokens';
import { shouldOpenExternally } from '../utils/urlHandling';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function getConfiguredUrl(): string | null {
  const url = Constants.expoConfig?.extra?.webUrl;
  return typeof url === 'string' && url.trim().length > 0 ? url.trim() : null;
}

function ConfigErrorScreen() {
  return (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Configuration missing</Text>
      <Text style={styles.errorMessage}>
        Set url in shell.config.json and rebuild the app.
      </Text>
      <Text style={styles.errorHint}>npm run configure -- --name "..." --url "..." --icon "..." --package "..."</Text>
    </View>
  );
}

export function ShellWebViewScreen() {
  const webUrl = getConfiguredUrl();
  const webViewRef = useRef<WebView>(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  const hideSplash = useCallback(async () => {
    try {
      await SplashScreen.hideAsync();
    } catch {
      // ignore
    }
  }, []);

  const handleShouldStartLoad = useCallback((request: { url: string }) => {
    if (shouldOpenExternally(request.url)) {
      Linking.openURL(request.url).catch(() => undefined);
      return false;
    }
    return true;
  }, []);

  const handleDownload = useCallback(async (event: { nativeEvent: { downloadUrl: string } }) => {
    try {
      const url = event.nativeEvent.downloadUrl;
      const filename = url.split('/').pop()?.split('?')[0] || `download-${Date.now()}`;
      const dir = `${FileSystem.cacheDirectory}downloads/`;
      const dirInfo = await FileSystem.getInfoAsync(dir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
      }
      const fileUri = `${dir}${filename}`;
      await FileSystem.downloadAsync(url, fileUri);
      setSnackbar(`Downloaded to ${fileUri}`);
    } catch {
      setSnackbar('Download failed.');
    }
  }, []);

  if (!webUrl) {
    return <ConfigErrorScreen />;
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <WebView
        ref={webViewRef}
        source={{ uri: webUrl }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        pullToRefreshEnabled
        allowsBackForwardNavigationGestures
        setSupportMultipleWindows={false}
        onLoadStart={() => {
          setLoading(true);
          setProgress(0);
        }}
        onLoadProgress={({ nativeEvent }) => setProgress(nativeEvent.progress)}
        onLoadEnd={() => {
          setLoading(false);
          hideSplash();
        }}
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        onFileDownload={Platform.OS === 'android' ? handleDownload : undefined}
        originWhitelist={['*']}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
      />

      {loading ? (
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      ) : null}

      {snackbar ? (
        <View style={styles.snackbar}>
          <Text style={styles.snackbarText}>{snackbar}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function ShellWebViewScreenWithStatusBar() {
  React.useEffect(() => {
    RNStatusBar.setHidden(true, 'fade');
    return () => RNStatusBar.setHidden(false, 'fade');
  }, []);

  return <ShellWebViewScreen />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  webview: {
    flex: 1,
  },
  progressTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.muted,
    zIndex: 20,
  },
  progressFill: {
    height: 3,
    backgroundColor: Colors.primary,
  },
  snackbar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    backgroundColor: Colors.foreground,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 30,
  },
  snackbarText: {
    color: Colors.white,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.foreground,
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 15,
    color: Colors.foreground,
    textAlign: 'center',
    opacity: 0.85,
    marginBottom: 16,
  },
  errorHint: {
    fontSize: 12,
    color: Colors.foreground,
    textAlign: 'center',
    opacity: 0.6,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
