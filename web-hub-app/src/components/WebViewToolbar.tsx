import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useBauhausTheme } from '../hooks/useBauhausTheme';
import { BauhausColors } from '../theme/tokens';

interface WebViewToolbarProps {
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onRefresh: () => void;
  onHome: () => void;
  onAttach?: () => void;
}

function ToolbarButton({
  icon,
  onPress,
  disabled,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors, borderWidth } = useBauhausTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        {
          borderWidth,
          borderColor: colors.border,
          backgroundColor: disabled ? colors.muted : BauhausColors.white,
          opacity: disabled ? 0.4 : 1,
        },
      ]}
    >
      <MaterialCommunityIcons name={icon} size={22} color={colors.foreground} />
    </Pressable>
  );
}

export function WebViewToolbar({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onRefresh,
  onHome,
  onAttach,
}: WebViewToolbarProps) {
  const { colors, borderWidth } = useBauhausTheme();

  return (
    <View
      style={[
        styles.toolbar,
        {
          backgroundColor: BauhausColors.primaryYellow,
          borderTopWidth: borderWidth,
          borderTopColor: colors.border,
        },
      ]}
    >
      <ToolbarButton icon="arrow-left" onPress={onBack} disabled={!canGoBack} />
      <ToolbarButton icon="arrow-right" onPress={onForward} disabled={!canGoForward} />
      <ToolbarButton icon="refresh" onPress={onRefresh} />
      <ToolbarButton icon="home" onPress={onHome} />
      {onAttach ? <ToolbarButton icon="paperclip" onPress={onAttach} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  btn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
