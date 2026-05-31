import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { WebApp, ExportPayload } from '../types/WebApp';
import { EXPORT_VERSION } from '../utils/constants';

export async function exportApps(apps: WebApp[]): Promise<string> {
  const payload: ExportPayload = {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    apps,
  };

  const json = JSON.stringify(payload, null, 2);
  const filename = `webhub-backup-${Date.now()}.json`;
  const fileUri = `${FileSystem.cacheDirectory}${filename}`;

  await FileSystem.writeAsStringAsync(fileUri, json, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: 'Export Web Hub Configuration',
    });
  }

  return fileUri;
}
