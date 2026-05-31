import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { ShadowSize } from '../../theme/shadows';

interface HardShadowBoxProps {
  children: React.ReactNode;
  shadowSize?: ShadowSize;
  shadowColor?: string;
  offset?: number;
  borderRadius?: number;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
}

/** Flat design passthrough — shadows removed; keeps API stable for existing components */
export function HardShadowBox({
  children,
  borderRadius,
  style,
  contentStyle,
}: HardShadowBoxProps) {
  const roundedStyle = borderRadius
    ? { borderRadius, overflow: 'hidden' as const }
    : undefined;

  return (
    <View style={[styles.wrapper, style]}>
      <View style={[styles.content, roundedStyle, contentStyle]}>{children}</View>
    </View>
  );
}

export function hardShadowStyle(): ViewStyle {
  return { shadowOpacity: 0, elevation: 0 };
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  content: {
    position: 'relative',
  },
});
