import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppsContext } from '../context/AppsContext';
import { useSettingsUpdater } from '../context/ThemeContext';
import { RootStackParamList } from './types';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { OnboardingLockScreen } from '../screens/OnboardingLockScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { AddAppScreen } from '../screens/AddAppScreen';
import { EditAppScreen } from '../screens/EditAppScreen';
import { WebViewScreen } from '../screens/WebViewScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SetupPinScreen } from '../screens/SetupPinScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { apps, loading: appsLoading } = useAppsContext();
  const { settings, settingsLoaded } = useSettingsUpdater();
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList | null>(null);

  useEffect(() => {
    if (appsLoading || !settingsLoaded) return;

    if (apps.length === 0 && !settings?.onboardingComplete) {
      setInitialRoute('Welcome');
      return;
    }

    if (apps.length > 0 && !settings?.onboardingComplete) {
      setInitialRoute('OnboardingLock');
      return;
    }

    setInitialRoute('Dashboard');
  }, [appsLoading, settingsLoaded, apps.length, settings?.onboardingComplete]);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={initialRoute}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="OnboardingLock" component={OnboardingLockScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="AddApp" component={AddAppScreen} />
      <Stack.Screen name="EditApp" component={EditAppScreen} />
      <Stack.Screen
        name="WebView"
        component={WebViewScreen}
        options={{ statusBarHidden: true, animation: 'slide_from_right' }}
      />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="SetupPin" component={SetupPinScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}
