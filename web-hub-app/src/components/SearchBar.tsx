import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausRadius } from '../theme/tokens';
import { typography } from '../theme/typography';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search apps or categories...',
}: SearchBarProps) {
  const { colors, inputBorderWidth } = useBauhausTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: focused ? colors.surface : colors.muted,
            borderWidth: focused ? inputBorderWidth : 0,
            borderColor: colors.primary,
            borderRadius: BauhausRadius.input,
          },
        ]}
      >
        <MaterialCommunityIcons name="magnify" size={22} color={colors.foreground} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={`${colors.foreground}80`}
          style={[typography.body, styles.input, { color: colors.foreground }]}
          autoCorrect={false}
          autoCapitalize="none"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 48,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 0,
    fontSize: 15,
  },
});
