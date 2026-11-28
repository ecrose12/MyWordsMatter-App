// "My Account" (Menu → Account → My Account), like mywordsmatter.app/account:
// who is signed in, a Sign Out button, the family's paired devices, and
// Delete My Account (required by the App Store).

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Field, FormPage, Message, Paragraph, PrimaryButton, SecondaryButton } from '@/components/form';
import { Fonts } from '@/constants/colors';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme';
import { apiJson } from '@/lib/api';

type Device = { id: string; deviceName: string; lastSeenAt: string | null };

export default function AccountScreen() {
  const { colors } = useTheme();
  const { mode, loading, email, logOut, deleteAccount, familyType } = useAuth();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState('');
  const [deleteStep, setDeleteStep] = useState<'idle' | 'confirm' | 'deleting'>('idle');
  const [deleteText, setDeleteText] = useState('');
  const [deleteError, setDeleteError] = useState('');

  async function confirmDelete() {
    setDeleteError('');
    setDeleteStep('deleting');
    try {
      await deleteAccount();
      router.replace('/');
    } catch (e) {
      setDeleteError((e as Error).message || "Couldn't delete your account. Please try again.");
      setDeleteStep('confirm');
    }
  }

  useEffect(() => {
    if (loading) return;
    if (mode !== 'parent') {
      router.replace('/login');
      return;
    }
    apiJson<{ devices: Device[] }>('/api/family/saved-data')
      .then((data) => setDevices(data.devices || []))
      .catch((e: Error) => {
        setDevices([]);
        setError(e.message);
      });
  }, [loading, mode]);

  if (loading || mode !== 'parent') return null;

  const signOutLabel =
    familyType === 'school' ? 'Exit Teacher Mode' : familyType === 'family' ? 'Exit Parent/Caregiver Mode' : 'Sign Out';

  return (
    <FormPage title="My Account">
      <Text style={[styles.h2, { color: colors.text }]} accessibilityRole="header">
        Signed in as
      </Text>
      <Paragraph>{email ?? '…'}</Paragraph>
      <PrimaryButton
        label={signOutLabel}
        onPress={async () => {
          await logOut();
          router.replace('/');
        }}
      />

      <Text style={[styles.h2, styles.spaced, { color: colors.text }]} accessibilityRole="header">
        Paired Devices
      </Text>
      {devices === null ? (
        <Paragraph>Loading…</Paragraph>
      ) : devices.length === 0 ? (
        <Paragraph>No devices paired yet.</Paragraph>
      ) : (
        devices.map((device) => (
          <View key={device.id} style={[styles.device, { borderColor: colors.borderSubtle }]}>
            <Text style={[styles.deviceName, { color: colors.text }]}>{device.deviceName}</Text>
            {device.lastSeenAt && (
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                Last active {new Date(device.lastSeenAt).toLocaleDateString()}
              </Text>
            )}
          </View>
        ))
      )}
      {error ? <Message kind="error" text={error} /> : null}

      <Text style={[styles.h2, styles.spaced, { color: colors.text }]} accessibilityRole="header">
        Delete My Account
      </Text>
      <Paragraph>
        This permanently deletes your login. If no other parent, caregiver or teacher shares your account, it also
        deletes your saved schedules, emergency information and paired devices. This can&apos;t be undone.
      </Paragraph>
      {deleteStep === 'idle' ? (
        <SecondaryButton label="Delete My Account" onPress={() => setDeleteStep('confirm')} />
      ) : (
        <>
          <Field
            label="Type DELETE to confirm"
            value={deleteText}
            onChangeText={setDeleteText}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          {deleteError ? <Message kind="error" text={deleteError} /> : null}
          <Pressable
            onPress={confirmDelete}
            disabled={deleteText.trim().toUpperCase() !== 'DELETE' || deleteStep === 'deleting'}
            accessibilityRole="button"
            accessibilityState={{ disabled: deleteText.trim().toUpperCase() !== 'DELETE' }}
            style={[
              styles.deleteButton,
              {
                backgroundColor: colors.error,
                opacity: deleteText.trim().toUpperCase() !== 'DELETE' || deleteStep === 'deleting' ? 0.5 : 1,
              },
            ]}>
            <Text style={[styles.deleteText, { color: colors.bg }]}>
              {deleteStep === 'deleting' ? 'Deleting…' : 'Permanently Delete My Account'}
            </Text>
          </Pressable>
          <SecondaryButton
            label="Cancel"
            onPress={() => {
              setDeleteStep('idle');
              setDeleteText('');
              setDeleteError('');
            }}
          />
        </>
      )}
    </FormPage>
  );
}

const styles = StyleSheet.create({
  h2: { fontFamily: Fonts.extraBold, fontSize: 18, marginBottom: 6 },
  spaced: { marginTop: 24 },
  device: { borderWidth: 2, borderRadius: 10, padding: 12, marginBottom: 8 },
  deviceName: { fontFamily: Fonts.semiBold, fontSize: 16 },
  meta: { fontFamily: Fonts.regular, fontSize: 14, marginTop: 2 },
  deleteButton: {
    minHeight: 52,
    borderRadius: 10,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  deleteText: { fontFamily: Fonts.bold, fontSize: 16, textAlign: 'center' },
});
