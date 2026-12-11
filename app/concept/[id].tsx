import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, ReduceMotion } from 'react-native-reanimated';
import { useStore } from '../../src/lib/store';
import { conceptById, TOPICS } from '../../src/content/concepts';
import { DEEP } from '../../src/content/concepts/deep';
import { resourcesFor } from '../../src/content/concepts/resources';
import { fromKey } from '../../src/lib/date';
import { Button, Card, Grain, Kicker, Muted, Press, useTheme } from '../../src/design/ui';
import { ChevronIcon, CloseIcon } from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { Field } from '../../src/features/common';
import { openLink, TopicTag, useGrowth } from '../../src/features/growth/GrowthUI';

/** The full Concept of the Day card. Also used to reopen any concept from the Library or a review. */
export default function ConceptScreen() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, today } = useStore();
  const g = useGrowth();
  const c = conceptById(id) ?? g.concept;
  const prog = state.concepts[c.id];
  const isToday = c.id === g.concept.id;
  const explained = isToday ? state.growthDays[today]?.explained : undefined;
  const [deeper, setDeeper] = useState(false);
  const [mine, setMine] = useState(prog?.explain ?? '');
  const [savedNote, setSavedNote] = useState(false);
  const reviewing = prog?.status === 'review' && !!prog.due && prog.due <= today;
  const deep = DEEP[c.id];
  const link = deep ? conceptById(deep.connects.id) : undefined;
  const resources = resourcesFor(c.id);
  const [answer, setAnswer] = useState(false);

  useEffect(() => { g.seen(c.id); setAnswer(false); setDeeper(false); }, [c.id]);

  const done = (fn: () => void) => { fn(); setTimeout(() => router.back(), 380); };
  const enter = (i: number) => FadeInDown.delay(60 + i * 50).springify().damping(18).reduceMotion(ReduceMotion.System);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: Platform.OS === 'ios' ? 14 : insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TopicTag topic={c.topic} />
        <Press onPress={() => router.back()} accessibilityLabel="Close" style={{ padding: 6 }}><CloseIcon color={t.muted} size={22} /></Press>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <Animated.View entering={enter(0)}>
          <Kicker>{reviewing ? 'Quick review' : isToday ? 'Concept of the day' : prog?.firstSeen ? `First seen ${fromKey(prog.firstSeen).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'Concept'}</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 36, lineHeight: 42, letterSpacing: -0.6, color: t.text, marginTop: 8 }} accessibilityRole="header">{c.name}</Text>
        </Animated.View>

        <Animated.View entering={enter(1)} style={{ gap: 6 }}>
          <Kicker>The idea</Kicker>
          <Text style={{ fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: t.text }}>{c.idea}</Text>
        </Animated.View>

        <Animated.View entering={enter(2)} style={{ gap: 6 }}>
          <Kicker>Real-life example</Kicker>
          <Text style={{ fontFamily: fonts.serifItalic, fontSize: 18, lineHeight: 27, color: t.text }}>{c.example}</Text>
        </Animated.View>

        {c.steps && (
          <Animated.View entering={enter(3)}>
            <Card style={{ gap: 10 }}>
              <Kicker>How to do it</Kicker>
              {c.steps.map((s, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 16, color: t.accent, width: 18 }}>{i + 1}</Text>
                  <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 15.5, lineHeight: 22, color: t.text }}>{s}</Text>
                </View>
              ))}
            </Card>
          </Animated.View>
        )}

        <Animated.View entering={enter(4)}>
          <View style={{ padding: 18, borderRadius: 22, backgroundColor: t.accentSoft, borderWidth: 0.5, borderColor: t.accent }}>
            <Kicker style={{ color: t.accent }}>Try it today</Kicker>
            <Text style={{ fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: t.text, marginTop: 6 }}>{c.tryIt}</Text>
          </View>
        </Animated.View>

        {c.drill && (
          <Button kind="secondary" title="Practice: 60-second drill" onPress={() => router.push({ pathname: '/practice', params: { id: c.id } })} />
        )}

        {deep && (
          <Animated.View entering={enter(5)} style={{ gap: 6 }}>
            <Kicker>In more depth</Kicker>
            <Text style={{ fontFamily: fonts.body, fontSize: 16, lineHeight: 25, color: t.text }}>{deep.explain}</Text>
          </Animated.View>
        )}

        {deep && (
          <Card style={{ gap: 6 }}>
            <Kicker>Common mistake</Kicker>
            <Text style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: t.text }}>{deep.mistake}</Text>
          </Card>
        )}

        {deep && (
          <Card style={{ gap: 10 }}>
            <Kicker>Practice</Kicker>
            <Text style={{ fontFamily: fonts.medium, fontSize: 16, lineHeight: 23, color: t.text }}>{deep.practice.q}</Text>
            {answer ? (
              <Animated.View entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)} style={{ borderLeftWidth: 2, borderLeftColor: t.text, paddingLeft: 12 }}>
                <Text style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 23, color: t.text }}>{deep.practice.a}</Text>
              </Animated.View>
            ) : (
              <Button small kind="secondary" title="Show answer" onPress={() => setAnswer(true)} />
            )}
          </Card>
        )}

        {deep && link && (
          <Press onPress={() => router.push({ pathname: '/concept/[id]', params: { id: link.id } })} accessibilityRole="button" accessibilityLabel={`Connects to ${link.name}`}>
            <Card style={{ gap: 6 }}>
              <Kicker>Connects to</Kicker>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <Text style={{ flex: 1, fontFamily: fonts.serif, fontSize: 20, color: t.text }}>{link.name}</Text>
                <ChevronIcon color={t.muted} size={16} dir="right" />
              </View>
              <Muted>{deep.connects.why}</Muted>
            </Card>
          </Press>
        )}

        <View>
          <Press onPress={() => setDeeper(!deeper)} accessibilityRole="button" accessibilityState={{ expanded: deeper }} haptics="select"
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 }}>
            <Kicker>A bit more</Kicker>
            <ChevronIcon color={t.muted} size={16} dir={deeper ? 'up' : 'down'} />
          </Press>
          {deeper && (
            <Animated.View entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)} style={{ gap: 10, marginTop: 4 }}>
              <Text style={{ fontFamily: fonts.body, fontSize: 15.5, lineHeight: 24, color: t.text }}>{c.deeper}</Text>
              <Muted>Look up next: <Text style={{ color: t.text, fontFamily: fonts.medium }}>{c.related}</Text></Muted>
            </Animated.View>
          )}
        </View>

        {resources.length > 0 && (
          <Card style={{ gap: 4 }}>
            <Kicker>Learn more</Kicker>
            {resources.map((r) => (
              <Press key={r.url} onPress={() => openLink(r.url)} accessibilityRole="link" accessibilityLabel={`${r.kind === 'video' ? 'Watch' : r.kind === 'book' ? 'Book' : 'Read'}: ${r.label}, ${r.source}`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 0.5, borderTopColor: t.line }}>
                <Text style={{ width: 52, fontFamily: fonts.medium, fontSize: 11, letterSpacing: 0.8, color: t.muted }}>{r.kind === 'video' ? 'WATCH' : r.kind === 'book' ? 'BOOK' : 'READ'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: t.text }}>{r.label}</Text>
                  <Muted style={{ fontSize: 12.5 }}>{r.source}</Muted>
                </View>
                <Text style={{ color: t.muted, fontSize: 15 }}>↗</Text>
              </Press>
            ))}
          </Card>
        )}

        <Card style={{ gap: 10 }}>
          <Kicker>Explain it</Kicker>
          <Muted>Teaching something is the fastest way to really learn it. Tell someone, or write it in your own words.</Muted>
          <Field value={mine} onChangeText={(v) => { setMine(v); setSavedNote(false); }} multiline placeholder="In my own words…" accessibilityLabel="Explain it in your own words" style={{ minHeight: 84 }} />
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            <Button small title={savedNote ? 'Saved ✓' : 'Save'} disabled={!mine.trim()} onPress={() => { g.explain('wrote', c.id, mine.trim()); setSavedNote(true); }} />
            <Button small kind={explained === 'told' ? 'primary' : 'secondary'} title={explained === 'told' ? 'Told someone ✓' : 'I told someone'}
              onPress={() => (explained === 'told' ? g.unexplain() : g.explain('told', c.id))} />
          </View>
          {!isToday && <Muted style={{ fontSize: 12 }}>The Explain habit counts today's concept.</Muted>}
        </Card>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, paddingBottom: insets.bottom + 12, borderTopWidth: 0.5, borderTopColor: t.line, backgroundColor: t.bg }}>
        <Button style={{ flex: 1 }} kind={prog?.status === 'review' && !reviewing ? 'secondary' : 'ghost'} title={prog?.status === 'review' && !reviewing ? 'In review ↻' : 'Review again ↻'} onPress={() => (prog?.status === 'review' && !reviewing ? router.back() : done(() => g.review(c.id)))} />
        <Button style={{ flex: 1 }} title="Got it ✓" kind={prog?.status === 'got' ? 'secondary' : 'primary'} onPress={() => done(() => g.got(c.id))} />
      </View>
    </KeyboardAvoidingView>
  );
}
