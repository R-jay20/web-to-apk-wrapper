import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { SECURE_KEYS } from '../utils/constants';

export async function hashPin(pin: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin);
}

export async function savePinHash(pin: string): Promise<void> {
  const hash = await hashPin(pin);
  await SecureStore.setItemAsync(SECURE_KEYS.PIN_HASH, hash);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(SECURE_KEYS.PIN_HASH);
  if (!stored) return false;
  const hash = await hashPin(pin);
  return stored === hash;
}

export async function hasPinSet(): Promise<boolean> {
  const stored = await SecureStore.getItemAsync(SECURE_KEYS.PIN_HASH);
  return !!stored;
}

export async function clearPin(): Promise<void> {
  await SecureStore.deleteItemAsync(SECURE_KEYS.PIN_HASH);
}

export async function canUseBiometrics(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) return false;
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return enrolled;
}

export async function authenticateWithBiometrics(
  promptMessage = 'Unlock Web Hub',
): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage,
    cancelLabel: 'Cancel',
    disableDeviceFallback: true,
  });
  return result.success;
}

export async function getBiometricTypes(): Promise<LocalAuthentication.AuthenticationType[]> {
  return LocalAuthentication.supportedAuthenticationTypesAsync();
}
