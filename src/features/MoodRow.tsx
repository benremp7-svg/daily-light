import React from 'react';
import { Text, View } from 'react-native';
import { MORNING_MOODS } from '../content/emotions';
import { EmotionFace } from '../design/EmotionFace';
import { Press, useTheme } from '../design/ui';
import { fonts } from '../design/tokens';

export function MoodRow({ onPick, value, big }: { onPick: (v: number) => void; value?: number; big?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {MORNING_MOODS.map((m) => (
        <Press key={m.value} haptics="select" onPress={() => onPick(m.value)} accessibilityLabel={m.label} style={{ alignItems: 'center', gap: 6, opacity: value && value !== m.value ? 0.45 : 1 }}>
          <EmotionFace emotion={m.emotion} size={big ? 52 : 42} alive={value === m.value} />
          <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.muted }}>{m.label}</Text>
        </Press>
      ))}
    </View>
  );
}

