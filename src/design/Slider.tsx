import React, { useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useTheme } from './ui';
import { haptic } from './haptics';

/** A smooth 0..1 slider. Fires a soft haptic at each quarter. */
export function Slider({ value, onChange, color, label }: { value: number; onChange: (v: number) => void; color?: string; label: string }) {
  const t = useTheme();
  const [w, setW] = useState(1);
  const x = useSharedValue(value);
  const lastStep = useSharedValue(Math.round(value * 4));
  const c = color ?? t.accent;

  const set = (v: number) => onChange(Math.round(v * 100) / 100);
  const tick = () => haptic.select();
  const update = (px: number) => {
    'worklet';
    const v = Math.min(1, Math.max(0, px / w));
    x.value = v;
    const step = Math.round(v * 4);
    if (step !== lastStep.value) { lastStep.value = step; runOnJS(tick)(); }
  };
  const pan = Gesture.Pan()
    .onBegin((e) => update(e.x))
    .onUpdate((e) => update(e.x))
    .onFinalize(() => runOnJS(set)(x.value));

  const fill = useAnimatedStyle(() => ({ width: `${x.value * 100}%` }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * w - 14 }] }));

  return (
    <GestureDetector gesture={pan}>
      <View
        onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
        style={{ height: 44, justifyContent: 'center' }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const v = Math.min(1, Math.max(0, value + (e.nativeEvent.actionName === 'increment' ? 0.25 : -0.25)));
          x.value = v;
          onChange(v);
        }}
      >
        <View style={{ height: 6, borderRadius: 3, backgroundColor: t.line, overflow: 'hidden' }}>
          <Animated.View style={[{ height: 6, backgroundColor: c }, fill]} />
        </View>
        <Animated.View style={[{ position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: t.text, borderWidth: 3, borderColor: c }, knob]} />
      </View>
    </GestureDetector>
  );
}
