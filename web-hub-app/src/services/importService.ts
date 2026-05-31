import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { WebApp, ExportPayload } from '../types/WebApp';
import { copyIconIfExists, deleteAllIcons } from './iconService';

function isValidWebApp(item: unknown): item is WebApp {
  if (!item || typeof item !== 'object') return false;
  const app = item as Record<string, unknown>;
  return (
    typeof app.id === 'string' &&
    typeof app.name === 'string' &&
    app.name.length > 0 &&
    typeof app.url === 'string' &&
    app.url.length > 0
  );
}

function parseImportData(raw: string): WebApp[] {
  const parsed = JSON.parse(raw);

  if (Array.isArray(parsed)) {
    return parsed.filter(isValidWebApp);
  }

  if (parsed && typeof parsed === 'object' && Array.isArray((parsed as ExportPayload).apps)) {
    return (parsed as ExportPayload).apps.filter(isValidWebApp);
  }

  throw new Error('Invalid backup file format.');
}

export async function pickAndParseImportFile(): Promise<WebApp[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('Import cancelled.');
  }

  const asset = result.assets[0];
  const content = await FileSystem.readAsStringAsync(asset.uri, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const apps = parseImportData(content);
  if (apps.length === 0) {
    throw new Error('No valid apps found in backup file.');
  }

  return apps;
}

export async function restoreAppsFromImport(apps: WebApp[]): Promise<WebApp[]> {
  await deleteAllIcons();

  const restored: WebApp[] = [];
  for (const app of apps) {
    let icon: string | null = null;
    if (app.icon) {
      icon = await copyIconIfExists(app.icon, app.id);
    }
    restored.push({
      ...app,
      icon,
      category: app.category || '',
      favorite: !!app.favorite,
      createdAt: app.createdAt || new Date().toISOString(),
    });
  }

  return restored;
}
