import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GeometricLogo } from './GeometricLogo';
import { useBauhausTheme } from '../../hooks/useBauhausTheme';
import { typography } from '../../theme/typography';
import { BauhausColors, BauhausRadius } from '../../theme/tokens';

interface BauhausScreenHeaderProps {
  title: string;
  subtitle?: string;
  onSettingsPress?: () => void;
  onBackPress?: () => void;
  accent?: 'default' | 'blue' | 'yellow' | 'red';
  style?: ViewStyle;
}

export function BauhausScreenHeader({
  title,
  subtitle,
  onSettingsPress,
  onBackPress,
  accent = 'default',
  style,
}: BauhausScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useBauhausTheme();

  const bgMap = {
    default: colors.surface,
    blue: BauhausColors.primary,
    yellow: BauhausColors.accent,
    red: BauhausColors.error,
  };

  const fgMap = {
    default: colors.onSurface,
    blue: BauhausColors.white,
    yellow: colors.foreground,
    red: BauhausColors.white,
  };

  const backgroundColor = bgMap[accent];
  const foregroundColor = fgMap[accent];

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top + 8,
          backgroundColor,
          borderBottomWidth: accent === 'default' ? 1 : 0,
          borderBottomColor: colors.border,
        },
        style,
      ]}
    >
      <View style={styles.row}>
        {onBackPress ? (
          <Pressable
            onPress={onBackPress}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: colors.muted,
                borderRadius: BauhausRadius.md,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            accessibilityLabel="Go back"
          >
            <MaterialCommunityIcons name="arrow-left" size={22} color={foregroundColor} />
          </Pressable>
        ) : (
          <GeometricLogo size={36} isDark={isDark} />
        )}

        <View style={styles.titles}>
          <Text style={[typography.heading, { color: foregroundColor }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[typography.bodySmall, { color: foregroundColor, opacity: 0.85 }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {onSettingsPress ? (
          <Pressable
            onPress={onSettingsPress}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: accent === 'default' ? colors.muted : `${BauhausColors.white}33`,
                borderRadius: BauhausRadius.md,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
            accessibilityLabel="Settings"
          >
            <MaterialCommunityIcons name="cog" size={22} color={foregroundColor} />
          </Pressable>
        ) : (
          <View style={styles.iconSpacer} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titles: {
    flex: 1,
    gap: 2,
  },
  iconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: {
    width: 40,
  },
});
