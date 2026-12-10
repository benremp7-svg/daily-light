import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { Button, Grain, Kicker, Muted, Press, useTheme } from '../src/design/ui';
import { CloseIcon } from '../src/design/Icons';
import { fonts } from '../src/design/tokens';
import { haptic } from '../src/design/haptics';

const STEPS = [
  { n: 5, sense: 'see', hint: 'Look around. A lamp, a crack in the ceiling, your shoes. Name them in your head.' },
  { n: 4, sense: 'feel', hint: 'Your feet on the floor, the chair, your sleeves, the air on your face.' },
  { n: 3, sense: 'hear', hint: 'A fan, a car outside, your own breathing.' },
  { n: 2, sense: 'smell', hint: 'Anything at all. If nothing, name two smells you like.' },
  { n: 1, sense: 'taste', hint: 'Or one good thing about right now.' },
];

/** 5-4-3-2-1 grounding: one sense at a time, tap a dot for each thing you notice. */
export default function Grounding() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [taps, setTaps] = useState(0);
  const done = i >= STEPS.length;
  const s = STEPS[Math.min(i, STEPS.length - 1)];
  const tap = () => {
    const n = taps + 1;
    if (n >= s.n) { haptic.success(); setTaps(0); setI(i + 1); } else { haptic.soft(); setTaps(n); }
  };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>Grounding · 5-4-3-2-1</Kicker>
        <Press onPress={() => router.back()} accessibilityLabel="Close"><CloseIcon color={t.text} /></Press>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', padding: 26 }}>
        {done ? (
          <Animated.View entering={FadeInRight.reduceMotion(ReduceMotion.System)} style={{ gap: 14 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, color: t.text }}>You're here. Right now.</Text>
            <Muted style={{ fontSize: 15 }}>Take one more slow breath. Whatever comes next, you can take it one step at a time.</Muted>
            <Button title="Done" onPress={() => router.back()} style={{ marginTop: 10 }} />
            <Button kind="ghost" title="Try breathing too" onPress={() => router.replace('/breathe')} />
          </Animated.View>
        ) : (
          <Animated.View key={i} entering={FadeInRight.springify().damping(20).reduceMotion(ReduceMotion.System)} style={{ gap: 16 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 96, color: t.accent, lineHeight: 100 }}>{s.n}</Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, color: t.text }}>things you can {s.sense}</Text>
            <Muted style={{ fontSize: 15, lineHeight: 22 }}>{s.hint}</Muted>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
              {Array.from({ length: s.n }, (_, k) => (
                <View key={k} style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: t.accent, backgroundColor: k < taps ? t.accent : 'transparent' }} />
              ))}
            </View>
          </Animated.View>
        )}
      </View>
      {!done && (
        <View style={{ padding: 22, paddingBottom: insets.bottom + 18 }}>
          <Button title={`I noticed one (${taps}/${s.n})`} onPress={tap} />
        </View>
      )}
    </View>
  );
}
