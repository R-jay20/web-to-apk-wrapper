import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BauhausColors, BauhausAccent, getAccentColor } from '../../theme/tokens';

interface GeometricLogoProps {
  size?: number;
  isDark?: boolean;
}

export function GeometricLogo({ size = 32, isDark = false }: GeometricLogoProps) {
  const unit = size / 4;
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.circle,
          {
            width: unit * 2.2,
            height: unit * 2.2,
            borderRadius: unit * 1.1,
            backgroundColor: BauhausColors.error,
            top: 0,
            left: 0,
          },
        ]}
      />
      <View
        style={[
          styles.square,
          {
            width: unit * 2,
            height: unit * 2,
            backgroundColor: BauhausColors.primary,
            bottom: 0,
            right: 0,
            transform: [{ rotate: '12deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.triangle,
          {
            borderLeftWidth: unit * 1.1,
            borderRightWidth: unit * 1.1,
            borderBottomWidth: unit * 1.8,
            borderBottomColor: BauhausColors.accent,
            top: size * 0.35,
            left: size * 0.28,
          },
        ]}
      />
    </View>
  );
}

type ShapeType = 'circle' | 'square' | 'triangle';

interface GeometricAccentProps {
  shape: ShapeType;
  color: BauhausAccent;
  size?: number;
  isDark?: boolean;
}

export function GeometricAccent({ shape, color, size = 10, isDark = false }: GeometricAccentProps) {
  const fill = getAccentColor(color, isDark);

  if (shape === 'circle') {
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: fill,
          borderWidth: 0,
          borderColor: 'transparent',
        }}
      />
    );
  }

  if (shape === 'square') {
    return (
      <View
        style={{
          width: size,
          height: size,
          backgroundColor: fill,
          borderWidth: 0,
          borderColor: 'transparent',
        }}
      />
    );
  }

  return (
    <View
      style={{
        width: 0,
        height: 0,
        borderLeftWidth: size / 2,
        borderRightWidth: size / 2,
        borderBottomWidth: size,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderBottomColor: fill,
      }}
    />
  );
}

const shapes: ShapeType[] = ['circle', 'square', 'triangle'];

export function getAccentForIndex(index: number): BauhausAccent {
  const accents: BauhausAccent[] = ['red', 'blue', 'yellow'];
  return accents[index % 3];
}

export function getShapeForIndex(index: number): ShapeType {
  return shapes[index % 3];
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  circle: {
    position: 'absolute',
  },
  square: {
    position: 'absolute',
  },
  triangle: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    backgroundColor: 'transparent',
  },
});
