import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AppIconAvatar } from './AppIconAvatar';
import { VectorIconPickerModal } from './VectorIconPickerModal';
import { BauhausButton } from './bauhaus/BauhausButton';
import { BauhausText } from './bauhaus/BauhausText';

interface IconPickerProps {
  value: string | null;
  onChange: (uri: string | null) => void;
  label?: string;
}

export function IconPicker({ value, onChange, label = 'App Icon (optional)' }: IconPickerProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      onChange(result.assets[0].uri);
    }
  };

  const clearIcon = () => {
    onChange(null);
  };

  return (
    <View style={styles.container}>
      <BauhausText variant="label">{label}</BauhausText>
      <View style={styles.row}>
        <AppIconAvatar icon={value} size={72} />
        <View style={styles.actions}>
          <BauhausButton label="Choose Icon" variant="blue" onPress={() => setModalVisible(true)} />
          <BauhausButton label="From Gallery" variant="outline" onPress={pickImage} />
          {value ? (
            <BauhausButton label="Remove" variant="ghost" onPress={clearIcon} />
          ) : null}
        </View>
      </View>

      <VectorIconPickerModal
        visible={modalVisible}
        currentValue={value}
        onDismiss={() => setModalVisible(false)}
        onSelect={onChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  actions: {
    flex: 1,
    gap: 8,
  },
});
