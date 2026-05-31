import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BauhausText } from './bauhaus/BauhausText';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../theme/tokens';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
}

export function EmptyState({ title, message, icon = 'web' }: EmptyStateProps) {
  const { colors } = useBauhausTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: colors.primaryTint,
            borderRadius: BauhausRadius.card,
          },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: BauhausColors.primary }]}>
          <MaterialCommunityIcons name={icon} size={36} color={BauhausColors.white} />
        </View>
        <BauhausText variant="heading" style={styles.title}>
          {title}
        </BauhausText>
        <BauhausText variant="body" style={styles.message}>
          {message}
        </BauhausText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  card: {
    padding: 28,
    alignItems: 'center',
    maxWidth: 320,
    width: '100%',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    textAlign: 'center',
    opacity: 0.85,
  },
});
