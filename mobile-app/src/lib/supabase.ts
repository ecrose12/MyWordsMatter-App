// The connection to Supabase, the same login system mywordsmatter.app uses.
// A parent who signs up on the website can log in here with the same email
// and password, and the other way round.
//
// The "publishable" key is meant to be public: it is the same key every
// visitor's browser already gets from mywordsmatter.app. The secret
// "service role" key stays on the website's server and is never in the app.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const SUPABASE_URL = 'https://pqaqpoucwtcvlhjqwjzc.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_0WX15li9J5lkOdm79jEzvA_cyLRzL1m';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage, // remembers the login on this phone
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Keep the login fresh only while the app is open on screen (Supabase's
// recommended setup for phone apps).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
