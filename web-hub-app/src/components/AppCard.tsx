import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppIconAvatar } from './AppIconAvatar';
import { BauhausText } from './bauhaus/BauhausText';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius, BauhausSpacing, getCardTint } from '../theme/tokens';
import { WebApp } from '../types/WebApp';

interface AppCardProps {
  app: WebApp;
  width: number;
  index: number;
  onPress: () => void;
  onLongPress: () => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AppCard({ app, width, index, onPress, onLongPress, style }: AppCardProps) {
  const { colors, isDark } = useBauhausTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardBg = getCardTint(index, isDark);

  return (
    <AnimatedPressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        scale.value = withTiming(1.02, { duration: 200 });
      }}
      onPressOut={() => {
        scale.value = withTiming(1, { duration: 200 });
      }}
      style={[{ width }, style, animatedStyle]}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: cardBg,
            borderRadius: BauhausRadius.card,
          },
        ]}
      >
        <View style={styles.iconWrap}>
          <AppIconAvatar icon={app.icon} size={52} borderRadius={BauhausRadius.icon} />
          {app.favorite ? (
            <View style={[styles.starBadge, { backgroundColor: BauhausColors.accent }]}>
              <MaterialCommunityIcons name="star" size={10} color={BauhausColors.white} />
            </View>
          ) : null}
        </View>

        <BauhausText variant="subheading" numberOfLines={2} style={styles.name}>
          {app.name}
        </BauhausText>

        {app.category ? (
          <BauhausText variant="label" numberOfLines={1} style={[styles.category, { color: colors.foreground }]}>
            {app.category}
          </BauhausText>
        ) : null}
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: BauhausSpacing.xl,
    paddingHorizontal: BauhausSpacing.md,
    minHeight: 136,
    alignItems: 'center',
    gap: BauhausSpacing.sm,
  },
  iconWrap: {
    position: 'relative',
  },
  starBadge: {
    position: 'absolute',
    top: -6,
    right: -8,
    width: 18,
    height: 18,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 18,
    textTransform: 'none',
  },
  category: {
    opacity: 0.7,
    fontSize: 10,
  },
});
