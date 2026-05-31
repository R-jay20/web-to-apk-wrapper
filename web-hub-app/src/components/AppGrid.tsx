import React, { useCallback } from 'react';
import { FlatList, RefreshControl, StyleSheet, useWindowDimensions } from 'react-native';
import { WebApp } from '../types/WebApp';
import { AppCard } from './AppCard';
import { EmptyState } from './EmptyState';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausSpacing } from '../theme/tokens';

const HORIZONTAL_PADDING = BauhausSpacing.lg;
const GRID_GAP = BauhausSpacing.lg;

interface AppGridProps {
  apps: WebApp[];
  refreshing?: boolean;
  onRefresh?: () => void;
  onPressApp: (app: WebApp) => void;
  onLongPressApp: (app: WebApp) => void;
}

function getColumnCount(width: number): number {
  if (width >= 900) return 4;
  if (width >= 600) return 3;
  return 2;
}

export function AppGrid({
  apps,
  refreshing = false,
  onRefresh,
  onPressApp,
  onLongPressApp,
}: AppGridProps) {
  const { width } = useWindowDimensions();
  const { colors } = useBauhausTheme();
  const numColumns = getColumnCount(width);
  const cardWidth =
    (width - HORIZONTAL_PADDING * 2 - GRID_GAP * (numColumns - 1)) / numColumns;

  const renderItem = useCallback(
    ({ item, index }: { item: WebApp; index: number }) => {
      const isLastInRow = (index + 1) % numColumns === 0;

      return (
        <AppCard
          app={item}
          width={cardWidth}
          index={index}
          onPress={() => onPressApp(item)}
          onLongPress={() => onLongPressApp(item)}
          style={{
            marginBottom: GRID_GAP,
            marginRight: numColumns > 1 && !isLastInRow ? GRID_GAP : 0,
          }}
        />
      );
    },
    [cardWidth, numColumns, onPressApp, onLongPressApp],
  );

  if (apps.length === 0) {
    return (
      <EmptyState
        title="No apps found"
        message="Try adjusting your search or add a new web app."
        icon="magnify"
      />
    );
  }

  return (
    <FlatList
      data={apps}
      key={numColumns}
      numColumns={numColumns}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      style={styles.list}
      contentContainerStyle={styles.content}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.foreground]}
            tintColor={colors.foreground}
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 8,
    paddingBottom: 96,
  },
  row: {
    justifyContent: 'flex-start',
  },
});
