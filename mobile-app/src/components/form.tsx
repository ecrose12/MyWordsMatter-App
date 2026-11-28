// Building blocks for the Log In, Sign Up, pairing and Account screens,
// styled like the website's forms: a page with a title, labelled text boxes,
// a password box with Show/Hide, blue buttons, and messages.

import { ReactNode, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SiteHeader } from '@/components/site-header';
import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';

export function FormPage({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <SiteHeader />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 48 }]}>
          <View style={[styles.card, { borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
              {title}
            </Text>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function Paragraph({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <Text style={[styles.p, { color: colors.textSecondary }]}>{children}</Text>;
}

type FieldProps = TextInputProps & { label: string };

export function Field({ label, style, ...input }: FieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text, borderColor: colors.borderSubtle }, style]}
        {...input}
      />
    </View>
  );
}

// Password box with a Show/Hide button, like the website's PasswordField.
export function PasswordInput({ label, ...input }: FieldProps) {
  const { colors } = useTheme();
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View style={[styles.passwordRow, { borderColor: colors.borderSubtle }]}>
        <TextInput
          accessibilityLabel={label}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          placeholderTextColor={colors.textMuted}
          style={[styles.passwordInput, { color: colors.text }]}
          {...input}
        />
        <Pressable
          onPress={() => setVisible(!visible)}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          style={styles.showButton}>
          <Text style={[styles.showText, { color: colors.accentStrong }]}>{visible ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.buttonPrimaryBg,
          borderColor: colors.buttonPrimaryBg,
          opacity: disabled ? 0.55 : pressed ? 0.85 : 1,
        },
      ]}>
      <Text style={[styles.buttonText, { color: colors.buttonPrimaryText }]}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        { borderColor: colors.border, backgroundColor: pressed ? colors.bgAccent : colors.bg, opacity: disabled ? 0.55 : 1 },
      ]}>
      <Text style={[styles.buttonText, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={styles.linkButton} hitSlop={6}>
      <Text style={[styles.linkText, { color: colors.accentStrong }]}>{label}</Text>
    </Pressable>
  );
}

export function Message({ kind, text }: { kind: 'error' | 'status'; text: string }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityRole={kind === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
      style={[styles.message, { color: kind === 'error' ? colors.error : colors.text }]}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 28, alignItems: 'center' },
  card: { width: '100%', maxWidth: 480, borderWidth: 3, borderRadius: 16, padding: 24, gap: 4 },
  title: { fontFamily: Fonts.extraBold, fontSize: 26, textAlign: 'center', marginBottom: 16 },
  p: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24, marginBottom: 12 },
  field: { marginBottom: 14 },
  label: { fontFamily: Fonts.semiBold, fontSize: 16, marginBottom: 6 },
  input: {
    minHeight: 48,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontFamily: Fonts.regular,
    fontSize: 17,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderWidth: 2, borderRadius: 10 },
  passwordInput: { flex: 1, minHeight: 44, paddingHorizontal: 12, fontFamily: Fonts.regular, fontSize: 17 },
  showButton: { minWidth: 60, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  showText: { fontFamily: Fonts.bold, fontSize: 15 },
  button: {
    minHeight: 52,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  buttonText: { fontFamily: Fonts.bold, fontSize: 16, textAlign: 'center' },
  linkButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'center', marginTop: 4 },
  linkText: { fontFamily: Fonts.semiBold, fontSize: 16, textDecorationLine: 'underline' },
  message: { fontFamily: Fonts.semiBold, fontSize: 16, lineHeight: 24, marginVertical: 8 },
});
