import React, { useEffect } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import Animated, {
  Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { EmotionKey, EMOTION_MAP } from '../content/emotions';

const INK = '#0E0E0E';
const st = { stroke: INK, strokeWidth: 4.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

function eyes(key: EmotionKey) {
  const dots = (y = 42, r = 4) => (<><Circle cx={36} cy={y} r={r} fill={INK} /><Circle cx={64} cy={y} r={r} fill={INK} /></>);
  switch (key) {
    case 'proud': return <><Path d="M29 44 Q36 36 43 44" {...st} /><Path d="M57 44 Q64 36 71 44" {...st} /></>;
    case 'grateful':
    case 'calm': return <><Path d="M29 42 Q36 48 43 42" {...st} /><Path d="M57 42 Q64 48 71 42" {...st} /></>;
    case 'tired': return <><Path d="M29 44 L43 44" {...st} /><Path d="M57 44 L71 44" {...st} /></>;
    case 'bored': return <><Path d="M29 41 L43 41" {...st} /><Path d="M57 41 L71 41" {...st} /><Circle cx={40} cy={45} r={3} fill={INK} /><Circle cx={68} cy={45} r={3} fill={INK} /></>;
    case 'lonely': return dots(46);
    case 'anxious': return <><Circle cx={36} cy={43} r={5} {...st} strokeWidth={3.4} /><Circle cx={64} cy={43} r={5} {...st} strokeWidth={3.4} /></>;
    case 'angry': return dots(45);
    default: return dots();
  }
}

function rest(key: EmotionKey) {
  switch (key) {
    case 'happy': return <Path d="M32 60 Q50 76 68 60" {...st} />;
    case 'excited': return <><Path d="M28 31 L42 28" {...st} /><Path d="M58 28 L72 31" {...st} /><Path d="M31 58 Q50 84 69 58 Z" {...st} fill={INK} /></>;
    case 'proud': return <Path d="M36 62 Q50 72 64 62" {...st} />;
    case 'grateful': return <><Path d="M36 61 Q50 72 64 61" {...st} /><Circle cx={26} cy={56} r={4} fill={INK} opacity={0.16} /><Circle cx={74} cy={56} r={4} fill={INK} opacity={0.16} /></>;
    case 'calm': return <Path d="M40 63 Q50 68 60 63" {...st} />;
    case 'okay': return <Path d="M38 64 L62 64" {...st} />;
    case 'tired': return <><Path d="M30 50 Q36 53 42 50" {...st} strokeWidth={2.4} opacity={0.5} /><Path d="M58 50 Q64 53 70 50" {...st} strokeWidth={2.4} opacity={0.5} /><Circle cx={50} cy={66} r={5} {...st} /></>;
    case 'bored': return <Path d="M42 65 L64 63" {...st} />;
    case 'sad': return <><Path d="M28 34 L41 30" {...st} /><Path d="M59 30 L72 34" {...st} /><Path d="M34 68 Q50 56 66 68" {...st} /></>;
    case 'lonely': return <Path d="M40 67 Q50 61 60 67" {...st} />;
    case 'anxious': return <><Path d="M28 30 Q35 25 42 31" {...st} /><Path d="M58 31 Q65 25 72 30" {...st} /><Path d="M33 65 Q38 60 42 65 Q46 70 50 65 Q54 60 58 65 Q62 70 67 65" {...st} /></>;
    case 'stressed': return <><Path d="M28 34 L41 30" {...st} /><Path d="M59 30 L72 34" {...st} /><Path d="M32 64 L39 59 L45 66 L50 59 L55 66 L61 59 L68 64" {...st} /></>;
    case 'angry': return <><Path d="M28 30 L43 37" {...st} /><Path d="M57 37 L72 30" {...st} /><Path d="M35 68 Q50 58 65 68" {...st} /></>;
  }
}

const closedEyes = (<><Path d="M29 43 Q36 47 43 43" {...st} /><Path d="M57 43 Q64 47 71 43" {...st} /></>);
const hasOpenEyes = (k: EmotionKey) => !['proud', 'grateful', 'calm', 'tired', 'bored'].includes(k);

/** Line-art face on a jewel-tone disc. When `alive`, it bounces once and blinks every few seconds. */
export function EmotionFace({ emotion, size = 48, alive = false }: { emotion: EmotionKey; size?: number; alive?: boolean }) {
  const reduced = useReducedMotion();
  const color = EMOTION_MAP[emotion].color;
  const scale = useSharedValue(1);
  const blink = useSharedValue(0);

  useEffect(() => {
    if (!alive || reduced) { scale.value = 1; blink.value = 0; return; }
    scale.value = withSequence(withSpring(1.12, { damping: 6, stiffness: 300 }), withSpring(1, { damping: 10 }));
    blink.value = withRepeat(
      withSequence(withDelay(2600, withTiming(1, { duration: 70 })), withTiming(0, { duration: 110, easing: Easing.out(Easing.quad) })),
      -1
    );
  }, [alive, reduced]);

  const wrap = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const open = useAnimatedStyle(() => ({ opacity: 1 - blink.value }));
  const shut = useAnimatedStyle(() => ({ opacity: blink.value }));
  const blinks = hasOpenEyes(emotion);

  return (
    <Animated.View style={[{ width: size, height: size }, wrap]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{ position: 'absolute' }}>
        <Circle cx={50} cy={50} r={48} fill={color} />
        {rest(emotion)}
      </Svg>
      <Animated.View style={[{ position: 'absolute', width: size, height: size }, blinks ? open : null]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">{eyes(emotion)}</Svg>
      </Animated.View>
      {blinks && (
        <Animated.View style={[{ position: 'absolute', width: size, height: size }, shut]}>
          <Svg width={size} height={size} viewBox="0 0 100 100">{closedEyes}</Svg>
        </Animated.View>
      )}
    </Animated.View>
  );
}

export function EmotionDot({ emotion, size = 10 }: { emotion: EmotionKey; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: EMOTION_MAP[emotion].color }} />;
}
