import { AppState as RNAppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock, type SupabaseClient } from '@supabase/supabase-js';
import { cloudConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from './cloudConfig';

function keepaliveFetch(input: RequestInfo | URL, init?: RequestInit) {
  const small = typeof init?.body === 'string' && init.body.length < 60_000; // browsers cap keepalive bodies at 64 KB
  return fetch(input, small ? { ...init, keepalive: true } : init);
}

/** One row per user: the whole app state as JSON. */
export const TABLE = 'app_state';

export const supabase: SupabaseClient | null = cloudConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        // The session is stored on this device, so you stay signed in until you sign out.
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        ...(Platform.OS === 'web' ? {} : { lock: processLock }),
      },
      // On the website, ask the browser to finish small uploads even if the tab is closing.
      global: Platform.OS === 'web' ? { fetch: keepaliveFetch } : undefined,
    })
  : null;

// On phones, only refresh the session while the app is open (Supabase's recommended setup for React Native).
if (supabase && Platform.OS !== 'web') {
  RNAppState.addEventListener('change', (s) => {
    if (s === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
