// Who is using the app, worked out the same way as the website's
// ParentModeContext:
//   mode "parent" — someone is logged in (individual, parent/caregiver or teacher)
//   mode "child"  — nobody is logged in. If this phone was paired with a code,
//                   hasFamily is true and it acts as that family's child/student device.
// familyType says which kind of account it is: "individual", "family" or "school".

import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { apiJson } from '@/lib/api';
import { clearDevicePass, loadDevicePass, saveDevicePass } from '@/lib/device-pass';
import { supabase } from '@/lib/supabase';

export type FamilyType = 'individual' | 'family' | 'school' | null;
export type AccountType = 'individual' | 'family' | 'school';

type AuthValue = {
  loading: boolean;
  mode: 'parent' | 'child';
  email: string | null;
  hasFamily: boolean;
  familyType: FamilyType;
  logIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, type: AccountType, inviteCode?: string) => Promise<void>;
  logOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  redeemPairingCode: (code: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

type DeviceStatus = { hasFamily: boolean; isParent: boolean; familyType: FamilyType };
type PairReply = { paired?: boolean; alreadyPaired?: boolean; deviceToken?: string };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [hasFamily, setHasFamily] = useState(false);
  const [familyType, setFamilyType] = useState<FamilyType>(null);

  // Asks the website's server what this phone is linked to.
  const refresh = useCallback(async () => {
    try {
      const status = await apiJson<DeviceStatus>('/api/device/status');
      setHasFamily(!!status.hasFamily);
      setFamilyType(status.familyType ?? null);
    } catch {
      setHasFamily(false);
      setFamilyType(null);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      await refresh();
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      // Same as the website: when a grown-up logs in, this phone is also
      // paired to their family, so it keeps working as a child device after
      // they log out. Runs outside this callback, as Supabase recommends.
      if (event === 'SIGNED_IN' && next) {
        setTimeout(() => {
          autoPair().finally(refresh);
        }, 0);
      } else {
        setTimeout(refresh, 0);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, [refresh]);

  async function logIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error('Incorrect email or password.');
  }

  // Same steps as the website's sign-up form.
  async function signUp(email: string, password: string, type: AccountType, inviteCode?: string) {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) throw new Error(error.message);
    if (!data.session) {
      // Supabase is set to ask people to confirm their email first.
      throw new Error('Check your email to confirm your account, then log in.');
    }
    if ((type === 'family' || type === 'school') && inviteCode?.trim()) {
      await apiJson('/api/account-invite/redeem', { body: { code: inviteCode.trim() } }).catch((e: Error) => {
        throw new Error(e.message || "Couldn't join with that invite code.");
      });
      return;
    }
    await apiJson('/api/family/create', { body: { type } }).catch((e: Error) => {
      throw new Error(e.message || "Couldn't set up your account.");
    });
  }

  async function logOut() {
    await supabase.auth.signOut();
  }

  // Permanently deletes the account on the server, then signs out and
  // forgets this phone's pairing (it may belong to a family that no longer exists).
  async function deleteAccount() {
    await apiJson('/api/account/delete', { body: { confirm: 'DELETE' } });
    await clearDevicePass();
    await supabase.auth.signOut().catch(() => {});
  }

  async function sendPasswordReset(email: string) {
    // The reset link opens the website's reset page, which already works.
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: 'https://mywordsmatter.app/reset-password',
    });
    if (error) throw new Error("Couldn't send the reset email. Please try again.");
  }

  async function redeemPairingCode(code: string) {
    const reply = await apiJson<PairReply>('/api/pairing/redeem', { body: { code } });
    if (!reply.deviceToken) {
      throw new Error('The website needs the app update before pairing works. Please contact support.');
    }
    await saveDevicePass(reply.deviceToken);
    await refresh();
  }

  const value: AuthValue = {
    loading,
    mode: session ? 'parent' : 'child',
    email: session?.user.email ?? null,
    hasFamily,
    familyType,
    logIn,
    signUp,
    logOut,
    deleteAccount,
    sendPasswordReset,
    redeemPairingCode,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

async function autoPair() {
  try {
    if (await loadDevicePass()) return; // already paired
    const reply = await apiJson<PairReply>('/api/device/auto-pair', { method: 'POST' });
    if (reply.deviceToken) await saveDevicePass(reply.deviceToken);
  } catch {
    // Not a problem: the phone just won't stay linked after logging out.
  }
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

