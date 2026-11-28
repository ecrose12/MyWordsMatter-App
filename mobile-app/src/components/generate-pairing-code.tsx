// "Pair a New Device" — for a logged-in parent or teacher. Makes a 6-digit
// code to type into a child's or student's device. Codes expire after
// 10 minutes. Same wording as the website.

import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Field, Message, PrimaryButton, SecondaryButton } from '@/components/form';
import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';
import { apiJson } from '@/lib/api';

const CODE_LIFETIME_SECONDS = 10 * 60;

export function GeneratePairingCode() {
  const { colors } = useTheme();
  const [deviceName, setDeviceName] = useState('');
  const [code, setCode] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  function stopTimer() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }
  useEffect(() => stopTimer, []);

  async function generate() {
    setError('');
    setBusy(true);
    stopTimer();
    try {
      const data = await apiJson<{ code: string }>('/api/pairing/generate', {
        body: { deviceName: deviceName.trim() },
      });
      setCode(data.code);
      setSecondsLeft(CODE_LIFETIME_SECONDS);
      timer.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            stopTimer();
            setCode(null);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (e) {
      setError((e as Error).message || "Couldn't generate a code. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');

  return (
    <View style={styles.box}>
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        Pair a New Device
      </Text>
      <Text style={[styles.p, { color: colors.textSecondary }]}>
        Generate a code and enter it on the device you want to pair. Codes expire after 10 minutes.
      </Text>

      {!code ? (
        <>
          <Field
            label="Name this device (e.g. a student's name) — optional"
            value={deviceName}
            onChangeText={setDeviceName}
            placeholder="e.g. Emma's iPad"
            maxLength={60}
          />
          <PrimaryButton label={busy ? 'Generating…' : 'Generate Code'} onPress={generate} disabled={busy} />
        </>
      ) : (
        <View accessibilityLiveRegion="polite">
          <Text
            style={[styles.code, { color: colors.text }]}
            accessibilityLabel={`Pairing code: ${code.split('').join(' ')}`}
            selectable>
            {code}
          </Text>
          <Text style={[styles.p, { color: colors.textSecondary, textAlign: 'center' }]}>
            Expires in {minutes}:{seconds}
          </Text>
          <SecondaryButton
            label="Generate a new code"
            onPress={() => {
              stopTimer();
              setCode(null);
            }}
          />
        </View>
      )}
      {error ? <Message kind="error" text={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: 16 },
  title: { fontFamily: Fonts.extraBold, fontSize: 18, marginBottom: 8 },
  p: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24, marginBottom: 12 },
  code: { fontFamily: Fonts.black, fontSize: 44, letterSpacing: 10, textAlign: 'center', marginVertical: 8 },
});
