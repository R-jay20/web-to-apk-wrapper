import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BauhausText } from './bauhaus/BauhausText';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { typography } from '../theme/typography';

interface PinInputProps {
  title?: string;
  subtitle?: string;
  onComplete: (pin: string) => void;
  error?: string | null;
  onClearError?: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;

export function PinInput({
  title = 'Enter PIN',
  subtitle,
  onComplete,
  error,
  onClearError,
}: PinInputProps) {
  const { colors } = useBauhausTheme();
  const [pin, setPin] = useState('');

  const handleKey = (key: string) => {
    onClearError?.();
    if (key === 'del') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }
    if (!key || pin.length >= 4) return;
    const next = pin + key;
    setPin(next);
    if (next.length === 4) {
      onComplete(next);
      setPin('');
    }
  };

  return (
    <View style={styles.container}>
      <BauhausText variant="heading" style={styles.title}>
        {title}
      </BauhausText>
      {subtitle ? (
        <BauhausText variant="body" style={styles.subtitle}>
          {subtitle}
        </BauhausText>
      ) : null}

      <View style={styles.dots}>
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: i < pin.length ? BauhausColors.primary : colors.muted,
                borderRadius: BauhausRadius.full,
              },
            ]}
          />
        ))}
      </View>

      {error ? (
        <BauhausText variant="bodySmall" color={BauhausColors.error} style={styles.error}>
          {error}
        </BauhausText>
      ) : null}

      <View style={styles.keypad}>
        {KEYS.map((key, index) => (
          <View key={`${key}-${index}`} style={styles.keyWrapper}>
            {key ? (
              <Pressable
                onPress={() => handleKey(key)}
                style={({ pressed }) => [
                  styles.key,
                  {
                    backgroundColor: colors.muted,
                    borderRadius: BauhausRadius.md,
                    transform: pressed ? [{ scale: 0.96 }] : [{ scale: 1 }],
                  },
                ]}
              >
                <BauhausText variant="subheading" style={typography.subheading}>
                  {key === 'del' ? '⌫' : key}
                </BauhausText>
              </Pressable>
            ) : (
              <View style={styles.key} />
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    opacity: 0.85,
    marginBottom: 8,
  },
  dots: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: 24,
  },
  dot: {
    width: 14,
    height: 14,
  },
  error: {
    marginBottom: 8,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 280,
    justifyContent: 'center',
  },
  keyWrapper: {
    width: '33.33%',
    padding: 6,
  },
  key: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
