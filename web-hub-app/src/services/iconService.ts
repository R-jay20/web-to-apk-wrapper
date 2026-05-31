import * as FileSystem from 'expo-file-system/legacy';

const ICONS_DIR = `${FileSystem.documentDirectory}icons/`;

async function ensureIconsDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(ICONS_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(ICONS_DIR, { intermediates: true });
  }
}

export function getIconPath(appId: string): string {
  return `${ICONS_DIR}${appId}.jpg`;
}

export async function saveIconFromUri(appId: string, sourceUri: string): Promise<string> {
  await ensureIconsDir();
  const destination = getIconPath(appId);
  await FileSystem.copyAsync({ from: sourceUri, to: destination });
  return destination;
}

export async function deleteIcon(appId: string): Promise<void> {
  const path = getIconPath(appId);
  const info = await FileSystem.getInfoAsync(path);
  if (info.exists) {
    await FileSystem.deleteAsync(path, { idempotent: true });
  }
}

export async function deleteAllIcons(): Promise<void> {
  const info = await FileSystem.getInfoAsync(ICONS_DIR);
  if (info.exists) {
    await FileSystem.deleteAsync(ICONS_DIR, { idempotent: true });
  }
}

export async function copyIconIfExists(sourceUri: string, appId: string): Promise<string | null> {
  if (!sourceUri) return null;
  try {
    const info = await FileSystem.getInfoAsync(sourceUri);
    if (!info.exists) return null;
    return saveIconFromUri(appId, sourceUri);
  } catch {
    return null;
  }
}
