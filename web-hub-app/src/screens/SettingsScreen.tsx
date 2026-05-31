import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Dialog, Portal, Text } from 'react-native-paper';
import Constants from 'expo-constants';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BauhausScreenHeader } from '../components/bauhaus/BauhausScreenHeader';
import { BauhausButton } from '../components/bauhaus/BauhausButton';
import { BauhausText } from '../components/bauhaus/BauhausText';
import { useThemeContext } from '../context/ThemeContext';
import { useSecurityContext } from '../context/SecurityContext';
import { useAppsContext } from '../context/AppsContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { exportApps } from '../services/exportService';
import { pickAndParseImportFile, restoreAppsFromImport } from '../services/importService';
import { saveApps } from '../services/storageService';
import { RootStackParamList } from '../navigation/types';
import { APP_TITLE } from '../utils/constants';
import { BauhausRadius } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

function SettingsRow({
  title,
  description,
  right,
  onPress,
  disabled,
}: {
  title: string;
  description?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const { colors } = useBauhausTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      style={[
        styles.row,
        {
          backgroundColor: colors.muted,
          borderRadius: BauhausRadius.card,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <View style={styles.rowText}>
        <BauhausText variant="subheading" style={{ fontSize: 13 }}>
          {title}
        </BauhausText>
        {description ? (
          <BauhausText variant="bodySmall" style={{ opacity: 0.75 }}>
            {description}
          </BauhausText>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

export function SettingsScreen({ navigation }: Props) {
  const { isDark, toggleDarkMode } = useThemeContext();
  const { colors } = useBauhausTheme();
  const {
    appLockEnabled,
    biometricsEnabled,
    biometricsAvailable,
    disableAppLock,
    setBiometricsEnabled,
  } = useSecurityContext();
  const { apps, replaceAllApps } = useAppsContext();
  const [importDialogVisible, setImportDialogVisible] = useState(false);
  const [pendingImport, setPendingImport] = useState<Awaited<ReturnType<typeof pickAndParseImportFile>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleExport = async () => {
    setBusy(true);
    try {
      await exportApps(apps);
      setMessage('Configuration exported successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Export failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleImportPick = async () => {
    setBusy(true);
    try {
      const parsed = await pickAndParseImportFile();
      setPendingImport(parsed);
      setImportDialogVisible(true);
    } catch (error) {
      if (error instanceof Error && error.message !== 'Import cancelled.') {
        setMessage(error.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const confirmImport = async () => {
    if (!pendingImport) return;
    setBusy(true);
    try {
      const restored = await restoreAppsFromImport(pendingImport);
      await saveApps(restored);
      await replaceAllApps(restored);
      setMessage(`Imported ${restored.length} app(s).`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      setBusy(false);
      setImportDialogVisible(false);
      setPendingImport(null);
    }
  };

  const toggleAppLock = async (enabled: boolean) => {
    if (enabled) {
      navigation.navigate('SetupPin', { mode: 'enable' });
    } else {
      await disableAppLock();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BauhausScreenHeader title="Settings" onBackPress={() => navigation.goBack()} accent="blue" />

      <ScrollView contentContainerStyle={styles.scroll}>
        <BauhausText variant="label" style={styles.sectionLabel}>
          Appearance
        </BauhausText>
        <SettingsRow
          title="Dark Mode"
          description={isDark ? 'On' : 'Off'}
          right={<Switch value={isDark} onValueChange={toggleDarkMode} />}
        />

        <BauhausText variant="label" style={styles.sectionLabel}>
          Security
        </BauhausText>
        <SettingsRow
          title="App Lock"
          description="Require PIN to open Web Hub"
          right={<Switch value={appLockEnabled} onValueChange={toggleAppLock} />}
        />
        {appLockEnabled ? (
          <>
            <SettingsRow
              title="Change PIN"
              onPress={() => navigation.navigate('SetupPin', { mode: 'change' })}
            />
            {biometricsAvailable ? (
              <SettingsRow
                title="Biometric Unlock"
                description="Fingerprint or face authentication"
                right={
                  <Switch value={biometricsEnabled} onValueChange={(v) => setBiometricsEnabled(v)} />
                }
              />
            ) : null}
          </>
        ) : null}

        <BauhausText variant="label" style={styles.sectionLabel}>
          Data
        </BauhausText>
        <BauhausButton label="Export Configuration" variant="yellow" onPress={handleExport} disabled={busy || apps.length === 0} style={styles.actionBtn} />
        <BauhausButton label="Import Configuration" variant="outline" onPress={handleImportPick} disabled={busy} style={styles.actionBtn} />

        <View style={[styles.aboutBand, { backgroundColor: colors.inverse, borderRadius: BauhausRadius.card }]}>
          <BauhausText variant="subheading" color={colors.onInverse}>
            {APP_TITLE}
          </BauhausText>
          <BauhausText variant="bodySmall" color={colors.onInverse} style={{ opacity: 0.85 }}>
            Version {Constants.expoConfig?.version ?? '1.0.0'}
          </BauhausText>
          <BauhausText variant="body" color={colors.onInverse} style={styles.aboutText}>
            Web Hub turns websites into app-like shortcuts stored locally on your device.
          </BauhausText>
        </View>
      </ScrollView>

      <Portal>
        <Dialog visible={importDialogVisible} onDismiss={() => setImportDialogVisible(false)} style={{ backgroundColor: colors.surface, borderRadius: BauhausRadius.md }}>
          <Dialog.Title style={{ fontFamily: 'Outfit_900Black', textTransform: 'uppercase', color: colors.onSurface }}>Import Configuration</Dialog.Title>
          <Dialog.Content>
            <Text style={{ color: colors.onSurface }}>
              This will replace all {apps.length} current app(s) with {pendingImport?.length ?? 0} app(s) from the backup.
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <BauhausButton label="Cancel" variant="ghost" onPress={() => setImportDialogVisible(false)} />
            <BauhausButton label="Replace All" variant="red" onPress={confirmImport} loading={busy} />
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={!!message} onDismiss={() => setMessage(null)} style={{ backgroundColor: colors.surface, borderRadius: BauhausRadius.md }}>
          <Dialog.Title style={{ fontFamily: 'Outfit_900Black', textTransform: 'uppercase', color: colors.onSurface }}>Notice</Dialog.Title>
          <Dialog.Content><Text style={{ color: colors.onSurface }}>{message}</Text></Dialog.Content>
          <Dialog.Actions>
            <BauhausButton label="OK" variant="blue" onPress={() => setMessage(null)} />
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  sectionLabel: { marginTop: 16, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    marginBottom: 8,
  },
  rowText: { flex: 1 },
  actionBtn: { marginBottom: 8 },
  aboutBand: {
    marginTop: 24,
    padding: 20,
    gap: 6,
  },
  aboutText: { marginTop: 8, opacity: 0.9 },
});
