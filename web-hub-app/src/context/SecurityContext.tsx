import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useSettingsUpdater } from './ThemeContext';
import {
  authenticateWithBiometrics,
  canUseBiometrics,
  clearPin,
  savePinHash,
  verifyPin as verifyPinHash,
} from '../services/securityService';

interface SecurityContextValue {
  isLocked: boolean;
  appLockEnabled: boolean;
  biometricsEnabled: boolean;
  biometricsAvailable: boolean;
  unlock: () => void;
  lock: () => void;
  setupPin: (pin: string) => Promise<void>;
  verifyAndUnlock: (pin: string) => Promise<boolean>;
  verifyPin: (pin: string) => Promise<boolean>;
  unlockWithBiometrics: () => Promise<boolean>;
  enableAppLock: (pin: string) => Promise<void>;
  disableAppLock: () => Promise<void>;
  setBiometricsEnabled: (enabled: boolean) => Promise<void>;
  changePin: (currentPin: string, newPin: string) => Promise<boolean>;
  skipOnboardingLock: () => Promise<void>;
  completeOnboardingLock: (pin: string, useBiometrics: boolean) => Promise<void>;
}

const SecurityContext = createContext<SecurityContextValue | null>(null);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
  const { settings, updateSettings, settingsLoaded } = useSettingsUpdater();
  const [isLocked, setIsLocked] = useState(true);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    canUseBiometrics().then(setBiometricsAvailable);
  }, []);

  useEffect(() => {
    if (!settingsLoaded || !settings) return;
    setIsLocked(settings.appLockEnabled);
  }, [settingsLoaded, settings?.appLockEnabled]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (
        settings?.appLockEnabled &&
        appState.current.match(/active/) &&
        nextState.match(/inactive|background/)
      ) {
        setIsLocked(true);
      }
      appState.current = nextState;
    });
    return () => subscription.remove();
  }, [settings?.appLockEnabled]);

  const unlock = useCallback(() => setIsLocked(false), []);
  const lock = useCallback(() => {
    if (settings?.appLockEnabled) setIsLocked(true);
  }, [settings?.appLockEnabled]);

  const setupPin = useCallback(async (pin: string) => {
    await savePinHash(pin);
  }, []);

  const verifyAndUnlock = useCallback(async (pin: string) => {
    const valid = await verifyPinHash(pin);
    if (valid) setIsLocked(false);
    return valid;
  }, []);

  const verifyPin = useCallback(async (pin: string) => verifyPinHash(pin), []);

  const unlockWithBiometrics = useCallback(async () => {
    if (!settings?.biometricsEnabled) return false;
    const success = await authenticateWithBiometrics();
    if (success) setIsLocked(false);
    return success;
  }, [settings?.biometricsEnabled]);

  const enableAppLock = useCallback(async (pin: string) => {
    await savePinHash(pin);
    await updateSettings({ appLockEnabled: true });
    setIsLocked(false);
  }, [updateSettings]);

  const disableAppLock = useCallback(async () => {
    await clearPin();
    await updateSettings({ appLockEnabled: false, biometricsEnabled: false });
    setIsLocked(false);
  }, [updateSettings]);

  const setBiometricsEnabled = useCallback(async (enabled: boolean) => {
    await updateSettings({ biometricsEnabled: enabled });
  }, [updateSettings]);

  const changePin = useCallback(async (currentPin: string, newPin: string) => {
    const valid = await verifyPinHash(currentPin);
    if (!valid) return false;
    await savePinHash(newPin);
    return true;
  }, []);

  const skipOnboardingLock = useCallback(async () => {
    await updateSettings({ appLockEnabled: false, onboardingComplete: true });
    setIsLocked(false);
  }, [updateSettings]);

  const completeOnboardingLock = useCallback(
    async (pin: string, useBiometrics: boolean) => {
      await savePinHash(pin);
      await updateSettings({
        appLockEnabled: true,
        biometricsEnabled: useBiometrics && biometricsAvailable,
        onboardingComplete: true,
      });
      setIsLocked(false);
    },
    [biometricsAvailable, updateSettings],
  );

  const value = useMemo(
    () => ({
      isLocked,
      appLockEnabled: settings?.appLockEnabled ?? false,
      biometricsEnabled: settings?.biometricsEnabled ?? false,
      biometricsAvailable,
      unlock,
      lock,
      setupPin,
      verifyAndUnlock,
      verifyPin,
      unlockWithBiometrics,
      enableAppLock,
      disableAppLock,
      setBiometricsEnabled,
      changePin,
      skipOnboardingLock,
      completeOnboardingLock,
    }),
    [
      isLocked,
      settings,
      biometricsAvailable,
      unlock,
      lock,
      setupPin,
      verifyAndUnlock,
      verifyPin,
      unlockWithBiometrics,
      enableAppLock,
      disableAppLock,
      setBiometricsEnabled,
      changePin,
      skipOnboardingLock,
      completeOnboardingLock,
    ],
  );

  return <SecurityContext.Provider value={value}>{children}</SecurityContext.Provider>;
}

export function useSecurityContext(): SecurityContextValue {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error('useSecurityContext must be used within SecurityProvider');
  return ctx;
}
