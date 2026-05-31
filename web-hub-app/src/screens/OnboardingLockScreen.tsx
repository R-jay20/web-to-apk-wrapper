import React, { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PinInput } from '../components/PinInput';
import { BauhausButton } from '../components/bauhaus/BauhausButton';
import { BauhausText } from '../components/bauhaus/BauhausText';
import { useSecurityContext } from '../context/SecurityContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors, BauhausRadius } from '../theme/tokens';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'OnboardingLock'>;
type Step = 'intro' | 'pin' | 'confirm';

export function OnboardingLockScreen({ navigation }: Props) {
  const { colors, borderWidth } = useBauhausTheme();
  const { completeOnboardingLock, skipOnboardingLock, biometricsAvailable } = useSecurityContext();
  const [step, setStep] = useState<Step>('intro');
  const [pin, setPin] = useState('');
  const [useBiometrics, setUseBiometrics] = useState(biometricsAvailable);
  const [error, setError] = useState<string | null>(null);

  const finish = async (confirmedPin: string) => {
    await completeOnboardingLock(confirmedPin, useBiometrics);
    navigation.replace('Dashboard');
  };

  const handleSkip = async () => {
    await skipOnboardingLock();
    navigation.replace('Dashboard');
  };

  if (step === 'intro') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.hero, { backgroundColor: BauhausColors.primary }]}>
          <BauhausText variant="heading" color={BauhausColors.white} style={styles.title}>
            Secure Your Apps
          </BauhausText>
          <BauhausText variant="body" color={BauhausColors.white} style={styles.subtitle}>
            Optionally set a 4-digit PIN and enable biometrics to protect Web Hub.
          </BauhausText>
        </View>
        <View style={styles.body}>
          {biometricsAvailable ? (
              <View style={[styles.switchRow, { backgroundColor: colors.muted, borderRadius: BauhausRadius.md }]}>
                <BauhausText variant="subheading">Enable biometrics</BauhausText>
                <Switch value={useBiometrics} onValueChange={setUseBiometrics} />
              </View>
          ) : null}
          <BauhausButton label="Set Up PIN" variant="blue" onPress={() => setStep('pin')} style={styles.button} />
          <BauhausButton label="Skip for now" variant="ghost" onPress={handleSkip} />
        </View>
      </View>
    );
  }

  if (step === 'pin') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <PinInput
          title="Create PIN"
          subtitle="Choose a 4-digit PIN"
          onComplete={(value) => {
            setPin(value);
            setStep('confirm');
            setError(null);
          }}
        />
        <BauhausButton label="Back" variant="ghost" onPress={() => setStep('intro')} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <PinInput
        title="Confirm PIN"
        subtitle="Re-enter your PIN"
        onComplete={async (value) => {
          if (value !== pin) {
            setError('PINs do not match.');
            return;
          }
          await finish(value);
        }}
        error={error}
        onClearError={() => setError(null)}
      />
      <BauhausButton label="Back" variant="ghost" onPress={() => setStep('pin')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { padding: 24, paddingTop: 48 },
  title: { textAlign: 'center', marginBottom: 12 },
  subtitle: { textAlign: 'center', opacity: 0.9 },
  body: { flex: 1, padding: 24, justifyContent: 'center', gap: 8 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 16,
  },
  button: { marginBottom: 8 },
});
