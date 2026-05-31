import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings, WebApp } from '../types/WebApp';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../utils/constants';

export async function loadApps(): Promise<WebApp[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.APPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveApps(apps: WebApp[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.APPS, JSON.stringify(apps));
}

export async function loadSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export async function replaceApps(apps: WebApp[]): Promise<void> {
  await saveApps(apps);
}
