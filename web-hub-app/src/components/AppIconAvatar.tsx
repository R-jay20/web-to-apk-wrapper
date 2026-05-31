import React from 'react';
import { Image, ImageStyle, View, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors } from '../theme/tokens';
import { getVectorIconName, isVectorIcon } from '../utils/iconUtils';

interface AppIconAvatarProps {
  icon: string | null;
  size?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function AppIconAvatar({ icon, size = 52, borderRadius = 8, style }: AppIconAvatarProps) {
  const { colors } = useBauhausTheme();
  const vectorName = icon && isVectorIcon(icon) ? getVectorIconName(icon) : null;
  const iconSize = Math.round(size * 0.5);

  const frameStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius,
    alignItems: 'center',
    justifyContent: 'center',
  };

  if (vectorName) {
    return (
      <View style={[frameStyle, { backgroundColor: BauhausColors.primary }, style]}>
        <MaterialCommunityIcons name={vectorName} size={iconSize} color={BauhausColors.white} />
      </View>
    );
  }

  if (icon) {
    const imageStyle: ImageStyle = {
      width: size,
      height: size,
      borderRadius,
    };
    return <Image source={{ uri: icon }} style={imageStyle} />;
  }

  return (
    <View style={[frameStyle, { backgroundColor: BauhausColors.secondaryTint }, style]}>
      <MaterialCommunityIcons name="web" size={iconSize} color={BauhausColors.primary} />
    </View>
  );
}
