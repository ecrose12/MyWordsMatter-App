// The small speaker button that reads a word out loud (same as the website's 🔊).

import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/context/theme';
import { speakText } from '@/lib/speak';

export function SpeakButton({ text }: { text: string }) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={() => speakText(text)}
      accessibilityRole="button"
      accessibilityLabel={`Speak: ${text}`}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        { borderColor: colors.border, backgroundColor: pressed ? colors.bgAccent : colors.bg },
      ]}>
      <Text style={styles.icon} importantForAccessibility="no">
        🔊
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: 44,
    minHeight: 44,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
});
