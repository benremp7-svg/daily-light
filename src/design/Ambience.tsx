import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { seeded } from '../lib/date';
import { useTheme } from './ui';

export type Period = 'dawn' | 'day' | 'dusk' | 'night';
export function periodFor(d = new Date()): Period {
  const h = d.getHours();
  if (h >= 5 && h < 9) return 'dawn';
  if (h >= 9 && h < 17) return 'day';
  if (h >= 17 && h < 21) return 'dusk';
  return 'night';
}

const PALETTE: Record<Period, { dark: [string, string]; light: [string, string] }> = {
  dawn: { dark: ['#262247', '#4A2F3E'], light: ['#DCD6F2', '#F5DDDB'] },
  day: { dark: ['#22252B', '#1A1C20'], light: ['#E4E7EC', '#EFEFEF'] },
  dusk: { dark: ['#38233F', '#26303D'], light: ['#E7D7E8', '#D9E0E8'] },
  night: { dark: ['#101018', '#0B0B0C'], light: ['#E2E2EA', '#EDEBE8'] },
};

/** A barely-there glow behind Today that shifts with the time of day and breathes very slowly. */
export function Ambience() {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [period, setPeriod] = useState(periodFor());
  useEffect(() => {
    const id = setInterval(() => setPeriod(periodFor()), 5 * 60_000);
    return () => clearInterval(id);
  }, []);
  const breath = useSharedValue(0.75);
  useEffect(() => {
    if (reduced) { breath.value = 0.85; return; }
    breath.value = withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [reduced]);
  const style = useAnimatedStyle(() => ({ opacity: breath.value }));
  const [a, b] = PALETTE[period][t.mode];

  const stars = useMemo(() => {
    const r = seeded(42);
    return Array.from({ length: 46 }, () => ({ x: r() * 100, y: r() * 60, s: 0.4 + r() * 0.9, o: 0.15 + r() * 0.35 }));
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <LinearGradient colors={[a, b, t.bg]} locations={[0, 0.38, 0.75]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      {period === 'night' && t.mode === 'dark' && (
        <Svg style={StyleSheet.absoluteFill} viewBox="0 0 100 100" preserveAspectRatio="none">
          {stars.map((s, i) => <Circle key={i} cx={s.x} cy={s.y} r={s.s * 0.18} fill="#FFFFFF" opacity={s.o} />)}
        </Svg>
      )}
    </View>
  );
}
