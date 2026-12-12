// The one Supabase client the whole app uses.
//
// Every screen imports it and talks to the database directly, for example:
//   const { data, error } = await supabase.from('goals').select('*');

import 'react-native-url-polyfill/auto';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';

// These come from the .env file (copy .env.example to .env).
let supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const isConfigured = supabaseUrl !== '' && supabaseKey !== '';

// A phone cannot reach "localhost" - that would be the phone itself.
// Expo already knows the computer's address on the Wi-Fi (e.g. 192.168.1.20),
// so we use that instead when the URL points at the local database.
const expoHost = (Constants.expoConfig?.hostUri || '').split(':')[0];
const isIpAddress = /^\d+\.\d+\.\d+\.\d+$/.test(expoHost);
if (isIpAddress) {
  supabaseUrl = supabaseUrl.replace(/localhost|127\.0\.0\.1/, expoHost);
}

export const supabase = createClient(supabaseUrl || 'http://localhost', supabaseKey || 'missing', {
  auth: {
    storage: AsyncStorage, // keep the user signed in after closing the app
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Only refresh the login token while the app is open (recommended by Supabase).
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
