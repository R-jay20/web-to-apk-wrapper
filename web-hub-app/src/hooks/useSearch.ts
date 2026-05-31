import { useMemo } from 'react';
import { WebApp } from '../types/WebApp';
import { sortApps } from '../utils/sorting';

export function useSearch(
  apps: WebApp[],
  query: string,
  categoryFilter: string | null,
): WebApp[] {
  return useMemo(() => {
    let filtered = apps;
    const q = query.trim().toLowerCase();

    if (q) {
      filtered = filtered.filter(
        (app) =>
          app.name.toLowerCase().includes(q) ||
          app.category.toLowerCase().includes(q),
      );
    }

    if (categoryFilter && categoryFilter !== 'All') {
      filtered = filtered.filter((app) => app.category === categoryFilter);
    }

    return sortApps(filtered);
  }, [apps, query, categoryFilter]);
}

export function useCategories(apps: WebApp[], customCategories: string[]): string[] {
  return useMemo(() => {
    const fromApps = apps.map((a) => a.category).filter(Boolean);
    const unique = new Set([...fromApps, ...customCategories]);
    return Array.from(unique).sort();
  }, [apps, customCategories]);
}
