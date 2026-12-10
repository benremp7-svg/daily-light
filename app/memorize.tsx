import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { verseById } from '../src/content/pick';
import { seeded } from '../src/lib/date';
import { Button, Grain, Kicker, Muted, Press, useTheme } from '../src/design/ui';
import { fonts } from '../src/design/tokens';
import { haptic } from '../src/design/haptics';

const LEVELS = [0, 0.25, 0.5, 0.75, 1];
const clean = (w: string) => w.replace(/[^\p{L}\p{N}']/gu, '').toLowerCase();

/** Fill-in-the-blank memorizing. Each round hides more words. */
export default function Memorize() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const verse = verseById(Number(id ?? 0));
  const words = useMemo(() => verse.text.split(/\s+/), [verse.id]);
  const order = useMemo(() => {
    const rnd = seeded(verse.id * 31 + 7);
    return words.map((_, i) => i).filter((i) => clean(words[i])).sort(() => rnd() - 0.5);
  }, [verse.id]);

  const [level, setLevel] = useState(0);
  const [filled, setFilled] = useState<number[]>([]);
  const hidden = useMemo(() => new Set(order.slice(0, Math.ceil(order.length * LEVELS[level]))), [level, order]);
  const blanks = words.map((_, i) => i).filter((i) => hidden.has(i));
  const nextBlank = blanks.find((i) => !filled.includes(i));
  const bank = useMemo(() => {
    const rnd = seeded(level * 97 + verse.id);
    return blanks.map((i) => ({ i, w: clean(words[i]) })).sort(() => rnd() - 0.5);
  }, [level, verse.id]);
  const complete = level > 0 && nextBlank === undefined;

  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const pick = (i: number, w: string) => {
    if (nextBlank === undefined) return;
    if (w === clean(words[nextBlank])) {
      haptic.select();
      setFilled([...filled, nextBlank]);
      if (blanks.filter((b) => !filled.includes(b)).length === 1) setTimeout(() => haptic.success(), 120);
    } else {
      haptic.warn();
      shake.value = withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 50 }), withTiming(0, { duration: 50 }));
    }
  };
  const used = (i: number, w: string) => {
    // A bank chip is used up when as many blanks with that word have been filled.
    const sameBefore = bank.filter((b) => b.w === w);
    const k = sameBefore.findIndex((b) => b.i === i);
    return filled.filter((f) => clean(words[f]) === w).length > k;
  };
  const go = (l: number) => { setLevel(l); setFilled([]); };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: 16, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>Memorize · {verse.reference}</Kicker>
        <Press onPress={() => router.back()} accessibilityLabel="Done"><Text style={{ fontFamily: fonts.semibold, color: t.accent, fontSize: 15 }}>Done</Text></Press>
      </View>
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, marginTop: 14 }}>
        {LEVELS.map((_, l) => <View key={l} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: l <= level ? t.accent : t.line }} />)}
      </View>
      <ScrollView contentContainerStyle={{ padding: 22, gap: 22, paddingBottom: insets.bottom + 30 }}>
        <Muted>{level === 0 ? 'Read it through a couple of times. Out loud helps.' : complete ? 'Nice. Ready for more blanks?' : 'Tap the words in order to fill the blanks.'}</Muted>
        <Animated.View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, rowGap: 10 }, shakeStyle]}>
          {words.map((w, i) => {
            const isHidden = hidden.has(i) && !filled.includes(i);
            const isNext = i === nextBlank;
            return isHidden ? (
              <View key={i} style={{ minWidth: Math.max(28, w.length * 10), height: 30, borderBottomWidth: 2, borderColor: isNext ? t.accent : t.line }} />
            ) : (
              <Text key={i} style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 30, color: hidden.has(i) ? t.accent : t.text }}>{w}</Text>
            );
          })}
        </Animated.View>
        {level > 0 && !complete && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {bank.map(({ i, w }) => {
              const u = used(i, w);
              return (
                <Press key={i} haptics={false} disabled={u} onPress={() => pick(i, w)} accessibilityLabel={w}
                  style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: t.raised, opacity: u ? 0.2 : 1 }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: t.text }}>{w}</Text>
                </Press>
              );
            })}
          </View>
        )}
        {level === 0 && <Button title="Start hiding words" onPress={() => go(1)} />}
        {complete && level < LEVELS.length - 1 && <Button title="Hide more" onPress={() => go(level + 1)} />}
        {complete && level === LEVELS.length - 1 && (
          <View style={{ gap: 12 }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 26, color: t.text }}>You know it by heart.</Text>
            <Muted>Say it once more tomorrow and it'll stick.</Muted>
            <Button kind="secondary" title="Start over" onPress={() => go(0)} />
          </View>
        )}
        {level > 0 && !complete && <Press onPress={() => go(level)}><Muted>Reset this round</Muted></Press>}
      </ScrollView>
    </View>
  );
}
