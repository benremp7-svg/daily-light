import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState as RNAppState, Platform, StyleSheet, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { BlurView } from 'expo-blur';
import { Button, Display, Muted, useTheme } from '../design/ui';
import { Mark } from '../design/Icons';

export async function authAvailable(): Promise<{ ok: boolean; label: string }> {
  if (Platform.OS === 'web') return { ok: false, label: 'Face ID or your passcode' };
  const enrolled = await LocalAuthentication.isEnrolledAsync().catch(() => false);
  const level = await LocalAuthentication.getEnrolledLevelAsync().catch(() => 0);
  const types: LocalAuthentication.AuthenticationType[] = await LocalAuthentication.supportedAuthenticationTypesAsync().catch(() => []);
  const label = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
    ? 'Face ID'
    : types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
      ? 'fingerprint'
      : 'passcode';
  // Device passcode counts too (level >= SECRET), so the lock works without biometrics.
  return { ok: enrolled || level > 0, label };
}

export async function authenticate(): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  const r = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Daily Light',
    fallbackLabel: 'Use passcode',
    disableDeviceFallback: false,
  });
  return r.success;
}

/** Covers the app until you unlock. Re-locks after 60 seconds in the background. */
export function LockGate({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  const t = useTheme();
  const [locked, setLocked] = useState(enabled && Platform.OS !== 'web');
  const leftAt = useRef<number | null>(null);

  const unlock = useCallback(async () => {
    if (await authenticate().catch(() => false)) setLocked(false);
  }, []);

  useEffect(() => { if (locked) unlock(); }, []);
  useEffect(() => { if (!enabled) setLocked(false); }, [enabled]);

  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (s) => {
      if (!enabled || Platform.OS === 'web') return;
      if (s === 'background') leftAt.current = Date.now();
      if (s === 'active' && leftAt.current && Date.now() - leftAt.current > 60_000) {
        setLocked(true);
        unlock();
      }
    });
    return () => sub.remove();
  }, [enabled]);

  return (
    <View style={{ flex: 1 }}>
      {children}
      {locked && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 100 }]}>
          <BlurView intensity={90} tint={t.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: t.bg, opacity: 0.9, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }]}>
            <Mark color={t.accent} size={56} />
            <Display style={{ fontSize: 28, textAlign: 'center' }}>Daily Light is locked</Display>
            <Muted style={{ textAlign: 'center' }}>Your journal is private.</Muted>
            <Button title="Unlock" onPress={unlock} style={{ marginTop: 8, minWidth: 180 }} />
          </View>
        </View>
      )}
    </View>
  );
}
