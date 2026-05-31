import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Dialog, Portal, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { AppGrid } from '../components/AppGrid';
import { CategoryFilter } from '../components/CategoryFilter';
import { SearchBar } from '../components/SearchBar';
import { EmptyState } from '../components/EmptyState';
import { BauhausScreenHeader } from '../components/bauhaus/BauhausScreenHeader';
import { FloatingIconButton } from '../components/bauhaus/FloatingIconButton';
import { BauhausButton } from '../components/bauhaus/BauhausButton';
import { BauhausText } from '../components/bauhaus/BauhausText';
import { useAppsContext } from '../context/AppsContext';
import { useSettingsUpdater } from '../context/ThemeContext';
import { useSearch, useCategories } from '../hooks/useSearch';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { RootStackParamList } from '../navigation/types';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { WebApp } from '../types/WebApp';

type Props = NativeStackScreenProps<RootStackParamList, 'Dashboard'>;

export function DashboardScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useBauhausTheme();

  const { apps, loading, refreshApps, deleteApp, toggleFavorite, updateApp } = useAppsContext();
  const { settings } = useSettingsUpdater();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedApp, setSelectedApp] = useState<WebApp | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);

  const filteredApps = useSearch(apps, query, categoryFilter);
  const categories = useCategories(apps, settings?.customCategories ?? []);
  const favoriteCount = apps.filter((a) => a.favorite).length;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshApps();
    setRefreshing(false);
  }, [refreshApps]);

  const openApp = (app: WebApp) => {
    navigation.navigate('WebView', { app });
  };

  const handleLongPress = (app: WebApp) => {
    setSelectedApp(app);
    setMenuVisible(true);
  };

  const closeMenu = () => setMenuVisible(false);

  const handleEdit = () => {
    if (!selectedApp) return;
    closeMenu();
    navigation.navigate('EditApp', { app: selectedApp });
  };

  const handleFavorite = async () => {
    if (!selectedApp) return;
    await toggleFavorite(selectedApp.id);
    closeMenu();
  };

  const handleChangeIcon = async () => {
    if (!selectedApp) return;
    closeMenu();
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      await updateApp(selectedApp.id, {}, result.assets[0].uri);
    }
  };

  const confirmDelete = () => {
    closeMenu();
    setDeleteDialogVisible(true);
  };

  const handleDelete = async () => {
    if (!selectedApp) return;
    await deleteApp(selectedApp.id);
    setDeleteDialogVisible(false);
    setSelectedApp(null);
  };

  const appSummary =
    apps.length === 0
      ? 'No apps yet'
      : `${apps.length} app${apps.length === 1 ? '' : 's'}${favoriteCount > 0 ? ` · ${favoriteCount} fav` : ''}`;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BauhausScreenHeader
        title="Web Hub"
        subtitle={appSummary}
        onSettingsPress={() => navigation.navigate('Settings')}
      />

      <View style={[styles.statsBand, { backgroundColor: BauhausColors.primary }]}>
        <BauhausText variant="label" style={[styles.statsText, { color: BauhausColors.white }]}>
          Your launchpad
        </BauhausText>
      </View>

      <View style={styles.controls}>
        <SearchBar value={query} onChangeText={setQuery} />
        <CategoryFilter
          selected={categoryFilter}
          onSelect={setCategoryFilter}
          customCategories={categories}
        />
      </View>

      <View style={styles.gridArea}>
        {!loading && apps.length === 0 ? (
          <EmptyState
            title="No web apps yet"
            message="Tap + Add App to create your first shortcut."
          />
        ) : (
          <AppGrid
            apps={filteredApps}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onPressApp={openApp}
            onLongPressApp={handleLongPress}
          />
        )}
      </View>

      <View style={[styles.fabWrap, { bottom: Math.max(insets.bottom, 16) + 8 }]}>
        <FloatingIconButton
          icon="plus"
          onPress={() => navigation.navigate('AddApp')}
          accessibilityLabel="Add app"
        />
      </View>

      <Portal>
        <Dialog
          visible={menuVisible}
          onDismiss={closeMenu}
          style={{ backgroundColor: colors.surface, borderRadius: BauhausRadius.md }}
        >
          <Dialog.Title style={{ fontFamily: 'Outfit_900Black', textTransform: 'uppercase', color: colors.onSurface }}>
            {selectedApp?.name}
          </Dialog.Title>
          <Dialog.Content>
            <BauhausButton label="Edit App" variant="outline" onPress={handleEdit} style={styles.dialogBtn} />
            <BauhausButton label={selectedApp?.favorite ? 'Unfavorite' : 'Favorite'} variant="blue" onPress={handleFavorite} style={styles.dialogBtn} />
            <BauhausButton label="Change Icon" variant="yellow" onPress={handleChangeIcon} style={styles.dialogBtn} />
            <BauhausButton label="Delete App" variant="red" onPress={confirmDelete} style={styles.dialogBtn} />
          </Dialog.Content>
        </Dialog>

        <Dialog
          visible={deleteDialogVisible}
          onDismiss={() => setDeleteDialogVisible(false)}
          style={{ backgroundColor: colors.surface, borderRadius: BauhausRadius.md }}
        >
          <Dialog.Title style={{ fontFamily: 'Outfit_900Black', textTransform: 'uppercase', color: colors.onSurface }}>
            Delete App
          </Dialog.Title>
          <Dialog.Content>
            <Text style={{ color: colors.onSurface }}>Are you sure you want to delete "{selectedApp?.name}"?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <BauhausButton label="Cancel" variant="ghost" onPress={() => setDeleteDialogVisible(false)} />
            <BauhausButton label="Delete" variant="red" onPress={handleDelete} />
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statsBand: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  statsText: {
    textAlign: 'center',
  },
  controls: {
    flexGrow: 0,
    flexShrink: 0,
    paddingTop: 8,
  },
  gridArea: {
    flex: 1,
  },
  fabWrap: {
    position: 'absolute',
    right: 16,
  },
  dialogBtn: {
    marginBottom: 8,
  },
});
