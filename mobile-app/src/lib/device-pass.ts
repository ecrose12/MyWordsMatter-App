// The pairing pass for a child's or student's phone.
// After a pairing code is entered, the website's server hands back a pass that
// links this phone to the family (or school). It is kept in the phone's secure
// storage (Keychain on iPhone, Keystore on Android), not in ordinary storage.

import * as SecureStore from 'expo-secure-store';

const KEY = 'device_token'; // same name as the website's cookie

export async function loadDevicePass(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}

export async function saveDevicePass(pass: string) {
  await SecureStore.setItemAsync(KEY, pass);
}

export async function clearDevicePass() {
  await SecureStore.deleteItemAsync(KEY).catch(() => {});
}
