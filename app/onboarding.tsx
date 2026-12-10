import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInRight, FadeOutLeft, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/lib/store';
import { Body, Button, Card, Chip, Display, Grain, Kicker, Muted, Press, useTheme } from '../src/design/ui';
import { ACCENTS, AccentKey, fonts, makeTheme } from '../src/design/tokens';
import { Mark } from '../src/design/Icons';
import { Field, INTERESTS, TimeStepper, Toggle } from '../src/features/common';
import { authAvailable, authenticate } from '../src/features/Lock';
import { setupNotifications } from '../src/lib/notifications';
import { FaithLevel } from '../src/lib/model';
import { haptic } from '../src/design/haptics';

const FAITH: [FaithLevel, string, string][] = [
  ['verse', 'Just a daily verse', 'A verse each day, nothing more. Totally fine.'],
  ['reflection', 'Verses + reflection', 'Add a short, honest thought to wonder about.'],
  ['deeper', 'Go deeper', 'Reading plans, questions and gentle faith goals more often.'],
];

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, setSettings } = useStore();
  const s = state.settings;
  const [step, setStep] = useState(0);
  const [lockInfo, setLockInfo] = useState({ ok: false, label: 'passcode' });
  useEffect(() => { authAvailable().then(setLockInfo).catch(() => {}); }, []);

  const steps = 7;
  const next = async () => {
    haptic.tap();
    if (step < steps - 1) return setStep(step + 1);
    setSettings({ onboarded: true });
    await setupNotifications().catch(() => {});
    router.replace('/');
  };

  const content = [
    <View key="w" style={{ gap: 18 }}>
      <Mark color={t.accent} size={64} />
      <Display style={{ fontSize: 42, lineHeight: 48 }}>Daily Light</Display>
      <Body style={{ color: t.muted, fontSize: 17, lineHeight: 26 }}>
        A quiet minute in the morning and a quick check-in at night. Goals, feelings, calm and a little faith, all private on your phone.
      </Body>
    </View>,
    <View key="n" style={{ gap: 16 }}>
      <Kicker>First things first</Kicker>
      <Display>What should we call you?</Display>
      <Field value={s.name} onChangeText={(name) => setSettings({ name })} placeholder="First name" autoFocus autoCapitalize="words" returnKeyType="next" onSubmitEditing={next} />
      <Muted>Only used for greetings. It never leaves your phone.</Muted>
    </View>,
    <View key="t" style={{ gap: 18 }}>
      <Kicker>Your rhythm</Kicker>
      <Display>When do you wake up and wind down?</Display>
      <Card>
        <Text style={{ fontFamily: fonts.medium, color: t.text, fontSize: 15, marginBottom: 10 }}>Wake up · morning brief</Text>
        <TimeStepper h={s.wakeHour} m={s.wakeMinute} onChange={(h, m) => setSettings({ wakeHour: h, wakeMinute: m })} />
        <View style={{ height: 18 }} />
        <Text style={{ fontFamily: fonts.medium, color: t.text, fontSize: 15, marginBottom: 10 }}>Wind down · evening check-in</Text>
        <TimeStepper h={s.bedHour} m={s.bedMinute} onChange={(h, m) => setSettings({ bedHour: h, bedMinute: m })} />
      </Card>
      <Muted>We'll send a gentle notification at these times. You can change them anytime.</Muted>
    </View>,
    <View key="a" style={{ gap: 16 }}>
      <Kicker>Make it yours</Kicker>
      <Display>Pick an accent.</Display>
      <View style={{ gap: 8 }}>
        {(Object.keys(ACCENTS) as AccentKey[]).map((k) => {
          const c = makeTheme(t.mode, k).accent;
          const on = s.accent === k;
          return (
            <Press key={k} haptics="select" onPress={() => setSettings({ accent: k })} accessibilityRole="radio" accessibilityState={{ selected: on }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: on ? c : t.line, backgroundColor: on ? t.surface : 'transparent' }}>
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c }} />
              <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: t.text, flex: 1 }}>{ACCENTS[k].name}</Text>
              {on && <Text style={{ color: c, fontFamily: fonts.semibold }}>Selected</Text>}
            </Press>
          );
        })}
      </View>
      <Card style={{ marginTop: 4 }}>
        <Kicker style={{ color: t.accent }}>Preview · Today's goal</Kicker>
        <Text style={{ fontFamily: fonts.serif, fontSize: 21, color: t.text, marginTop: 8 }}>Take a 20-minute walk with no phone.</Text>
        <Button title="Done" small onPress={() => haptic.success()} style={{ alignSelf: 'flex-start', marginTop: 14 }} />
      </Card>
    </View>,
    <View key="f" style={{ gap: 16 }}>
      <Kicker>Faith, your way</Kicker>
      <Display>How much faith content would you like?</Display>
      <Muted>No pressure either way. You can change this anytime.</Muted>
      {FAITH.map(([k, label, sub]) => {
        const on = s.faithLevel === k;
        return (
          <Press key={k} haptics="select" onPress={() => setSettings({ faithLevel: k })} accessibilityRole="radio" accessibilityState={{ selected: on }}
            style={{ padding: 16, borderRadius: 16, borderWidth: 1, borderColor: on ? t.accent : t.line, backgroundColor: on ? t.surface : 'transparent' }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: t.text }}>{label}</Text>
            <Muted style={{ marginTop: 3 }}>{sub}</Muted>
          </Press>
        );
      })}
    </View>,
    <View key="i" style={{ gap: 16 }}>
      <Kicker>What you're into</Kicker>
      <Display>Pick a few interests.</Display>
      <Muted>These lightly shape your goals and notes.</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {INTERESTS.map((i) => (
          <Chip key={i} label={i} on={s.interests.includes(i)} onPress={() =>
            setSettings({ interests: s.interests.includes(i) ? s.interests.filter((x) => x !== i) : [...s.interests, i] })} />
        ))}
      </View>
    </View>,
    <View key="l" style={{ gap: 16 }}>
      <Kicker>Private by default</Kicker>
      <Display>Lock your journal?</Display>
      <Body style={{ color: t.muted }}>Use {lockInfo.label} to open Daily Light. Optional. Everything already stays on this phone.</Body>
      <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: t.text }}>App lock</Text>
        <Toggle
          label="App lock"
          value={s.appLock}
          onChange={async (v) => {
            if (!v) return setSettings({ appLock: false });
            if (!lockInfo.ok) return;
            if (await authenticate()) setSettings({ appLock: true });
          }}
        />
      </Card>
      {!lockInfo.ok && <Muted>Set up a passcode, Face ID or fingerprint on your phone first to use this.</Muted>}
    </View>,
  ];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: insets.top + 14, paddingHorizontal: 24, flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: steps }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, backgroundColor: i <= step ? t.accent : t.line }} />
        ))}
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={FadeInRight.springify().damping(18).reduceMotion(ReduceMotion.System)} exiting={FadeOutLeft.duration(150).reduceMotion(ReduceMotion.System)}>
          {content[step]}
        </Animated.View>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 24, paddingBottom: insets.bottom + 18 }}>
        {step > 0 && <Button title="Back" kind="ghost" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />}
        <Button title={step === 0 ? 'Begin' : step === steps - 1 ? 'Finish' : 'Continue'} onPress={next} style={{ flex: 2 }} />
      </View>
    </KeyboardAvoidingView>
  );
}
