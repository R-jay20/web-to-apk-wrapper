import { useWindowDimensions } from 'react-native';
import { useThemeContext } from '../context/ThemeContext';
import { BauhausColors, BauhausDarkColors } from '../theme/tokens';
import { getBorderWidth, getInputBorderWidth } from '../theme/shadows';

export function useBauhausTheme() {
  const { isDark } = useThemeContext();
  const { width } = useWindowDimensions();
  const colors = isDark ? BauhausDarkColors : BauhausColors;
  const borderWidth = getBorderWidth(width >= 600);
  const inputBorderWidth = getInputBorderWidth();
  const isWide = width >= 600;

  return {
    isDark,
    colors,
    borderWidth,
    inputBorderWidth,
    isWide,
    width,
  };
}
