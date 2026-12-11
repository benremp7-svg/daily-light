import React from 'react';
import {
  Image, Pressable, PressableProps, ScrollView, ScrollViewProps, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle,
  useColorScheme,
} from 'react-native';
import Animated, {
  FadeInDown, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../lib/store';
import { fonts, makeTheme, radius, Theme } from './tokens';
import { haptic } from './haptics';

export function useTheme(): Theme {
  const sys = useColorScheme();
  const { state } = useStore();
  const { theme } = state.settings;
  const mode = theme === 'system' ? (sys === 'light' ? 'light' : 'dark') : theme;
  return makeTheme(mode);
}

export { useReducedMotion };

// ── Type ───────────────────────────────────────────────────────────
type TP = TextProps & { style?: StyleProp<TextStyle> };
const mk = (base: (t: Theme) => TextStyle) =>
  function T(p: TP) {
    const t = useTheme();
    return <Text {...p} style={[base(t), p.style]} />;
  };

/** Big serif display: greetings, verses, headlines. */
export const Display = mk((t) => ({ fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: t.text }));
export const Title = mk((t) => ({ fontFamily: fonts.serifMedium, fontSize: 22, lineHeight: 28, letterSpacing: -0.3, color: t.text }));
export const Body = mk((t) => ({ fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: t.text }));
export const Strong = mk((t) => ({ fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: t.text }));
export const Muted = mk((t) => ({ fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: t.muted }));
/** Small caps, wide tracking (0.12em). */
export const Kicker = mk((t) => ({
  fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase', color: t.muted,
}));

// ── Surfaces ───────────────────────────────────────────────────────
export function Card({ children, style, raised }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; raised?: boolean }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: raised ? t.raised : t.surface, borderRadius: radius.lg, padding: 20,
          borderWidth: StyleSheet.hairlineWidth, borderColor: t.line,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Rises and fades in on a stagger. Turns off automatically with Reduce Motion. */
export function Rise({ children, i = 0, style }: { children: React.ReactNode; i?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18).stiffness(140).delay(60 + i * 70).reduceMotion(ReduceMotion.System)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}

const OUTER_KEYS = new Set(['flex', 'flexGrow', 'flexShrink', 'flexBasis', 'width', 'minWidth', 'maxWidth', 'alignSelf', 'position', 'top', 'left', 'right', 'bottom', 'zIndex']);

/** Pressable with a spring press-in and a light haptic. */
export function Press({
  style, children, haptics = 'tap', scaleTo = 0.97, ...rest
}: PressableProps & { style?: StyleProp<ViewStyle>; children: React.ReactNode; haptics?: keyof typeof haptic | false; scaleTo?: number }) {
  const reduced = useReducedMotion();
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  // Layout props (flex, width, margins, alignSelf) belong on the Pressable so tiles size correctly in rows.
  const flat = (StyleSheet.flatten(style) ?? {}) as Record<string, any>;
  const outer: Record<string, any> = {};
  const inner: Record<string, any> = {};
  for (const [k, v] of Object.entries(flat)) (OUTER_KEYS.has(k) || k.startsWith('margin') ? outer : inner)[k] = v;
  if (outer.flex != null || outer.flexGrow != null || outer.width != null) inner.flexGrow = 1;
  return (
    <Pressable
      {...rest}
      style={outer}
      onPressIn={(e) => { if (!reduced) s.value = withSpring(scaleTo, { damping: 20, stiffness: 400 }); rest.onPressIn?.(e); }}
      onPressOut={(e) => { if (!reduced) s.value = withSpring(1, { damping: 14, stiffness: 260 }); rest.onPressOut?.(e); }}
      onPress={(e) => { if (haptics) (haptic[haptics] as () => void)(); rest.onPress?.(e); }}
    >
      <Animated.View style={[a, inner]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Button({
  title, onPress, kind = 'primary', disabled, style, small, icon,
}: {
  title: string; onPress: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; disabled?: boolean;
  style?: StyleProp<ViewStyle>; small?: boolean; icon?: React.ReactNode;
}) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : kind === 'secondary' ? t.raised : 'transparent';
  const fg = kind === 'primary' ? t.onAccent : t.text;
  return (
    <Press
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      style={[
        {
          backgroundColor: bg, borderRadius: 999, paddingVertical: small ? 9 : 15, paddingHorizontal: small ? 15 : 22,
          alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, opacity: disabled ? 0.35 : 1,
          // Danger is an outlined button with a strong border (no red: the app is black and gray only).
          borderWidth: kind === 'ghost' ? 1 : kind === 'danger' ? 1.5 : 0, borderColor: kind === 'danger' ? t.text : t.line,
        },
        style,
      ]}
    >
      {icon}
      <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: small ? 13.5 : 15.5, letterSpacing: 0.1 }}>{title}</Text>
    </Press>
  );
}

export function Chip({ label, on, onPress, color }: { label: string; on: boolean; onPress: () => void; color?: string }) {
  const t = useTheme();
  return (
    <Press
      haptics="select"
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      style={{
        borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1,
        borderColor: on ? color ?? t.text : t.line, backgroundColor: on ? color ?? t.text : 'transparent',
      }}
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: on ? t.bg : t.text }}>{label}</Text>
    </Press>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: t.raised, borderRadius: 999, padding: 3 }}>
      {options.map(([v, label]) => (
        <Press
          key={v}
          haptics="select"
          onPress={() => onChange(v)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === v }}
          style={{ paddingVertical: 8, paddingHorizontal: 6, borderRadius: 999, backgroundColor: value === v ? t.surface : 'transparent', alignItems: 'center' }}
          scaleTo={0.98}
        >
          <Text numberOfLines={1} style={{ fontFamily: fonts.semibold, fontSize: 12.5, color: value === v ? t.text : t.muted }}>{label}</Text>
        </Press>
      )).map((el, i) => <View key={i} style={{ flex: 1 }}>{el}</View>)}
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: t.line, marginVertical: 16 }, style]} />;
}

