import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as Crypto from 'expo-crypto';
import { CreateWebAppInput, UpdateWebAppInput, WebApp } from '../types/WebApp';
import { deleteIcon, saveIconFromUri } from '../services/iconService';
import { loadApps, saveApps } from '../services/storageService';
import { isVectorIcon } from '../utils/iconUtils';
import { normalizeUrl } from '../utils/validation';
import { sortApps } from '../utils/sorting';

interface AppsContextValue {
  apps: WebApp[];
  loading: boolean;
  refreshApps: () => Promise<void>;
  addApp: (input: CreateWebAppInput, iconUri?: string | null) => Promise<WebApp>;
  updateApp: (id: string, input: UpdateWebAppInput, iconUri?: string | null) => Promise<void>;
  deleteApp: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  replaceAllApps: (apps: WebApp[]) => Promise<void>;
}

const AppsContext = createContext<AppsContextValue | null>(null);

export function AppsProvider({ children }: { children: React.ReactNode }) {
  const [apps, setApps] = useState<WebApp[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshApps = useCallback(async () => {
    setLoading(true);
    const loaded = await loadApps();
    setApps(sortApps(loaded));
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshApps();
  }, [refreshApps]);

  const persist = useCallback(async (next: WebApp[]) => {
    const sorted = sortApps(next);
    setApps(sorted);
    await saveApps(sorted);
  }, []);

  const addApp = useCallback(
    async (input: CreateWebAppInput, iconUri?: string | null): Promise<WebApp> => {
      const id = Crypto.randomUUID();
      let icon: string | null = null;
      if (iconUri) {
        icon = isVectorIcon(iconUri) ? iconUri : await saveIconFromUri(id, iconUri);
      }

      const app: WebApp = {
        id,
        name: input.name.trim(),
        url: normalizeUrl(input.url),
        icon,
        category: input.category?.trim() || '',
        favorite: input.favorite ?? false,
        createdAt: new Date().toISOString(),
      };

      await persist([...apps, app]);
      return app;
    },
    [apps, persist],
  );

  const updateApp = useCallback(
    async (id: string, input: UpdateWebAppInput, iconUri?: string | null) => {
      const next = await Promise.all(
        apps.map(async (app) => {
          if (app.id !== id) return app;

          let icon = app.icon;
          if (iconUri !== undefined && iconUri !== null) {
            if (isVectorIcon(iconUri)) {
              if (app.icon && !isVectorIcon(app.icon)) {
                await deleteIcon(id);
              }
              icon = iconUri;
            } else {
              await deleteIcon(id);
              icon = await saveIconFromUri(id, iconUri);
            }
          } else if (iconUri === null) {
            if (app.icon && !isVectorIcon(app.icon)) {
              await deleteIcon(id);
            }
            icon = null;
          }

          return {
            ...app,
            ...input,
            name: input.name?.trim() ?? app.name,
            url: input.url ? normalizeUrl(input.url) : app.url,
            category: input.category !== undefined ? input.category.trim() : app.category,
            icon,
          };
        }),
      );
      await persist(next);
    },
    [apps, persist],
  );

  const deleteApp = useCallback(
    async (id: string) => {
      await deleteIcon(id);
      await persist(apps.filter((a) => a.id !== id));
    },
    [apps, persist],
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      await persist(
        apps.map((app) =>
          app.id === id ? { ...app, favorite: !app.favorite } : app,
        ),
      );
    },
    [apps, persist],
  );

  const replaceAllApps = useCallback(async (newApps: WebApp[]) => {
    await persist(sortApps(newApps));
  }, [persist]);

  const value = useMemo(
    () => ({
      apps,
      loading,
      refreshApps,
      addApp,
      updateApp,
      deleteApp,
      toggleFavorite,
      replaceAllApps,
    }),
    [apps, loading, refreshApps, addApp, updateApp, deleteApp, toggleFavorite, replaceAllApps],
  );

  return <AppsContext.Provider value={value}>{children}</AppsContext.Provider>;
}

export function useAppsContext(): AppsContextValue {
  const ctx = useContext(AppsContext);
  if (!ctx) throw new Error('useAppsContext must be used within AppsProvider');
  return ctx;
}
