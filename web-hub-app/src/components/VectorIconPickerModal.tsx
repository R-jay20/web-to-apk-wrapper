import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BauhausButton } from './bauhaus/BauhausButton';
import { BauhausText } from './bauhaus/BauhausText';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausRadius } from '../theme/tokens';
import { typography } from '../theme/typography';
import {
  ALL_MDI_ICONS,
  MdiIconName,
  filterMdiIcons,
  getVectorIconName,
  isVectorIcon,
  makeVectorIcon,
} from '../utils/iconUtils';

interface VectorIconPickerModalProps {
  visible: boolean;
  currentValue: string | null;
  onDismiss: () => void;
  onSelect: (value: string) => void;
}

const NUM_COLUMNS = 4;
const DEBOUNCE_MS = 300;

export function VectorIconPickerModal({
  visible,
  currentValue,
  onDismiss,
  onSelect,
}: VectorIconPickerModalProps) {
  const { colors, inputBorderWidth } = useBauhausTheme();
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [selected, setSelected] = useState<MdiIconName | null>(
    currentValue && isVectorIcon(currentValue) ? getVectorIconName(currentValue) : null,
  );

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (visible) {
      setQuery('');
      setDebouncedQuery('');
      setSelected(
        currentValue && isVectorIcon(currentValue) ? getVectorIconName(currentValue) : null,
      );
    }
  }, [visible, currentValue]);

  const filteredIcons = useMemo(
    () => filterMdiIcons(debouncedQuery),
    [debouncedQuery],
  );

  const handleConfirm = () => {
    if (selected) {
      onSelect(makeVectorIcon(selected));
    }
    onDismiss();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onDismiss}>
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={[styles.header, { backgroundColor: colors.muted }]}>
          <BauhausText variant="heading">Choose Icon</BauhausText>
          <BauhausText variant="bodySmall" style={styles.subtitle}>
            Search Material Design icons by name
          </BauhausText>
        </View>

        <View style={styles.searchWrap}>
          <View
            style={[
              styles.searchRow,
              {
                backgroundColor: searchFocused ? colors.surface : colors.muted,
                borderWidth: searchFocused ? inputBorderWidth : 0,
                borderColor: colors.primary,
                borderRadius: BauhausRadius.input,
              },
            ]}
          >
            <MaterialCommunityIcons name="magnify" size={22} color={colors.foreground} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search icon name..."
              placeholderTextColor={`${colors.foreground}80`}
              style={[typography.body, styles.searchInput, { color: colors.foreground }]}
              autoCorrect={false}
              autoCapitalize="none"
              autoFocus
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <MaterialCommunityIcons name="close-circle" size={20} color={colors.foreground} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {selected ? (
          <View style={[styles.selectedBar, { backgroundColor: colors.primaryTint, borderRadius: BauhausRadius.md }]}>
            <MaterialCommunityIcons name={selected} size={28} color={colors.foreground} />
            <BauhausText variant="body" style={styles.selectedName}>
              {selected}
            </BauhausText>
          </View>
        ) : null}

        <FlatList
          data={filteredIcons}
          keyExtractor={(item) => item}
          numColumns={NUM_COLUMNS}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={[styles.grid, { paddingBottom: insets.bottom + 80 }]}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={40}
          maxToRenderPerBatch={24}
          windowSize={7}
          ListEmptyComponent={
            <View style={styles.empty}>
              <BauhausText variant="body">No icons match &quot;{debouncedQuery}&quot;</BauhausText>
            </View>
          }
          renderItem={({ item }) => {
            const isSelected = item === selected;
            return (
              <Pressable
                onPress={() => setSelected(item)}
                style={[
                  styles.cell,
                  {
                    borderWidth: isSelected ? inputBorderWidth : 0,
                    borderColor: isSelected ? colors.primary : 'transparent',
                    backgroundColor: isSelected ? colors.primaryTint : colors.muted,
                    borderRadius: BauhausRadius.sm,
                  },
                ]}
              >
                <MaterialCommunityIcons name={item} size={26} color={colors.foreground} />
                <BauhausText variant="label" numberOfLines={1} style={styles.cellLabel}>
                  {item}
                </BauhausText>
              </Pressable>
            );
          }}
        />

        <View
          style={[
            styles.footer,
            {
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: colors.background,
            },
          ]}
        >
          <BauhausButton label="Cancel" variant="ghost" onPress={onDismiss} style={styles.footerBtn} />
          <BauhausButton
            label="Confirm"
            variant="blue"
            onPress={handleConfirm}
            disabled={!selected}
            style={styles.footerBtn}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 4,
  },
  subtitle: {
    opacity: 0.75,
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 48,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 15,
  },
  selectedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectedName: {
    flex: 1,
  },
  grid: {
    paddingHorizontal: 16,
  },
  columnWrapper: {
    gap: 8,
    marginBottom: 8,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  cellLabel: {
    marginTop: 4,
    fontSize: 8,
    textAlign: 'center',
    width: '100%',
  },
  empty: {
    padding: 32,
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  footerBtn: {
    flex: 1,
  },
});
