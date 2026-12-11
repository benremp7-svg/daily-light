import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as RNAppState, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { useStore } from './store';
import { supabase, TABLE } from './supabase';
import { cloudConfigured, isAllowedEmail, normalizeEmail } from './cloudConfig';
import { EMPTY_META, mergeStates, normalizeState, planInitialSync, type Remote, type SyncMeta } from './syncCore';
import type { AppState } from './model';

// Cloud sync, in plain words:
// - Your data is always saved on this device first, so the app opens instantly and works offline.
// - About 1.5 seconds after you change something, the whole state is uploaded to your private row.
// - When the app is hidden or closed, anything unsent is uploaded right away.
// - On a new device, your data is downloaded before the app opens.

export type Phase = 'off' | 'checking' | 'signedOut' | 'loading' | 'loadError' | 'ready';
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

type Cloud = {
  enabled: boolean;
  phase: Phase;
  email: string | null;
  status: SaveStatus;
  lastSaved: string | null;
  error: string | null;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  retry: () => void;
  saveNow: () => Promise<boolean>;
  signOut: (force?: boolean) => Promise<'done' | 'unsaved'>;
};

const META_KEY = 'dailylight:sync';
const DEBOUNCE_MS = 1500;
const Ctx = createContext<Cloud | null>(null);

async function readMeta(): Promise<SyncMeta> {
  try { const raw = await AsyncStorage.getItem(META_KEY); return raw ? { ...EMPTY_META, ...JSON.parse(raw) } : EMPTY_META; } catch { return EMPTY_META; }
}
const writeMeta = (m: SyncMeta) => AsyncStorage.setItem(META_KEY, JSON.stringify(m)).catch(() => {});

/** Plain-language versions of the errors you're likely to see. */
export function friendlyAuthError(e: any): string {
  const msg = String(e?.message ?? e ?? '').toLowerCase();
  if (msg.includes('rate') || msg.includes('too many') || msg.includes('seconds')) return 'Too many tries for now. Wait a minute, then send a new code.';
  if (msg.includes('expired') || msg.includes('invalid') || msg.includes('token')) return 'That code didn\'t work. Check it, or send a new one.';
  if (msg.includes('signup') || msg.includes('not allowed')) return 'This email can\'t sign in here.';
  if (msg.includes('fetch') || msg.includes('network') || msg.includes('failed to')) return 'Can\'t reach the server. Check your connection and try again.';
  return 'Something went wrong. Please try again.';
}

