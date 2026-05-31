import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { BauhausColors } from '../theme/tokens';

export function LoadingOverlay() {
  return (
    <View style={[styles.overlay, { backgroundColor: `${BauhausColors.background}CC` }]}>
      <ActivityIndicator size="large" color={BauhausColors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
