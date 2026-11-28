// A small square button (arrows and ×) used to move or remove rows and words.

import { Pressable, StyleSheet, Text } from 'react-native';

import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';

export function SmallButton({
  label,
  accessibilityLabel,
  disabled,
  onPress,
}: {
  label: string;
  accessibilityLabel: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.small,
        {
          borderColor: disabled ? colors.borderSubtle : colors.border,
          backgroundColor: pressed ? colors.bgAccent : colors.bg,
        },
      ]}>
      <Text style={[styles.smallText, { color: disabled ? colors.textMuted : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  small: {
    width: 44,
    height: 44,
    borderWidth: 2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallText: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    lineHeight: 24,
  },
});
