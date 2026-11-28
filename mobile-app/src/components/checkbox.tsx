// A big, easy-to-tap checkbox for checking off tasks and chores.

import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/context/theme';

export function Checkbox({
  checked,
  onChange,
  accessibilityLabel,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  accessibilityLabel: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={() => onChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={[
        styles.box,
        { borderColor: colors.border, backgroundColor: checked ? colors.buttonPrimaryBg : colors.bg },
      ]}>
      {checked && <Text style={[styles.tick, { color: colors.buttonPrimaryText }]}>✓</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 44,
    height: 44,
    borderWidth: 3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    fontSize: 26,
    fontWeight: '900',
    lineHeight: 30,
  },
});
