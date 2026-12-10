import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInRight, FadeOutLeft, ReduceMotion, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { useStore } from '../src/lib/store';
import { markGot, todaysConcept } from '../src/lib/growth';
import { EMOTIONS, EMOTION_MAP, EmotionKey, FACTORS, WORD_GROUPS } from '../src/content/emotions';
import { goalById } from '../src/content/pick';
import { Entry, newId } from '../src/lib/model';
import { needsCare } from '../src/lib/stats';
import { alpha, fonts } from '../src/design/tokens';
import { Button, Card, Chip, Display, Grain, Kicker, Muted, Press, Strong, useTheme } from '../src/design/ui';
import { EmotionFace } from '../src/design/EmotionFace';
import { Slider } from '../src/design/Slider';
import { CloseIcon } from '../src/design/Icons';
import { CareCard, Field } from '../src/features/common';
import { haptic } from '../src/design/haptics';


export default function CheckIn() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, today, getDay, updateDay, put, setExtras, updateGrowthDay } = useStore();
  const day = getDay(today);
  const prev = day.entry;

  const [step, setStep] = useState(0);
  const [primary, setPrimary] = useState<EmotionKey | undefined>(prev?.primary);
  const [secondary, setSecondary] = useState<EmotionKey | undefined>(prev?.secondary);
  const [intensity, setIntensity] = useState(prev?.intensity ?? 0.5);
  const [energy, setEnergy] = useState<Entry['energy']>(prev?.energy);
  const [sleep, setSleep] = useState(prev?.sleep ?? 8);
  const [words, setWords] = useState<string[]>(prev?.words ?? []);
  const [factors, setFactors] = useState<string[]>(prev?.factors ?? []);
  const [gratitude, setGratitude] = useState(prev?.gratitude ?? '');
  const [note, setNote] = useState(prev?.note ?? '');
  const [newWord, setNewWord] = useState('');
  // Optional Growth step ("Did you learn anything today?") sits before "Anything else?" when Growth is on.
  const growthOn = state.settings.growthEnabled;
  const LEARN = growthOn ? 7 : -1;
  const SAVE = growthOn ? 8 : 7;
  const SUM = SAVE + 1;
  const STEPS = SUM + 1;
  const concept = todaysConcept(state, today);
  const [learned, setLearned] = useState(state.growthDays[today]?.learned ?? '');
  const gotConcept = state.concepts[concept.id]?.status === 'got';

  const tint = primary ? EMOTION_MAP[primary].color : t.bg;
  const tintStyle = useAnimatedStyle(() => ({ backgroundColor: withTiming(primary ? alpha(tint, t.mode === 'dark' ? 0.16 : 0.12) : 'rgba(0,0,0,0)', { duration: 500 }) }), [tint, primary]);

  const tapEmotion = (k: EmotionKey) => {
    if (k === primary) { setPrimary(secondary); setSecondary(undefined); return; }
    if (k === secondary) { setSecondary(undefined); return; }
    if (!primary) setPrimary(k); else setSecondary(k);
  };
  const toggle = (list: string[], set: (v: string[]) => void, w: string, max = 99) =>
    set(list.includes(w) ? list.filter((x) => x !== w) : list.length >= max ? list : [...list, w]);

  const save = () => {
    if (!primary) return;
    const entry: Entry = { primary, secondary, intensity, energy, sleep, words, factors, gratitude: gratitude.trim(), note: note.trim(), savedAt: new Date().toISOString() };
    updateDay(today, { entry });
    if (entry.gratitude && entry.gratitude !== prev?.gratitude) {
      const id = `day-${today}`;
      put('gratitude', { id, date: today, createdAt: entry.savedAt, text: entry.gratitude });
    }
    const custom = words.filter((w) => !WORD_GROUPS.some((g) => g.words.includes(w)));
    if (custom.length) setExtras((e) => ({ ...e, customWords: Array.from(new Set([...e.customWords, ...custom])) }));
    if (growthOn && learned.trim() !== (state.growthDays[today]?.learned ?? '')) updateGrowthDay(today, { learned: learned.trim() || undefined });
    haptic.success();
    setStep(SUM);
  };

  const canNext = step !== 0 || !!primary;
  const next = () => { if (step === SAVE) return save(); if (step >= SUM) return router.back(); haptic.tap(); setStep(step + 1); };
  const optional = [4, 5, 6, LEARN, SAVE].includes(step);

  const allWords = [...WORD_GROUPS, { label: 'Yours', words: state.extras.customWords.filter((w) => !WORD_GROUPS.some((g) => g.words.includes(w))) }];

  const screens: React.ReactNode[] = [
    <View key="e" style={{ gap: 18 }}>
      <Display>How was today?</Display>
      <Muted>{primary ? 'Tap another to add a second feeling. Days are mixed.' : 'Pick your main feeling.'}</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 }}>
        {EMOTIONS.map((e) => {
          const role = e.key === primary ? 'Main' : e.key === secondary ? 'Also' : null;
          return (
            <View key={e.key} style={{ width: '25%', padding: 4 }}>
              <Press haptics="select" onPress={() => tapEmotion(e.key)} accessibilityRole="button"
                accessibilityLabel={`${e.label}${role ? `, ${role === 'Main' ? 'main' : 'second'} feeling` : ''}`}
                style={{ alignItems: 'center', paddingVertical: 12, borderRadius: 18, backgroundColor: role ? t.surface : 'transparent', borderWidth: 1, borderColor: role ? e.color : 'transparent', opacity: primary && !role ? 0.6 : 1 }}>
                <EmotionFace emotion={e.key} size={48} alive={!!role} />
                <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: t.text, marginTop: 6 }}>{e.label}</Text>
                {role && <Text style={{ position: 'absolute', top: 5, right: 7, fontFamily: fonts.semibold, fontSize: 8.5, letterSpacing: 1, color: t.muted, textTransform: 'uppercase' }}>{role}</Text>}
              </Press>
            </View>
          );
        })}
      </View>
    </View>,
    <View key="i" style={{ gap: 28 }}>
      <Display>How strong was it?</Display>
      {primary && <View style={{ alignItems: 'center' }}><EmotionFace emotion={primary} size={88} alive /></View>}
      <Slider value={intensity} onChange={setIntensity} color={primary ? EMOTION_MAP[primary].color : undefined} label="Intensity" />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Muted>A little</Muted><Muted>A lot</Muted></View>
    </View>,
    <View key="en" style={{ gap: 18 }}>
      <Display>Energy today?</Display>
      {(['low', 'medium', 'high'] as const).map((k) => (
        <Press key={k} haptics="select" onPress={() => setEnergy(k)} accessibilityRole="radio" accessibilityState={{ selected: energy === k }}
          style={{ padding: 18, borderRadius: 18, borderWidth: 1, borderColor: energy === k ? t.accent : t.line, backgroundColor: energy === k ? t.surface : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }}>
            {[0, 1, 2].map((b) => <View key={b} style={{ width: 5, height: 8 + b * 6, borderRadius: 2, backgroundColor: b <= ['low', 'medium', 'high'].indexOf(k) ? t.accent : t.line }} />)}
          </View>
          <Text style={{ fontFamily: fonts.medium, fontSize: 17, color: t.text, textTransform: 'capitalize' }}>{k}</Text>
        </Press>
      ))}
    </View>,
    <View key="s" style={{ gap: 24, alignItems: 'center' }}>
      <Display style={{ alignSelf: 'flex-start' }}>Sleep last night?</Display>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 22 }}>
        <Press haptics="select" onPress={() => setSleep(Math.max(0, sleep - 0.5))} accessibilityLabel="Less sleep" style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24, color: t.text }}>−</Text>
        </Press>
        <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.serif, fontSize: 64, color: t.text, minWidth: 120, textAlign: 'center' }}>{sleep}</Text>
        <Press haptics="select" onPress={() => setSleep(Math.min(14, sleep + 0.5))} accessibilityLabel="More sleep" style={{ width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24, color: t.text }}>+</Text>
        </Press>
      </View>
      <Muted>hours</Muted>
    </View>,
    <View key="w" style={{ gap: 14 }}>
      <Display>Words for today</Display>
      <Muted>Tap as many as fit.</Muted>
      {allWords.filter((g) => g.words.length).map((g) => (
        <View key={g.label} style={{ gap: 8 }}>
          <Kicker>{g.label}</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
            {g.words.map((w) => <Chip key={w} label={w} on={words.includes(w)} onPress={() => toggle(words, setWords, w)} />)}
          </View>
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Field value={newWord} onChangeText={setNewWord} placeholder="+ add your own word" style={{ flex: 1 }} maxLength={24} returnKeyType="done"
          onSubmitEditing={() => { const w = newWord.trim().toLowerCase(); if (w && !words.includes(w)) setWords([...words, w]); setNewWord(''); }} />
      </View>
    </View>,
    <View key="f" style={{ gap: 14 }}>
      <Display>What affected today most?</Display>
      <Muted>Pick up to three.</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FACTORS.map((f) => <Chip key={f} label={f} on={factors.includes(f)} onPress={() => toggle(factors, setFactors, f, 3)} />)}
      </View>
    </View>,
    <View key="g" style={{ gap: 14 }}>
      <Display>One good thing from today.</Display>
      <Field value={gratitude} onChangeText={setGratitude} placeholder="Even something small…" multiline big />
      <Muted>It'll also go on your gratitude wall.</Muted>
    </View>,
    ...(growthOn ? [
      <View key="learn" style={{ gap: 14 }}>
        <Display>Did you learn anything today?</Display>
        <Card style={{ gap: 10 }}>
          <Kicker>Today's concept</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: t.text }}>{concept.name}</Text>
          <Button small kind={gotConcept ? 'secondary' : 'primary'} title={gotConcept ? 'Got it ✓' : 'I got it ✓'} onPress={() => { if (!gotConcept) { haptic.success(); put('concepts', markGot(state.concepts[concept.id], concept.id, today)); } }} style={{ alignSelf: 'flex-start' }} />
        </Card>
        <Field value={learned} onChangeText={setLearned} placeholder="Something I learned today… (optional)" multiline big />
      </View>,
    ] : []),
    <View key="n" style={{ gap: 14 }}>
      <Display>Anything else?</Display>
      <Field value={note} onChangeText={setNote} placeholder="Anything else about today? (optional)" multiline big />
    </View>,
    <View key="sum">{summary()}</View>,
  ];

  function summary() {
    const d = getDay(today);
    const e = d.entry;
    if (!e) return null;
    return (
      <Animated.View entering={FadeIn.duration(500)} style={{ gap: 18 }}>
        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center' }}>
          <EmotionFace emotion={e.primary} size={84} alive />
          {e.secondary && <EmotionFace emotion={e.secondary} size={84} alive />}
        </View>
        <Display style={{ textAlign: 'center', fontSize: 30, lineHeight: 37 }}>{EMOTION_MAP[e.primary].closing}</Display>
        <Card>
          <Kicker style={{ marginBottom: 10 }}>Today</Kicker>
          <Strong>{d.goalDone ? 'Goal: done ✓' : "Goal: not today, and that's okay"}</Strong>
          <Muted style={{ marginTop: 4 }}>{goalById(d.goalId).text}</Muted>
          {e.words.length > 0 && <Muted style={{ marginTop: 12 }}>{e.words.join(' · ')}</Muted>}
          {(e.sleep != null || e.energy) && <Muted style={{ marginTop: 6 }}>{[e.sleep != null ? `${e.sleep}h sleep` : null, e.energy ? `${e.energy} energy` : null].filter(Boolean).join('  ·  ')}</Muted>}
          {!!e.gratitude && <Text style={{ fontFamily: fonts.serifItalic, fontSize: 16, color: t.text, marginTop: 12 }}>"{e.gratitude}"</Text>}
        </Card>
        {needsCare(state, today) && <CareCard />}
      </Animated.View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, tintStyle]} />
      <Grain />
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flex: 1, flexDirection: 'row', gap: 4 }}>
          {Array.from({ length: STEPS }, (_, i) => <View key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, backgroundColor: i <= step ? t.text : t.line }} />)}
        </View>
        <Press onPress={() => router.back()} accessibilityLabel="Close" style={{ padding: 4 }}><CloseIcon color={t.text} /></Press>
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 22 }} keyboardShouldPersistTaps="handled">
        <Animated.View key={step} entering={FadeInRight.springify().damping(20).reduceMotion(ReduceMotion.System)} exiting={FadeOutLeft.duration(140).reduceMotion(ReduceMotion.System)}>
          {screens[step]}
        </Animated.View>
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 22, paddingBottom: insets.bottom + 16 }}>
        {step > 0 && step < SUM && <Button title="Back" kind="ghost" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />}
        <Button
          title={step === SAVE ? 'Save my day' : step === SUM ? 'Done' : optional && !hasValue(step) ? 'Skip' : 'Next'}
          onPress={next}
          disabled={!canNext}
          style={{ flex: 2 }}
        />
      </View>
    </KeyboardAvoidingView>
  );

  function hasValue(s: number) {
    return (s === 4 && words.length > 0) || (s === 5 && factors.length > 0) || (s === 6 && !!gratitude.trim()) || (s === LEARN && (!!learned.trim() || gotConcept)) || (s === SAVE && !!note.trim());
  }
}
