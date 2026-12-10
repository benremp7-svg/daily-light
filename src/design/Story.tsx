import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, FadeIn, FadeOut, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, Grain, Press } from './ui';
import { CloseIcon, ShareIcon } from './Icons';
import { haptic } from './haptics';

/**
 * Full-screen, tap-through story with progress bars (tap right = next, left = back).
 * `autoMs` auto-advances (used for recaps); interactive slides like the brief leave it off.
 */
export function Story({
  slides, onClose, autoMs, backdrop, onShare, startAt = 0,
}: {
  slides: React.ReactNode[]; onClose: () => void; autoMs?: number; backdrop?: React.ReactNode;
  onShare?: (index: number) => void; startAt?: number;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [i, setI] = useState(startAt);
  const progress = useSharedValue(0);
  const iRef = useRef(i);
  iRef.current = i;

  const go = (n: number) => {
    if (n < 0) return;
    if (n >= slides.length) { onClose(); return; }
    haptic.select();
    setI(n);
  };

  useEffect(() => {
    cancelAnimation(progress);
    progress.value = 0;
    if (autoMs) {
      progress.value = withTiming(1, { duration: autoMs, easing: Easing.linear }, (done) => {
        if (done) runOnJS(go)(iRef.current + 1);
      });
    } else {
      progress.value = withTiming(1, { duration: reduced ? 0 : 350 });
    }
  }, [i]);

  const bar = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {backdrop}
      <Grain />
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 14, flexDirection: 'row', gap: 4 }}>
        {slides.map((_, k) => (
          <View key={k} style={{ flex: 1, height: 2.5, borderRadius: 2, backgroundColor: t.line, overflow: 'hidden' }}>
            {k < i && <View style={[StyleSheet.absoluteFill, { backgroundColor: t.text }]} />}
            {k === i && <Animated.View style={[{ height: '100%', backgroundColor: t.text }, bar]} />}
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 6, paddingHorizontal: 10, paddingTop: 8, zIndex: 3 }}>
        {onShare && (
          <Press onPress={() => onShare(i)} accessibilityLabel="Share this" style={{ padding: 8 }}>
            <ShareIcon color={t.text} />
          </Press>
        )}
        <Press onPress={onClose} accessibilityLabel="Close" style={{ padding: 8 }}>
          <CloseIcon color={t.text} />
        </Press>
      </View>

      <View style={{ flex: 1 }}>
        {/* Tap zones sit behind the slide; interactive controls on the slide win. */}
        <View style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
          <Pressable style={{ flex: 1 }} onPress={() => go(i - 1)} accessibilityLabel="Previous" />
          <Pressable style={{ flex: 2 }} onPress={() => go(i + 1)} accessibilityLabel="Next" />
        </View>
        <Animated.View
          key={i}
          entering={reduced ? undefined : FadeIn.duration(380)}
          exiting={reduced ? undefined : FadeOut.duration(160)}
          style={{ flex: 1, paddingHorizontal: 28, justifyContent: 'center' }}
          pointerEvents="box-none"
        >
          {slides[i]}
        </Animated.View>
      </View>
      <View style={{ height: insets.bottom + 24 }} />
    </View>
  );
}
