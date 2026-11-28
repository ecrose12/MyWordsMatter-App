// "Create Account" — same steps and wording as mywordsmatter.app/signup:
//   1. Personal / Family Use, or School / Educational Use
//   2. Individual User or Parent/Caregiver User (or School Employee / Administrator)
//   3. Email, password, and an optional invite code to join an existing account
// Accounts made here work on the website too.

import { router } from 'expo-router';
import { useState } from 'react';

import {
  Field,
  FormPage,
  LinkButton,
  Message,
  Paragraph,
  PasswordInput,
  PrimaryButton,
  SecondaryButton,
} from '@/components/form';
import { AccountType, useAuth } from '@/context/auth';

type Step = 'choose' | 'personal' | 'school' | 'form' | 'success' | 'failure';

const MIN_PASSWORD = 8; // same as the website

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [step, setStep] = useState<Step>('choose');
  const [type, setType] = useState<AccountType>('individual');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function choose(next: AccountType) {
    setType(next);
    setError('');
    setStep('form');
  }

  async function submit() {
    setError('');
    if (!email.trim()) return setError('Enter your email.');
    if (password.length < MIN_PASSWORD) return setError(`Your password needs at least ${MIN_PASSWORD} characters.`);
    setBusy(true);
    try {
      await signUp(email, password, type, inviteCode);
      setStep('success');
    } catch (e) {
      setError((e as Error).message);
      setStep('failure');
    } finally {
      setBusy(false);
    }
  }

  if (step === 'choose') {
    return (
      <FormPage title="Create Account">
        <Paragraph>Who is this account for?</Paragraph>
        <SecondaryButton label="Personal / Family Use" onPress={() => setStep('personal')} />
        <SecondaryButton label="School / Educational Use" onPress={() => setStep('school')} />
        <LinkButton label="Already have an account? Log In" onPress={() => router.replace('/login')} />
      </FormPage>
    );
  }

  if (step === 'personal') {
    return (
      <FormPage title="Personal / Family Use">
        <Paragraph>What kind of account is this?</Paragraph>
        <SecondaryButton label="Individual User" onPress={() => choose('individual')} />
        <SecondaryButton label="Parent/Caregiver User" onPress={() => choose('family')} />
        <LinkButton label="← Back" onPress={() => setStep('choose')} />
      </FormPage>
    );
  }

  if (step === 'school') {
    return (
      <FormPage title="School / Educational Use">
        <Paragraph>Create your School Employee/Administrator account below.</Paragraph>
        <SecondaryButton label="School Employee / Administrator" onPress={() => choose('school')} />
        <LinkButton label="← Back" onPress={() => setStep('choose')} />
      </FormPage>
    );
  }

  if (step === 'form') {
    const heading =
      type === 'individual' ? 'Individual User' : type === 'school' ? 'School Employee / Administrator' : 'Parent/Caregiver User';
    return (
      <FormPage title={heading}>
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
          autoComplete="new-password"
          textContentType="newPassword"
        />
        {(type === 'family' || type === 'school') && (
          <Field
            label={`Invite code (optional — only if joining an existing ${type === 'school' ? 'school' : 'family'} account)`}
            value={inviteCode}
            onChangeText={(t) => setInviteCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
          />
        )}
        {error ? <Message kind="error" text={error} /> : null}
        <PrimaryButton label={busy ? 'Creating account…' : 'Sign Up'} onPress={submit} disabled={busy} />
        <LinkButton label="← Back" onPress={() => setStep(type === 'school' ? 'school' : 'personal')} />
      </FormPage>
    );
  }

  if (step === 'success') {
    return (
      <FormPage title="Account created successfully!">
        <Paragraph>You're logged in and ready to go.</Paragraph>
        <PrimaryButton label="Go to Home" onPress={() => router.replace('/')} />
      </FormPage>
    );
  }

  return (
    <FormPage title="Account creation failed.">
      {error ? <Message kind="error" text={error} /> : null}
      <Paragraph>Please try again, or contact My Words Matter user support.</Paragraph>
      <PrimaryButton label="Try Again" onPress={() => setStep('choose')} />
      <LinkButton label="Contact Support" onPress={() => router.replace('/support')} />
    </FormPage>
  );
}
