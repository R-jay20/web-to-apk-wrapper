import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppForm, AppFormValues } from '../components/AppForm';
import { BauhausScreenHeader } from '../components/bauhaus/BauhausScreenHeader';
import { useAppsContext } from '../context/AppsContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddApp'>;

export function AddAppScreen({ navigation }: Props) {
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
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BauhausScreenHeader title="Add Web App" onBackPress={() => navigation.goBack()} accent="blue" />
      <AppForm submitLabel="Save App" onSubmit={handleSubmit} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
