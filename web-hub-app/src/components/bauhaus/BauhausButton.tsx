import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text,
  ViewStyle,
  ActivityIndicator,
} from 'react-native';
import { BauhausColors, BauhausRadius } from '../../theme/tokens';
import { typography } from '../../theme/typography';
import { useBauhausTheme } from '../../hooks/useBauhausTheme';

export type BauhausButtonVariant = 'red' | 'blue' | 'yellow' | 'outline' | 'ghost';

interface BauhausButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: BauhausButtonVariant;
  loading?: boolean;
  pill?: boolean;
  style?: ViewStyle;
}

export function BauhausButton({
  label,
  variant = 'blue',
  loading = false,
  pill = false,
  disabled,
  style,
  ...pressableProps
}: BauhausButtonProps) {
  const { colors } = useBauhausTheme();
  const isGhost = variant === 'ghost';
  const isOutline = variant === 'outline';

  const bgMap = {
    red: colors.error,
    blue: colors.primary,
    yellow: colors.accent,
    outline: 'transparent',
    ghost: 'transparent',
  };

  const pressedBgMap = {
    red: colors.error,
    blue: colors.primaryHover,
    yellow: colors.accent,
    outline: colors.primary,
    ghost: colors.muted,
  };

  const textMap = {
    red: BauhausColors.white,
    blue: BauhausColors.white,
    yellow: colors.foreground,
    outline: colors.primary,
    ghost: colors.foreground,
  };

  const cornerRadius = pill ? BauhausRadius.full : BauhausRadius.button;

  return (
    <Pressable
      {...pressableProps}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed && !isGhost ? pressedBgMap[variant] : bgMap[variant],
          borderWidth: isOutline ? 3 : 0,
          borderColor: isOutline ? colors.primary : 'transparent',
          borderRadius: cornerRadius,
          opacity: disabled ? 0.5 : 1,
          transform: pressed && !disabled ? [{ scale: 0.98 }] : [{ scale: 1 }],
        },
        style,
      ]}
    >
      {({ pressed }) =>
        loading ? (
          <ActivityIndicator color={isOutline ? colors.primary : textMap[variant]} />
        ) : (
          <Text
            style={[
              typography.button,
              {
                color: pressed && isOutline ? BauhausColors.white : textMap[variant],
              },
            ]}
          >
            {label}
          </Text>
        )
      }
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
});
