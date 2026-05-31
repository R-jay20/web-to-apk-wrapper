import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBauhausTheme } from '../../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../../theme/tokens';

interface FloatingIconButtonProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  iconSize?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function FloatingIconButton({
  icon,
  onPress,
  iconSize = 26,
  style,
  accessibilityLabel,
}: FloatingIconButtonProps) {
  const { colors } = useBauhausTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.primary,
          transform: pressed ? [{ scale: 0.95 }] : [{ scale: 1 }],
        },
        style,
      ]}
    >
      <MaterialCommunityIcons name={icon} size={iconSize} color={BauhausColors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 56,
    height: 56,
    borderRadius: BauhausRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
