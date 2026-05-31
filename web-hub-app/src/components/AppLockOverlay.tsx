import React, { useEffect } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { PinInput } from '../components/PinInput';
import { BauhausButton } from '../components/bauhaus/BauhausButton';
import { GeometricLogo } from '../components/bauhaus/GeometricLogo';
import { useSecurityContext } from '../context/SecurityContext';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors } from '../theme/tokens';

export function AppLockOverlay() {
  const { colors, borderWidth } = useBauhausTheme();
  const {
    isLocked,
    appLockEnabled,
    verifyAndUnlock,
    unlockWithBiometrics,
    biometricsEnabled,
    biometricsAvailable,
  } = useSecurityContext();
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    if (!isLocked || !appLockEnabled) return;
    if (biometricsEnabled && biometricsAvailable) {
      unlockWithBiometrics();
    }
  }, [isLocked, appLockEnabled, biometricsEnabled, biometricsAvailable, unlockWithBiometrics]);

  useEffect(() => {
    if (!isLocked || !appLockEnabled) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [isLocked, appLockEnabled]);

  if (!isLocked || !appLockEnabled) return null;

  const handlePin = async (pin: string) => {
    const valid = await verifyAndUnlock(pin);
    if (!valid) setError('Incorrect PIN. Try again.');
  };

  return (
    <View style={[styles.overlay, { backgroundColor: colors.background }]}>
      <View style={[styles.hero, { backgroundColor: BauhausColors.primary }]}>
        <GeometricLogo size={44} />
      </View>
      <PinInput
        title="Web Hub Locked"
        subtitle="Enter your 4-digit PIN to continue"
        onComplete={handlePin}
        error={error}
        onClearError={() => setError(null)}
      />
      {biometricsEnabled && biometricsAvailable ? (
        <BauhausButton label="Use biometrics" variant="outline" onPress={() => unlockWithBiometrics()} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 20,
  },
});
