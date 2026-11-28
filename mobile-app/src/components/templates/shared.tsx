// Pieces shared by the template screens: the outlined card around the
// screen, the spoken-sentence bar, and the Clear button. Same look as the website.

import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SpeakButton } from '@/components/speak-button';
import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';

export function TemplateCard({ title, maxWidth, children }: { title: string; maxWidth: number; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { maxWidth, borderColor: colors.border, backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

// The line under the boxes showing what will be said, with a Speak button.
export function SentenceBar({ sentence }: { sentence: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.sentenceBar, { borderTopColor: colors.border }]}>
      <Text style={[styles.sentence, { color: colors.text }]}>{sentence}</Text>
      <SpeakButton text={sentence} />
    </View>
  );
}

export function OutlineButton({
  label,
  onPress,
  disabled,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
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
        styles.button,
        {
          borderColor: disabled ? colors.borderSubtle : colors.border,
          backgroundColor: pressed ? colors.bgAccent : colors.bg,
        },
      ]}>
      <Text style={[styles.buttonText, { color: disabled ? colors.textMuted : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderWidth: 4,
    borderRadius: 16,
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  title: {
    fontFamily: Fonts.extraBold,
    fontSize: 28,
    letterSpacing: 0.5,
    textAlign: 'center',
    marginBottom: 32,
  },
  sentenceBar: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  sentence: {
    fontFamily: Fonts.semiBold,
    fontSize: 20,
    textAlign: 'center',
    flexShrink: 1,
  },
  button: {
    alignSelf: 'center',
    marginTop: 24,
    minHeight: 44,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderRadius: 8,
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
  },
});
