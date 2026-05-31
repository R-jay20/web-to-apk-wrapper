import { WebApp } from '../types/WebApp';

export function sortApps(apps: WebApp[]): WebApp[] {
  return [...apps].sort((a, b) => {
    if (a.favorite !== b.favorite) {
      return a.favorite ? -1 : 1;
    }
    return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
  });
}
