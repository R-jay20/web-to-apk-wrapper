import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { HelperText, Menu, TextInput } from 'react-native-paper';
import { WebApp } from '../types/WebApp';
import { DEFAULT_CATEGORIES } from '../utils/constants';
import { validateAppForm } from '../utils/validation';
import { IconPicker } from './IconPicker';
import { BauhausButton } from './bauhaus/BauhausButton';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausRadius } from '../theme/tokens';
import { typography } from '../theme/typography';

export interface AppFormValues {
  name: string;
  url: string;
  category: string;
  customCategory: string;
  iconUri: string | null;
}

interface AppFormProps {
  initial?: Partial<WebApp>;
  initialIconUri?: string | null;
  submitLabel?: string;
  onSubmit: (values: AppFormValues) => Promise<void>;
  loading?: boolean;
}

export function AppForm({
  initial,
  initialIconUri,
  submitLabel = 'Save App',
  onSubmit,
  loading = false,
}: AppFormProps) {
  const { colors, inputBorderWidth } = useBauhausTheme();
  const [name, setName] = useState(initial?.name ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [category, setCategory] = useState(
    initial?.category && (DEFAULT_CATEGORIES as readonly string[]).includes(initial.category)
      ? initial.category
      : initial?.category
        ? 'Custom'
        : '',
  );
  const [customCategory, setCustomCategory] = useState(
    initial?.category && !(DEFAULT_CATEGORIES as readonly string[]).includes(initial.category)
      ? initial.category
      : '',
  );
  const [iconUri, setIconUri] = useState<string | null>(initialIconUri ?? initial?.icon ?? null);
  const [error, setError] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  const inputTheme = {
    roundness: BauhausRadius.input,
    colors: {
      primary: colors.primary,
      outline: colors.border,
      onSurface: colors.onSurface,
      onSurfaceVariant: colors.onSurface,
      background: colors.muted,
    },
  };

  const handleSubmit = async () => {
    const validationError = validateAppForm(name, url);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    const finalCategory = category === 'Custom' ? customCategory.trim() : category;
    await onSubmit({ name, url, category: finalCategory, customCategory, iconUri });
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextInput
        label="App name *"
        value={name}
        onChangeText={setName}
        mode="outlined"
        theme={inputTheme}
        style={[styles.input, styles.field, { backgroundColor: colors.muted }]}
        outlineStyle={{ borderWidth: inputBorderWidth }}
      />

      <TextInput
        label="Website URL *"
        value={url}
        onChangeText={setUrl}
        mode="outlined"
        theme={inputTheme}
        autoCapitalize="none"
        keyboardType="url"
        style={[styles.input, styles.field, { backgroundColor: colors.muted }]}
        outlineStyle={{ borderWidth: inputBorderWidth }}
        placeholder="https://example.com"
      />

      <View style={styles.categoryRow}>
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <BauhausButton
              label={`Category: ${category || 'None'}`}
              variant="outline"
              onPress={() => setMenuVisible(true)}
            />
          }
        >
          <Menu.Item onPress={() => { setCategory(''); setMenuVisible(false); }} title="None" />
          {DEFAULT_CATEGORIES.map((cat) => (
            <Menu.Item
              key={cat}
              onPress={() => { setCategory(cat); setMenuVisible(false); }}
              title={cat}
            />
          ))}
          <Menu.Item
            onPress={() => { setCategory('Custom'); setMenuVisible(false); }}
            title="Custom"
          />
        </Menu>
      </View>

      {category === 'Custom' && (
        <TextInput
          label="Custom category"
          value={customCategory}
          onChangeText={setCustomCategory}
          mode="outlined"
          theme={inputTheme}
          style={[styles.input, styles.field, { backgroundColor: colors.muted }]}
          outlineStyle={{ borderWidth: inputBorderWidth }}
        />
      )}

      <IconPicker value={iconUri} onChange={setIconUri} />

      {error ? (
        <HelperText type="error" style={[typography.bodySmall, { color: colors.error }]}>
          {error}
        </HelperText>
      ) : null}

      <BauhausButton
        label={submitLabel}
        variant="blue"
        onPress={handleSubmit}
        loading={loading}
        disabled={loading}
        style={styles.submit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 32,
    gap: 4,
  },
  field: {
    marginBottom: 12,
  },
  input: {
    fontFamily: 'Outfit_400Regular',
  },
  categoryRow: {
    marginBottom: 12,
  },
  submit: {
    marginTop: 8,
  },
});
