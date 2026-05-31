export const APP_TITLE = 'Web Hub';

export const STORAGE_KEYS = {
  APPS: '@webhub/apps',
  SETTINGS: '@webhub/settings',
} as const;

export const SECURE_KEYS = {
  PIN_HASH: 'webhub_pin_hash',
} as const;

export const DEFAULT_CATEGORIES = [
  'Finance',
  'Inventory',
  'Operations',
  'HR',
  'Admin',
] as const;

export const EXPORT_VERSION = 1;

export const DEFAULT_SETTINGS = {
  darkMode: null as boolean | null,
  appLockEnabled: false,
  biometricsEnabled: false,
  customCategories: [] as string[],
  onboardingComplete: false,
};
