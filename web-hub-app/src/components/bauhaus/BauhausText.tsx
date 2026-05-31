import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { typography } from '../../theme/typography';
import { useBauhausTheme } from '../../hooks/useBauhausTheme';

type Variant = keyof typeof typography;

interface BauhausTextProps extends TextProps {
  variant?: Variant;
  uppercase?: boolean;
  color?: string;
}

export function BauhausText({
  variant = 'body',
  uppercase,
  color,
  style,
  children,
  ...props
}: BauhausTextProps) {
  const { colors } = useBauhausTheme();
  const base = typography[variant];
  const textStyle: TextStyle = {
    ...base,
    color: color ?? colors.onSurface,
    ...(uppercase ? { textTransform: 'uppercase' as const } : {}),
  };

  return (
    <Text style={[textStyle, style]} {...props}>
      {children}
    </Text>
  );
}

export function BauhausSectionTitle({ children, style, ...props }: TextProps) {
  return (
    <BauhausText variant="subheading" style={[styles.section, style]} {...props}>
      {children}
    </BauhausText>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
});