export function CloudProvider({ children }: { children: React.ReactNode }) {
  const { ready, state, replaceAll, wipe } = useStore();
  const [phase, setPhase] = useState<Phase>(cloudConfigured ? 'checking' : 'off');
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<SaveStatus>('idle');
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const meta = useRef<SyncMeta>(EMPTY_META);
  const stateRef = useRef(state);
  stateRef.current = state;
  const applied = useRef<AppState | null>(null); // the state we just loaded from the cloud (not a local edit)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failures = useRef(0);
  const pushing = useRef<Promise<boolean> | null>(null);
  const uid = session?.user.id ?? null;

  const setMeta = (patch: Partial<SyncMeta>) => { meta.current = { ...meta.current, ...patch }; writeMeta(meta.current); };

  // ── Session ──
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const s = data.session;
      if (s && !isAllowedEmail(s.user.email ?? '')) { supabase!.auth.signOut().catch(() => {}); setPhase('signedOut'); return; }
      setSession(s);
      if (!s) setPhase('signedOut');
    }).catch(() => alive && setPhase('signedOut'));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s && !isAllowedEmail(s.user.email ?? '')) { supabase!.auth.signOut().catch(() => {}); setSession(null); setPhase('signedOut'); return; }
      setSession((cur) => (cur?.user.id === s?.user.id && cur?.access_token === s?.access_token ? cur : s));
      if (!s) setPhase('signedOut');
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  // ── Cloud reads and writes ──
  const fetchRemote = async (userId: string): Promise<Remote> => {
    const { data, error: e } = await supabase!.from(TABLE).select('data, updated_at').eq('user_id', userId).maybeSingle();
    if (e) throw e;
    return data ? { data: normalizeState(data.data), updatedAt: data.updated_at } : null;
  };
  const fetchStamp = async (userId: string): Promise<string | null> => {
    const { data, error: e } = await supabase!.from(TABLE).select('updated_at').eq('user_id', userId).maybeSingle();
    if (e) throw e;
    return data?.updated_at ?? null;
  };

  const apply = async (next: AppState) => {
    applied.current = next;
    stateRef.current = next;
    await replaceAll(next);
  };

  const scheduleRetry = () => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    const wait = Math.min(60_000, 5_000 * 2 ** Math.min(failures.current, 4));
    retryTimer.current = setTimeout(() => { if (meta.current.dirty) push().catch(() => {}); }, wait);
  };

  /** Uploads the whole state. If the cloud copy changed on another device since we last matched it, combine first. */
  const push = useCallback(async (): Promise<boolean> => {
    if (!supabase || !uid) return false;
    if (pushing.current) { await pushing.current; if (!meta.current.dirty) return true; }
    const run = (async () => {
      setStatus('saving');
      try {
        let data = stateRef.current;
        const stamp = await fetchStamp(uid);
        if (stamp && stamp !== meta.current.base) {
          const remote = await fetchRemote(uid);
          if (remote) { data = mergeStates(stateRef.current, remote.data); await apply(data); }
        }
        const { data: row, error: e } = await supabase!.from(TABLE)
          .upsert({ user_id: uid, data }, { onConflict: 'user_id' })
          .select('updated_at').single();
        if (e) throw e;
        // Edits made while uploading stay "dirty" and go up on the next round.
        const changedSince = stateRef.current !== data;
        setMeta({ base: row.updated_at, dirty: changedSince, userId: uid });
        failures.current = 0;
        setError(null);
        setStatus('saved');
        setLastSaved(new Date().toISOString());
        if (changedSince) schedule();
        return true;
      } catch (e: any) {
        failures.current += 1;
        setError(friendlyAuthError(e));
        setStatus('error');
        scheduleRetry();
        return false;
      }
    })();
    pushing.current = run;
    try { return await run; } finally { pushing.current = null; }
  }, [uid]);

  const schedule = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { timer.current = null; push().catch(() => {}); }, DEBOUNCE_MS);
  };

  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (meta.current.dirty) push().catch(() => {});
  }, [push]);

  // ── First connection for this session ──
  const initial = useCallback(async () => {
    if (!supabase || !uid) return;
    meta.current = await readMeta();
    const sameDevice = meta.current.userId === uid;
    // Returning on this device: open right away from the local copy and catch up in the background.
    setPhase(sameDevice ? 'ready' : 'loading');
    try {
      const remote = await fetchRemote(uid);
      const plan = planInitialSync(stateRef.current, meta.current, uid, remote);
      if (plan.next) await apply(plan.next);
      setMeta({ userId: uid, base: remote?.updatedAt ?? meta.current.base, dirty: plan.upload || (sameDevice && meta.current.dirty) });
      setPhase('ready');
      setStatus(remote ? 'saved' : 'idle');
      if (meta.current.dirty) await push();
    } catch (e) {
      if (sameDevice) { setStatus('error'); setError('Can\'t reach the cloud right now. Your changes are safe on this device.'); scheduleRetry(); }
      else { setError(friendlyAuthError(e)); setPhase('loadError'); }
    }
  }, [uid, push]);

  useEffect(() => { if (ready && uid) initial(); }, [ready, uid]);

  // ── Every local edit → upload shortly after ──
  useEffect(() => {
    if (phase !== 'ready' || !uid) return;
    if (state === applied.current) return; // just downloaded, nothing new to send
    if (!meta.current.dirty) setMeta({ dirty: true });
    schedule();
  }, [state]);

  // ── Hidden, closed or back online → send anything unsent ──
  useEffect(() => {
    if (!uid) return;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
      const onOnline = () => { if (meta.current.dirty) push().catch(() => {}); };
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('pagehide', flush);
      window.addEventListener('online', onOnline);
      return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', flush); window.removeEventListener('online', onOnline); };
    }
    const sub = RNAppState.addEventListener('change', (s) => {
      if (s !== 'active') flush();
      else if (meta.current.dirty) push().catch(() => {});
    });
    return () => sub.remove();
  }, [uid, flush, push]);

  // ── Sign in with a 6-digit code ──
  const sendCode = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Cloud sign-in is not set up.');
    if (!isAllowedEmail(email)) throw new Error('This app is private. That email can\'t sign in here.');
    // shouldCreateUser lets the very first sign-in create your account. After you turn off sign-ups in Supabase,
    // the server refuses any new account no matter what the app sends.
    const { error: e } = await supabase.auth.signInWithOtp({ email: normalizeEmail(email), options: { shouldCreateUser: true } });
    if (e) throw new Error(friendlyAuthError(e));
  }, []);

  const verifyCode = useCallback(async (email: string, code: string) => {
    if (!supabase) throw new Error('Cloud sign-in is not set up.');
    if (!isAllowedEmail(email)) throw new Error('This app is private. That email can\'t sign in here.');
    const { error: e } = await supabase.auth.verifyOtp({ email: normalizeEmail(email), token: code, type: 'email' });
    if (e) throw new Error(friendlyAuthError(e));
  }, []);

  const retry = useCallback(() => {
    if (phase === 'loadError') initial();
    else push().catch(() => {});
  }, [phase, initial, push]);

  const saveNow = useCallback(async () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } return push(); }, [push]);

  const signOut = useCallback(async (force = false): Promise<'done' | 'unsaved'> => {
    if (!supabase) return 'done';
    if (meta.current.dirty && !force) {
      const ok = await saveNow();
      if (!ok) return 'unsaved';
    }
    await supabase.auth.signOut().catch(() => {});
    // Signing out removes your data from this device. It stays in your account.
    applied.current = null;
    await wipe();
    meta.current = EMPTY_META;
    await AsyncStorage.removeItem(META_KEY).catch(() => {});
    setSession(null);
    setStatus('idle');
    setError(null);
    setPhase('signedOut');
    return 'done';
  }, [saveNow, wipe]);

  const value = useMemo<Cloud>(() => ({
    enabled: cloudConfigured, phase, email: session?.user.email ?? null, status, lastSaved, error,
    sendCode, verifyCode, retry, saveNow, signOut,
  }), [phase, session, status, lastSaved, error, sendCode, verifyCode, retry, saveNow, signOut]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCloud() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCloud outside CloudProvider');
  return c;
}
