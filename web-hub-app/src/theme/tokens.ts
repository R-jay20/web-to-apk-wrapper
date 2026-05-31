/** Flat design tokens — light palette (primary) with dark mode support */
export const BauhausColors = {
  background: '#FFFFFF',
  foreground: '#111827',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  onSurface: '#111827',
  primary: '#3B82F6',
  primaryHover: '#2563EB',
  primaryRed: '#EF4444',
  primaryBlue: '#3B82F6',
  primaryYellow: '#F59E0B',
  secondary: '#10B981',
  accent: '#F59E0B',
  muted: '#F3F4F6',
  border: '#E5E7EB',
  primaryTint: '#EFF6FF',
  secondaryTint: '#ECFDF5',
  accentTint: '#FFFBEB',
  yellowLight: '#FFFBEB',
  error: '#EF4444',
  inverse: '#111827',
  onInverse: '#FFFFFF',
} as const;

export const BauhausDarkColors = {
  background: '#111827',
  foreground: '#F9FAFB',
  white: '#FFFFFF',
  surface: '#1F2937',
  surfaceElevated: '#374151',
  onSurface: '#F9FAFB',
  primary: '#3B82F6',
  primaryHover: '#2563EB',
  primaryRed: '#F87171',
  primaryBlue: '#3B82F6',
  primaryYellow: '#FBBF24',
  secondary: '#34D399',
  accent: '#FBBF24',
  muted: '#374151',
  border: '#4B5563',
  primaryTint: '#1E3A5F',
  secondaryTint: '#064E3B',
  accentTint: '#78350F',
  yellowLight: '#78350F',
  error: '#F87171',
  inverse: '#F9FAFB',
  onInverse: '#111827',
} as const;

export const BauhausSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 48,
} as const;

export const BauhausRadius = {
  none: 0,
  sm: 6,
  md: 8,
  card: 8,
  icon: 8,
  button: 8,
  input: 6,
  full: 9999,
} as const;

export type BauhausAccent = 'red' | 'blue' | 'yellow';

export function getAccentColor(accent: BauhausAccent, isDark = false): string {
  const palette = isDark ? BauhausDarkColors : BauhausColors;
  switch (accent) {
    case 'red':
      return palette.error;
    case 'blue':
      return palette.primaryBlue;
    case 'yellow':
      return palette.accent;
  }
}

export function getCardTint(index: number, isDark = false): string {
  const palette = isDark ? BauhausDarkColors : BauhausColors;
  const tints = [palette.primaryTint, palette.secondaryTint, palette.accentTint];
  return tints[index % 3];
}

export const ACCENT_ROTATION: BauhausAccent[] = ['red', 'blue', 'yellow'];
