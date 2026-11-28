// "Pair This Device" — for a child's or student's phone. Same wording as the
// website. A parent or teacher gets a 6-digit code from their own Settings
// (Pair a New Device) and enters it here. No email or login is needed for the child.

import { router } from 'expo-router';
import { useState } from 'react';

import { Field, FormPage, LinkButton, Message, Paragraph, PrimaryButton } from '@/components/form';
import { useAuth } from '@/context/auth';

export default function PairScreen() {
  const { redeemPairingCode } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    if (code.length !== 6) {
      setError("Enter the 6-digit code shown on the parent's device.");
      return;
    }
    setError('');
    setBusy(true);
    try {
      await redeemPairingCode(code);
      setDone(true);
    } catch (e) {
      const message = (e as Error).message;
      setError(
        message === 'Network request failed'
          ? "Couldn't reach the server. Check your connection and try again."
          : message || "That code didn't work. Check it and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <FormPage title="Device paired!">
        <Paragraph>This device is now linked to the family account.</Paragraph>
        <PrimaryButton label="Go to Home" onPress={() => router.replace('/')} />
      </FormPage>
    );
  }

  return (
    <FormPage title="Pair This Device">
      <Paragraph>
        On the parent&apos;s device, go to Settings and select Pair a New Device to get a code. Enter that code below.
      </Paragraph>
      <Field
        label="6-digit code"
        value={code}
        onChangeText={(t) => {
          setCode(t.replace(/\D/g, '').slice(0, 6));
          if (error) setError('');
        }}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        editable={!busy}
        style={{ fontSize: 28, letterSpacing: 8, textAlign: 'center' }}
      />
      {error ? <Message kind="error" text={error} /> : null}
      <PrimaryButton label={busy ? 'Pairing…' : 'Pair Device'} onPress={submit} disabled={busy || code.length !== 6} />
      <Paragraph>No code handy? A parent can also sign in directly on this device instead of pairing.</Paragraph>
      <LinkButton label="Skip for now" onPress={() => router.back()} />
    </FormPage>
  );
}
