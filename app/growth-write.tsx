import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/lib/store';
import { WRITING_PROMPTS } from '../src/content/growthExtras';
import { countWords, growthExtras, todaysConcept } from '../src/lib/growth';
import { dayNumber, longDate } from '../src/lib/date';
import { Grain, Kicker, Muted, Press, useTheme } from '../src/design/ui';
import { fonts } from '../src/design/tokens';
import { Ring } from '../src/features/charts';
import { haptic } from '../src/design/haptics';

/** Growth writing: live word count, a ring that fills toward today's goal, an optional prompt. Saves to the Journal. */
export default function GrowthWrite() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, today, put, updateGrowthDay } = useStore();
  const id = `growth-${today}`;
  const existing = state.journal[id];
  const concept = todaysConcept(state, today);
  const goal = state.growthDays[today]?.wordGoal ?? growthExtras(state).wordGoal;
  const prompts = [`Explain "${concept.name}" in your own words, with an example from your life.`, ...WRITING_PROMPTS];
  const [pi, setPi] = useState(existing?.prompt ? Math.max(0, prompts.indexOf(existing.prompt)) : 0);
  const [usePrompt, setUsePrompt] = useState(existing ? !!existing.prompt : true);
  const [body, setBody] = useState(existing?.body ?? '');
  const created = useRef(existing?.createdAt ?? new Date().toISOString());
  const words = countWords(body);
  const hit = useRef(words >= goal);

  useEffect(() => {
    if (!body.trim() && !existing) return;
    const h = setTimeout(() => {
      put('journal', { id, date: today, createdAt: created.current, updatedAt: new Date().toISOString(), body, prompt: usePrompt ? prompts[pi] : undefined, tag: 'growth' });
      if (state.growthDays[today]?.wordGoal == null) updateGrowthDay(today, { wordGoal: goal });
    }, 400);
    return () => clearTimeout(h);
  }, [body, pi, usePrompt]);

  useEffect(() => {
    if (!hit.current && words >= goal) { hit.current = true; haptic.success(); }
  }, [words]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: Platform.OS === 'ios' ? 14 : insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>Growth writing · {longDate(today)}</Kicker>
        <Press onPress={() => router.back()} accessibilityLabel="Done"><Text style={{ fontFamily: fonts.semibold, color: t.accent, fontSize: 15 }}>Done</Text></Press>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Ring value={words / goal} size={64} label={words >= goal ? '✓' : `${Math.round((words / goal) * 100)}`} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.text }} accessibilityLiveRegion="polite">{words} <Text style={{ color: t.muted, fontSize: 18 }}>/ {goal} words</Text></Text>
            <Muted style={{ marginTop: 2 }}>{words >= goal ? 'Goal reached. Keep going if you want.' : `${goal - words} to go. No rush.`}</Muted>
          </View>
        </View>

        {usePrompt ? (
          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: fonts.serifItalic, fontSize: 20, lineHeight: 27, color: t.text }}>{prompts[pi]}</Text>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Press onPress={() => setPi((pi + 1 + (dayNumber(today) % 3)) % prompts.length)} accessibilityLabel="Another prompt"><Muted>Another prompt</Muted></Press>
              <Press onPress={() => setUsePrompt(false)} accessibilityLabel="Write freely"><Muted>Write freely</Muted></Press>
            </View>
          </View>
        ) : (
          <Press onPress={() => setUsePrompt(true)} accessibilityLabel="Show a prompt"><Muted>+ Use a prompt</Muted></Press>
        )}

        <TextInput
          value={body}
          onChangeText={setBody}
          placeholder="Start writing…"
          placeholderTextColor={t.faint}
          multiline
          autoFocus={!existing}
          style={{ minHeight: 320, fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: t.text, textAlignVertical: 'top' }}
          accessibilityLabel="Growth writing"
        />
        <Muted style={{ fontSize: 12.5 }}>Saves to your Journal, tagged "Growth writing."</Muted>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
