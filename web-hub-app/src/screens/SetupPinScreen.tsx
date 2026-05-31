import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PinInput } from '../components/PinInput';
import { BauhausScreenHeader } from '../components/bauhaus/BauhausScreenHeader';
import { BauhausButton } from '../components/bauhaus/BauhausButton';
import { useSecurityContext } from '../context/SecurityContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SetupPin'>;
type Step = 'current' | 'new' | 'confirm';

export function SetupPinScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const { colors } = useBauhausTheme();
  const { enableAppLock, changePin, verifyPin } = useSecurityContext();
  const [step, setStep] = useState<Step>(mode === 'change' ? 'current' : 'new');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleConfirmPin = async (pin: string) => {
    if (pin !== newPin) {
      setError('PINs do not match.');
      return;
    }
    if (mode === 'change') {
      const success = await changePin(currentPin, pin);
      if (!success) {
        setError('Could not change PIN.');
        return;
      }
    } else {
      await enableAppLock(pin);
    }
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <BauhausScreenHeader
        title={mode === 'change' ? 'Change PIN' : 'Set Up PIN'}
        onBackPress={() => navigation.goBack()}
        accent="yellow"
      />

      {step === 'current' ? (
        <PinInput
          title="Current PIN"
          onComplete={async (pin) => {
            const valid = await verifyPin(pin);
            if (!valid) {
              setError('Incorrect PIN.');
              return;
            }
            setCurrentPin(pin);
            setStep('new');
            setError(null);
          }}
          error={error}
          onClearError={() => setError(null)}
        />
      ) : null}

      {step === 'new' ? (
        <>
          <PinInput title="New PIN" subtitle="Enter a 4-digit PIN" onComplete={(pin) => { setNewPin(pin); setStep('confirm'); }} />
          <BauhausButton label="Back" variant="ghost" onPress={() => setStep(mode === 'change' ? 'current' : 'new')} />
        </>
      ) : null}

      {step === 'confirm' ? (
        <>
          <PinInput title="Confirm PIN" onComplete={handleConfirmPin} error={error} onClearError={() => setError(null)} />
          <BauhausButton label="Back" variant="ghost" onPress={() => setStep('new')} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
