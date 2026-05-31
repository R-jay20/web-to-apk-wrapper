import React, { useCallback, useRef, useState } from 'react';
import { Linking, Platform, StatusBar as RNStatusBar, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import { Snackbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView } from 'react-native-webview';
import * as FileSystem from 'expo-file-system/legacy';
import { FloatingIconButton } from '../components/bauhaus/FloatingIconButton';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'WebView'>;

function shouldOpenExternally(url: string): boolean {
  const lower = url.toLowerCase();
  return (
    lower.startsWith('tel:') ||
    lower.startsWith('mailto:') ||
    lower.startsWith('sms:') ||
    lower.startsWith('intent:') ||
    lower.startsWith('market:') ||
    lower.startsWith('geo:')
  );
}

export function WebViewScreen({ navigation, route }: Props) {
  const { app } = route.params;
  const insets = useSafeAreaInsets();
  const { colors } = useBauhausTheme();
  const webViewRef = useRef<WebView>(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      RNStatusBar.setHidden(true, 'fade');
      return () => RNStatusBar.setHidden(false, 'fade');
    }, []),
  );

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar hidden />
      <WebView
        ref={webViewRef}
        source={{ uri: app.url }}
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
        onLoadEnd={() => setLoading(false)}
        onShouldStartLoadWithRequest={handleShouldStartLoad}
        onFileDownload={Platform.OS === 'android' ? handleDownload : undefined}
        originWhitelist={['*']}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
      />

      {loading ? (
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.round(progress * 100)}%`, backgroundColor: BauhausColors.primary },
            ]}
          />
        </View>
      ) : null}

      <View style={[styles.floatingBack, { bottom: Math.max(insets.bottom, 16) + 8, right: 12 }]}>
        <FloatingIconButton
          icon="arrow-left"
          iconSize={24}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back to dashboard"
        />
      </View>

      <Snackbar
        visible={!!snackbar}
        onDismiss={() => setSnackbar(null)}
        duration={4000}
        style={{ backgroundColor: colors.foreground, borderRadius: BauhausRadius.md }}
      >
        {snackbar}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    backgroundColor: BauhausColors.muted,
    zIndex: 20,
  },
  progressFill: {
    height: 3,
  },
  floatingBack: {
    position: 'absolute',
    zIndex: 30,
  },
});
