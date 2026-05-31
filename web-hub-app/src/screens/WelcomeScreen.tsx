import React, { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppForm, AppFormValues } from '../components/AppForm';
import { BauhausText } from '../components/bauhaus/BauhausText';
import { GeometricLogo } from '../components/bauhaus/GeometricLogo';
import { useAppsContext } from '../context/AppsContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { responsiveDisplay } from '../theme/typography';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

export function WelcomeScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const { colors } = useBauhausTheme();
  const { addApp } = useAppsContext();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: AppFormValues) => {
    setLoading(true);
    try {
      await addApp(
        { name: values.name, url: values.url, category: values.category, icon: null },
        values.iconUri,
      );
      navigation.replace('OnboardingLock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.heroPanel, { backgroundColor: BauhausColors.primary }]}>
        <GeometricLogo size={56} />
        <BauhausText variant="display" style={[responsiveDisplay(width), styles.heroTitle, { color: BauhausColors.white }]}>
          Web Hub
        </BauhausText>
        <BauhausText variant="body" style={{ color: BauhausColors.white, textAlign: 'center', opacity: 0.9 }}>
          Turn any website into an app-like experience. Create your first shortcut.
        </BauhausText>
      </View>

      <View style={[styles.formCard, { backgroundColor: colors.primaryTint, borderRadius: BauhausRadius.card, margin: 16, marginTop: -12 }]}>
          <BauhausText variant="subheading" style={styles.formTitle}>
            First App
          </BauhausText>
          <AppForm submitLabel="Save App" onSubmit={handleSubmit} loading={loading} />
        </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 32 },
  heroPanel: {
    padding: 24,
    paddingTop: 48,
    alignItems: 'center',
    gap: 12,
  },
  heroTitle: {
    textAlign: 'center',
    color: '#fff',
  },
  formWrap: {
    margin: 16,
    marginTop: -20,
  },
  formCard: {
    paddingTop: 8,
  },
  formTitle: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
});
