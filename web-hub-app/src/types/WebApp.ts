export interface WebApp {
  id: string;
  name: string;
  url: string;
  icon: string | null;
  category: string;
  favorite: boolean;
  createdAt: string;
}

export interface AppSettings {
  darkMode: boolean | null;
  appLockEnabled: boolean;
  biometricsEnabled: boolean;
  customCategories: string[];
  onboardingComplete: boolean;
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  apps: WebApp[];
}

export type CreateWebAppInput = Omit<WebApp, 'id' | 'createdAt' | 'favorite'> & {
  favorite?: boolean;
};

export type UpdateWebAppInput = Partial<Omit<WebApp, 'id' | 'createdAt'>>;
