import { ViewStyle } from 'react-native';

export type ShadowSize = 'sm' | 'md' | 'lg';

/** Flat design: no box shadows */
export function getHardShadow(_size: ShadowSize = 'md', _color?: string): ViewStyle {
  return {
    shadowOpacity: 0,
    elevation: 0,
  };
}

/** Flat design: no default borders; inputs use inputBorderWidth */
export function getBorderWidth(_isWide: boolean): number {
  return 0;
}

export function getInputBorderWidth(): number {
  return 2;
}
