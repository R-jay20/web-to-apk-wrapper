import { TextStyle } from 'react-native';

export const fontFamily = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  bold: 'Outfit_700Bold',
  black: 'Outfit_900Black',
} as const;

export const typography = {
  display: {
    fontFamily: fontFamily.black,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.72,
  },
  displayLarge: {
    fontFamily: fontFamily.black,
    fontSize: 48,
    lineHeight: 52,
    letterSpacing: -0.96,
  },
  heading: {
    fontFamily: fontFamily.bold,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.44,
  },
  subheading: {
    fontFamily: fontFamily.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.16,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
  button: {
    fontFamily: fontFamily.medium,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.3,
  },
} satisfies Record<string, TextStyle>;

export function responsiveDisplay(width: number): TextStyle {
  if (width >= 900) return typography.displayLarge;
  if (width >= 600) return { ...typography.display, fontSize: 42, lineHeight: 46 };
  return typography.display;
}
