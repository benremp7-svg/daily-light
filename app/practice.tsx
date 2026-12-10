import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useStore } from '../src/lib/store';
import { conceptById, DRILL_CONCEPTS_FALLBACK } from '../src/features/growth/drillPick';
import { bestMath, growthExtras, isRight, makeDrill, PRACTICE_SECONDS } from '../src/lib/growth';
import { Button, Grain, Kicker, Muted, Press, useReducedMotion, useTheme } from '../src/design/ui';
import { CloseIcon } from '../src/design/Icons';
import { fonts } from '../src/design/tokens';
import { haptic } from '../src/design/haptics';

type Phase = 'ready' | 'run' | 'done';

/** 60-second quick-fire drill using one concept's trick. Big number pad, haptic feedback, best score kept. */
export default function Practice() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state, today, setGrowth } = useStore();
  const c = (id && conceptById(id)) || DRILL_CONCEPTS_FALLBACK;
  const [phase, setPhase] = useState<Phase>('ready');
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const problems = useMemo(() => makeDrill(c.drill!, seed), [c.id, seed]);
  const [i, setI] = useState(0);
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(PRACTICE_SECONDS);
  const [newBest, setNewBest] = useState(false);
  const best = bestMath(state, c.id);
  const scoreRef = useRef(0);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  useEffect(() => {
    if (phase !== 'run') return;
    const h = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(h);
  }, [phase]);
  useEffect(() => { if (phase === 'run' && left <= 0) finish(); }, [left, phase]);

  const start = () => { haptic.tap(); setSeed(Date.now() % 100000); setI(0); setInput(''); setScore(0); scoreRef.current = 0; setLeft(PRACTICE_SECONDS); setNewBest(false); setPhase('run'); };
  const finish = () => {
    if (phase !== 'run') return;
    setPhase('done');
    const s = scoreRef.current;
    setNewBest(s > best);
    if (s > best) haptic.success();
    setGrowth({ math: [...growthExtras(state).math, { date: today, conceptId: c.id, score: s }].slice(-400) });
  };
  const next = (correct: boolean) => {
    if (correct) { scoreRef.current += 1; setScore(scoreRef.current); }
    setInput('');
    if (i + 1 >= problems.length) { setTimeout(finish, 0); } else setI(i + 1);
  };
  const submit = () => {
    if (!input) return;
    if (isRight(problems[i], input)) { haptic.success(); next(true); }
    else {
      haptic.warn();
      if (!reduced) shake.value = withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 }), withTiming(-5, { duration: 50 }), withTiming(0, { duration: 50 }));
      setInput('');
    }
  };
  const key = (k: string) => {
    haptic.select();
    if (k === '⌫') setInput((v) => v.slice(0, -1));
    else if (k === '.') setInput((v) => (v.includes('.') ? v : v + '.'));
    else setInput((v) => (v.length < 7 ? v + k : v));
  };

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: Platform.OS === 'ios' ? insets.top + 6 : insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>{phase === 'run' ? `${left}s · ${score} right` : 'Mental math practice'}</Kicker>
        <Press onPress={() => router.back()} accessibilityLabel="Close" style={{ padding: 6 }}><CloseIcon color={t.muted} size={22} /></Press>
      </View>

      {phase === 'ready' && (
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', gap: 14 }}>
          <Text style={{ fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, color: t.text }}>{c.name}</Text>
          <Muted style={{ fontSize: 15.5, lineHeight: 23 }}>{c.idea}</Muted>
          <Muted>{problems.length} problems, 60 seconds. Use the trick. {best ? `Your best: ${best}.` : ''}</Muted>
          <Button title="Start" onPress={start} style={{ marginTop: 10 }} />
        </View>
      )}

      {phase === 'run' && (
        <View style={{ flex: 1, paddingHorizontal: 20, paddingBottom: insets.bottom + 12 }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: t.line, marginTop: 6, overflow: 'hidden' }}>
            <View style={{ width: `${(left / PRACTICE_SECONDS) * 100}%`, height: 3, backgroundColor: t.accent }} />
          </View>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18 }}>
            <Muted>{i + 1} of {problems.length}</Muted>
            <Text style={{ fontFamily: fonts.serif, fontSize: 44, color: t.text, textAlign: 'center' }} accessibilityLiveRegion="polite">{problems[i].q}</Text>
            <Animated.View style={shakeStyle}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 40, color: input ? t.accent : t.faint, minWidth: 120, textAlign: 'center' }}>{input || '?'}</Text>
            </Animated.View>
          </View>
          <View style={{ gap: 10 }}>
            {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', '⌫']].map((row, r) => (
              <View key={r} style={{ flexDirection: 'row', gap: 10 }}>
                {row.map((k) => (
                  <Press key={k} haptics={false} onPress={() => key(k)} accessibilityLabel={k === '⌫' ? 'Delete' : k} scaleTo={0.94}
                    style={{ flex: 1, height: 62, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: fonts.medium, fontSize: 26, color: t.text }}>{k}</Text>
                  </Press>
                ))}
              </View>
            ))}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button kind="ghost" title="Skip" onPress={() => { haptic.tap(); next(false); }} style={{ flex: 1 }} />
              <Button title="Enter" onPress={submit} style={{ flex: 2 }} />
            </View>
          </View>
        </View>
      )}

      {phase === 'done' && (
        <View style={{ flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 12 }}>
          <Kicker>{newBest ? 'New best' : 'Nice work'}</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 72, color: t.text }}>{score}</Text>
          <Muted>{score === 1 ? 'right answer' : 'right answers'} · best {Math.max(best, score)}</Muted>
          <Muted style={{ textAlign: 'center', marginTop: 6 }}>{score >= 8 ? 'That trick is clicking.' : score >= 4 ? 'Getting faster every round.' : 'Every rep wires it in a little more.'}</Muted>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Button kind="secondary" title="Done" onPress={() => router.back()} />
            <Button title="Go again" onPress={start} />
          </View>
        </View>
      )}
    </View>
  );
}
