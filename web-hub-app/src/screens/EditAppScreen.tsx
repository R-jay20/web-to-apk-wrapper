import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppForm, AppFormValues } from '../components/AppForm';
import { BauhausScreenHeader } from '../components/bauhaus/BauhausScreenHeader';
import { useAppsContext } from '../context/AppsContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditApp'>;

export function EditAppScreen({ navigation, route }: Props) {
  const { app } = route.params;
  const { colors } = useBauhausTheme();
  const { updateApp } = useAppsContext();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: AppFormValues) => {
    setLoading(true);
    try {
      await updateApp(
        app.id,
        { name: values.name, url: values.url, category: values.category },
        values.iconUri !== app.icon ? values.iconUri : undefined,
      );
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BauhausScreenHeader title="Edit Web App" onBackPress={() => navigation.goBack()} accent="yellow" />
      <AppForm
        initial={app}
        initialIconUri={app.icon}
        submitLabel="Save Changes"
        onSubmit={handleSubmit}
        loading={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
