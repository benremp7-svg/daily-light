import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCloud } from '../lib/cloud';
import { cleanCode, codeReady, isAllowedEmail } from '../lib/cloudConfig';
import { Body, Button, Display, Grain, Kicker, Muted, Press, useTheme } from '../design/ui';
import { Mark } from '../design/Icons';
import { fonts } from '../design/tokens';
import { haptic } from '../design/haptics';
import { Field } from './common';

/** Private sign-in: type your email, then the 6-digit code from the email. No links to tap. */
export function SignIn() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const cloud = useCloud();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (!cooldown) return;
    const id = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const send = async () => {
    if (busy) return;
    setMsg(null);
    if (!isAllowedEmail(email)) { haptic.warn(); setMsg('This app is private. That email can\'t sign in here.'); return; }
    setBusy(true);
    try {
      await cloud.sendCode(email);
      haptic.success();
      setStep('code');
      setCode('');
      setCooldown(60);
      setTimeout(() => codeRef.current?.focus(), 250);
    } catch (e: any) { haptic.warn(); setMsg(e.message); } finally { setBusy(false); }
  };

  const verify = async (value = code) => {
    if (busy || !codeReady(value)) return;
    setBusy(true); setMsg(null);
    try { await cloud.verifyCode(email, value); haptic.success(); } catch (e: any) { haptic.warn(); setMsg(e.message); setBusy(false); }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 28, paddingTop: insets.top + 28, paddingBottom: insets.bottom + 28, maxWidth: 480, width: '100%', alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 18 }}>
          <Mark color={t.text} size={52} />
          <Display style={{ fontSize: 38, lineHeight: 44 }}>Daily Light</Display>
          {step === 'email' ? (
            <>
              <Body style={{ color: t.muted }}>Sign in to open your journal. Your data is saved to your private account, so it's the same on every device.</Body>
              <Field value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address"
                autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={send} accessibilityLabel="Email" />
              <Button title={busy ? 'Sending…' : 'Email me a code'} onPress={send} disabled={busy || !email.trim()} />
            </>
          ) : (
            <>
              <Kicker>Check your email</Kicker>
              <Body style={{ color: t.muted }}>We sent a 6-digit code to {email.trim()}. Type it here. It works for about an hour.</Body>
              <TextInput
                ref={codeRef}
                value={code}
                onChangeText={(v) => { const c = cleanCode(v); setCode(c); if (c.length === 6) verify(c); }}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                maxLength={8}
                placeholder="••••••"
                placeholderTextColor={t.faint}
                accessibilityLabel="6-digit code"
                style={{ fontFamily: fonts.semibold, fontSize: 32, letterSpacing: 10, textAlign: 'center', color: t.text, backgroundColor: t.surface, borderRadius: 16, borderWidth: 1, borderColor: t.line, paddingVertical: 16 }}
              />
              <Button title={busy ? 'Checking…' : 'Sign in'} onPress={() => verify()} disabled={busy || !codeReady(code)} />
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Press onPress={() => { setStep('email'); setMsg(null); }} accessibilityRole="button"><Muted>Use a different email</Muted></Press>
                <Press onPress={send} disabled={cooldown > 0 || busy} accessibilityRole="button">
                  <Muted style={{ color: cooldown ? t.faint : t.text }}>{cooldown ? `Resend in ${cooldown}s` : 'Send a new code'}</Muted>
                </Press>
              </View>
            </>
          )}
          {!!msg && <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: t.text, backgroundColor: t.raised, padding: 12, borderRadius: 12 }}>{msg}</Text>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Shown on a new device while your data downloads, or if it couldn't. */
export function CloudLoading() {
  const t = useTheme();
  const cloud = useCloud();
  const failed = cloud.phase === 'loadError';
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }}>
      <Grain />
      <Mark color={t.text} size={48} />
      {failed ? (
        <>
          <Display style={{ fontSize: 26, textAlign: 'center' }}>Couldn't load your data</Display>
          <Muted style={{ textAlign: 'center' }}>{cloud.error ?? 'Check your connection and try again.'}</Muted>
          <Button title="Try again" onPress={cloud.retry} style={{ minWidth: 200 }} />
          <Button kind="ghost" title="Sign out" onPress={() => cloud.signOut(true)} />
        </>
      ) : (
        <>
          <ActivityIndicator color={t.text} />
          <Muted>Getting your data…</Muted>
        </>
      )}
    </View>
  );
}

/** A small, calm note when saving to the cloud isn't working. Tap to try again. */
export function CloudBanner() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const cloud = useCloud();
  if (cloud.phase !== 'ready' || cloud.status !== 'error') return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, top: insets.top + 8, alignItems: 'center', zIndex: 50 }}>
      <Press onPress={cloud.retry} accessibilityRole="button" accessibilityLabel="Not saved to the cloud yet. Tap to try again."
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: t.raised, borderWidth: 1, borderColor: t.line, maxWidth: 360 }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, borderWidth: 1.5, borderColor: t.muted }} />
        <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: t.text }}>Not saved to the cloud yet. Saved on this device. Tap to retry.</Text>
      </Press>
    </View>
  );
}
