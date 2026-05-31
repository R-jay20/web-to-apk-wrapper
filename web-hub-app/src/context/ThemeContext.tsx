import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { MD3DarkTheme, MD3LightTheme, adaptNavigationTheme } from 'react-native-paper';
import { DarkTheme as NavDarkTheme, DefaultTheme as NavDefaultTheme } from '@react-navigation/native';
import { AppSettings } from '../types/WebApp';
import { loadSettings, saveSettings } from '../services/storageService';
import { BauhausColors, BauhausDarkColors } from '../theme/tokens';

const lightTheme = {
  ...MD3LightTheme,
  roundness: 8,
  colors: {
    ...MD3LightTheme.colors,
    primary: BauhausColors.primary,
    onPrimary: BauhausColors.white,
    primaryContainer: BauhausColors.primaryTint,
    onPrimaryContainer: BauhausColors.foreground,
    secondary: BauhausColors.secondary,
    onSecondary: BauhausColors.white,
    secondaryContainer: BauhausColors.secondaryTint,
    onSecondaryContainer: BauhausColors.foreground,
    tertiary: BauhausColors.accent,
    onTertiary: BauhausColors.foreground,
    background: BauhausColors.background,
    onBackground: BauhausColors.foreground,
    surface: BauhausColors.surface,
    onSurface: BauhausColors.onSurface,
    surfaceVariant: BauhausColors.muted,
    onSurfaceVariant: BauhausColors.foreground,
    outline: BauhausColors.border,
    error: BauhausColors.error,
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  roundness: 8,
  colors: {
    ...MD3DarkTheme.colors,
    primary: BauhausDarkColors.primary,
    onPrimary: BauhausDarkColors.white,
    primaryContainer: BauhausDarkColors.primaryTint,
    onPrimaryContainer: BauhausDarkColors.foreground,
    secondary: BauhausDarkColors.secondary,
    onSecondary: BauhausDarkColors.white,
    secondaryContainer: BauhausDarkColors.secondaryTint,
    onSecondaryContainer: BauhausDarkColors.foreground,
    tertiary: BauhausDarkColors.accent,
    onTertiary: BauhausDarkColors.foreground,
    background: BauhausDarkColors.background,
    onBackground: BauhausDarkColors.foreground,
    surface: BauhausDarkColors.surface,
    onSurface: BauhausDarkColors.onSurface,
    surfaceVariant: BauhausDarkColors.surfaceElevated,
    onSurfaceVariant: BauhausDarkColors.onSurface,
    outline: BauhausDarkColors.border,
    error: BauhausDarkColors.error,
  },
};

const { LightTheme: NavLight, DarkTheme: NavDark } = adaptNavigationTheme({
  reactNavigationLight: {
    ...NavDefaultTheme,
    colors: {
      ...NavDefaultTheme.colors,
      primary: BauhausColors.primary,
      background: BauhausColors.background,
      card: BauhausColors.white,
      text: BauhausColors.foreground,
      border: BauhausColors.border,
    },
  },
  reactNavigationDark: {
    ...NavDarkTheme,
    colors: {
      ...NavDarkTheme.colors,
      primary: BauhausDarkColors.primary,
      background: BauhausDarkColors.background,
      card: BauhausDarkColors.surface,
      text: BauhausDarkColors.foreground,
      border: BauhausDarkColors.border,
    },
  },
});

interface ThemeContextValue {
  isDark: boolean;
  paperTheme: typeof lightTheme | typeof darkTheme;
  navTheme: typeof NavLight | typeof NavDark;
  toggleDarkMode: () => void;
  setDarkMode: (value: boolean) => void;
  settingsLoaded: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    loadSettings().then(setSettings);
  }, []);

  const isDark = settings?.darkMode ?? systemScheme === 'dark';

  const paperTheme = isDark ? darkTheme : lightTheme;
  const navTheme = isDark ? NavDark : NavLight;

  const persistDarkMode = useCallback(async (darkMode: boolean) => {
    const current = settings ?? (await loadSettings());
    const updated = { ...current, darkMode };
    setSettings(updated);
    await saveSettings(updated);
  }, [settings]);

  const toggleDarkMode = useCallback(() => {
    persistDarkMode(!isDark);
  }, [isDark, persistDarkMode]);

  const setDarkMode = useCallback((value: boolean) => {
    persistDarkMode(value);
  }, [persistDarkMode]);

  const value = useMemo(
    () => ({
      isDark,
      paperTheme,
      navTheme,
      toggleDarkMode,
      setDarkMode,
      settingsLoaded: settings !== null,
    }),
    [isDark, paperTheme, navTheme, toggleDarkMode, setDarkMode, settings],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeContext must be used within ThemeProvider');
  return ctx;
}

export function useSettingsUpdater() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    loadSettings().then(setSettings);
  }, []);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const current = settings ?? (await loadSettings());
    const updated = { ...current, ...patch };
    setSettings(updated);
    await saveSettings(updated);
    return updated;
  }, [settings]);

  return { settings, updateSettings, settingsLoaded: settings !== null };
}
