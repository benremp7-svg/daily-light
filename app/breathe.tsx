import React, { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useStore } from '../src/lib/store';
import { Button, Grain, Kicker, Muted, Press, Segmented, useReducedMotion, useTheme } from '../src/design/ui';
import { CloseIcon } from '../src/design/Icons';
import { fonts, alpha } from '../src/design/tokens';
import { haptic } from '../src/design/haptics';

type Phase = { label: string; secs: number; to: number; kind: 'inhale' | 'hold' | 'exhale' };
const PATTERNS: Record<'box' | '478', Phase[]> = {
  box: [
    { label: 'Breathe in', secs: 4, to: 1, kind: 'inhale' },
    { label: 'Hold', secs: 4, to: 1, kind: 'hold' },
    { label: 'Breathe out', secs: 4, to: 0, kind: 'exhale' },
    { label: 'Hold', secs: 4, to: 0, kind: 'hold' },
  ],
  '478': [
    { label: 'Breathe in', secs: 4, to: 1, kind: 'inhale' },
    { label: 'Hold', secs: 7, to: 1, kind: 'hold' },
    { label: 'Breathe out slowly', secs: 8, to: 0, kind: 'exhale' },
  ],
};

function KeepAwake() { useKeepAwake(); return null; }

export default function Breathe() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const { setExtras } = useStore();
  const [pattern, setPattern] = useState<'box' | '478'>('box');
  const [mins, setMins] = useState<'1' | '3' | '5'>('1');
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [left, setLeft] = useState(60);
  const [finished, setFinished] = useState(false);
  const p = useSharedValue(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const circle = useAnimatedStyle(() => ({ transform: [{ scale: reduced ? 1 : 0.55 + p.value * 0.45 }], opacity: reduced ? 0.45 + p.value * 0.55 : 1 }));

  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; setRunning(false); };
  useEffect(() => stop, []);

  const start = () => {
    const phases = PATTERNS[pattern];
    const total = Number(mins) * 60;
    setFinished(false);
    setRunning(true);
    setLeft(total);
    let elapsed = 0;
    let i = 0;
    const run = () => {
      if (elapsed >= total) {
        setRunning(false); setFinished(true); haptic.success();
        setExtras((e) => ({ ...e, breatheCount: (e.breatheCount ?? 0) + 1 }));
        return;
      }
      const ph = phases[i % phases.length];
      setPhaseIdx(i % phases.length);
      haptic[ph.kind]();
      p.value = withTiming(ph.to, { duration: ph.secs * 1000, easing: Easing.inOut(Easing.sin) });
      for (let s = 0; s < ph.secs; s++) timers.current.push(setTimeout(() => { setCount(ph.secs - s); setLeft(total - elapsed + ph.secs - s); }, s * 1000));
      timers.current.push(setTimeout(() => { elapsed += ph.secs; i += 1; run(); }, ph.secs * 1000));
    };
    run();
  };

  const ph = PATTERNS[pattern][phaseIdx];
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {running && <KeepAwake />}
      <Grain />
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>Breathe</Kicker>
        <Press onPress={() => { stop(); router.back(); }} accessibilityLabel="Close"><CloseIcon color={t.text} /></Press>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 280, height: 280, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: 280, height: 280, borderRadius: 140, borderWidth: 1, borderColor: t.line }} />
          <Animated.View style={[{ position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: alpha(t.accent, 0.22), borderWidth: 1.5, borderColor: t.accent }, circle]} />
          <View accessibilityLiveRegion="polite" style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.serif, fontSize: 28, color: t.text }}>{finished ? 'Nice work.' : running ? ph.label : 'Ready?'}</Text>
            {running && <Text style={{ fontFamily: fonts.serif, fontSize: 48, color: t.text, marginTop: 4 }}>{count}</Text>}
          </View>
        </View>
        {running && <Muted style={{ marginTop: 26 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} left</Muted>}
        {finished && <Muted style={{ marginTop: 26, textAlign: 'center', paddingHorizontal: 40 }}>Notice how your shoulders feel. You can come back anytime.</Muted>}
      </View>
      <View style={{ padding: 22, paddingBottom: insets.bottom + 18, gap: 12 }}>
        {!running && (
          <>
            <Segmented value={pattern} onChange={setPattern} options={[['box', 'Box 4-4-4-4'], ['478', '4-7-8']]} />
            <Segmented value={mins} onChange={setMins} options={[['1', '1 min'], ['3', '3 min'], ['5', '5 min']]} />
          </>
        )}
        <Button title={running ? 'Stop' : finished ? 'Again' : 'Start'} kind={running ? 'secondary' : 'primary'} onPress={running ? stop : start} />
        {!running && <Muted style={{ textAlign: 'center', fontSize: 12.5 }}>{pattern === 'box' ? 'Even and steady. Good before a game or a test.' : 'A long exhale. Good for winding down at night.'} Your phone taps gently on each change.</Muted>}
      </View>
    </View>
  );
}
