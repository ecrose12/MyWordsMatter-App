// "Log In" — same wording and steps as mywordsmatter.app/login.
// Uses the same accounts as the website. "Forgot password?" emails a link
// that opens the website's reset page.

import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { Field, FormPage, LinkButton, Message, PasswordInput, PrimaryButton } from '@/components/form';
import { useAuth } from '@/context/auth';

export default function LoginScreen() {
  const { logIn, sendPasswordReset, mode, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetStatus, setResetStatus] = useState<'' | 'sending' | 'sent' | 'error'>('');

  // Once logged in, go to Home (same as the website).
  useEffect(() => {
    if (!loading && mode === 'parent') router.replace('/');
  }, [loading, mode]);

  async function submit() {
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await logIn(email, password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email.trim()) {
      setError('Enter your email above first, then tap "Forgot password?"');
      return;
    }
    setError('');
    setResetStatus('sending');
    try {
      await sendPasswordReset(email);
      setResetStatus('sent');
    } catch {
      setResetStatus('error');
    }
  }

  return (
    <FormPage title="Log In">
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
      />
      <PasswordInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
        returnKeyType="go"
      />
      {error ? <Message kind="error" text={error} /> : null}
      <PrimaryButton label={busy ? 'Logging in…' : 'Log In'} onPress={submit} disabled={busy} />
      <LinkButton label={resetStatus === 'sending' ? 'Sending…' : 'Forgot password?'} onPress={forgot} />
      {resetStatus === 'sent' && <Message kind="status" text="Check your email for a link to reset your password." />}
      {resetStatus === 'error' && <Message kind="error" text="Couldn't send the reset email. Please try again." />}
      <LinkButton label="Don't have an account? Sign Up" onPress={() => router.replace('/signup')} />
    </FormPage>
  );
}
