import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BauhausText } from './bauhaus/BauhausText';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { DEFAULT_CATEGORIES } from '../utils/constants';

interface CategoryFilterProps {
  selected: string | null;
  onSelect: (category: string | null) => void;
  customCategories?: string[];
}

export function CategoryFilter({
  selected,
  onSelect,
  customCategories = [],
}: CategoryFilterProps) {
  const { colors } = useBauhausTheme();
  const categories = [
    'All',
    ...DEFAULT_CATEGORIES,
    ...customCategories.filter(
      (c) => !(DEFAULT_CATEGORIES as readonly string[]).includes(c),
    ),
  ];

  const accentColors = [BauhausColors.primary, BauhausColors.secondary, BauhausColors.accent];

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {categories.map((category, index) => {
          const isAll = category === 'All';
          const isSelected = isAll ? !selected || selected === 'All' : selected === category;
          const accentBg = accentColors[index % 3];
          const textColor = isSelected ? BauhausColors.white : colors.onSurface;

          return (
            <Pressable
              key={category}
              onPress={() => onSelect(isAll ? null : category)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: isSelected ? accentBg : colors.muted,
                  borderRadius: BauhausRadius.full,
                  opacity: pressed ? 0.9 : 1,
                  transform: pressed ? [{ scale: 0.97 }] : [{ scale: 1 }],
                },
              ]}
            >
              <BauhausText variant="label" style={{ color: textColor, fontSize: 10 }}>
                {category}
              </BauhausText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    height: 44,
    marginBottom: 4,
  },
  container: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 32,
    justifyContent: 'center',
  },
});