export function SectionHeader({ kicker, title, right }: { kicker?: string; title: string; right?: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: 4, marginBottom: 10 }}>
      <View style={{ flex: 1 }}>
        {kicker && <Kicker style={{ marginBottom: 4 }}>{kicker}</Kicker>}
        <Title>{title}</Title>
      </View>
      {right}
    </View>
  );
}

/** Film grain, about 3% opacity, for a printed feel. */
export function Grain() {
  return (
    <Image
      source={require('../../assets/grain.png')}
      resizeMode="repeat"
      style={[StyleSheet.absoluteFill, { opacity: 0.035, width: '100%', height: '100%' }]}
      pointerEvents="none"
    />
  );
}

/** Standard tab screen: background, grain, optional backdrop, and room for the floating tab bar. */
export function Screen({
  children, backdrop, scroll = true, contentStyle, ...rest
}: { children: React.ReactNode; backdrop?: React.ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle> } & ScrollViewProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {backdrop}
      <Grain />
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          {...rest}
          contentContainerStyle={[{ paddingTop: insets.top + 18, paddingHorizontal: 16, paddingBottom: insets.bottom + 110, gap: 14 }, contentStyle]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingTop: insets.top }, contentStyle]}>{children}</View>
      )}
    </View>
  );
}

/** A row in a settings-style list. */
export function Row({ title, sub, right, onPress }: { title: string; sub?: string; right?: React.ReactNode; onPress?: () => void }) {
  const t = useTheme();
  const inner = (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, gap: 12 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 15.5, color: t.text }}>{title}</Text>
        {!!sub && <Muted style={{ fontSize: 13, marginTop: 2 }}>{sub}</Muted>}
      </View>
      {right}
    </View>
  );
  return onPress ? <Press onPress={onPress} accessibilityRole="button" scaleTo={0.99}>{inner}</Press> : inner;
}
