import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../lib/store';
import { EMOTION_MAP } from '../content/emotions';
import { dateKey, fromKey } from '../lib/date';
import { Card, Press, useTheme } from '../design/ui';
import { ChevronIcon } from '../design/Icons';
import { fonts } from '../design/tokens';

/** Month mosaic of mood colors. Tap a day to open everything from it. */
export function MoodCalendar() {
  const t = useTheme();
  const router = useRouter();
  const { state, today } = useStore();
  const now = fromKey(today);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const first = new Date(ym.y, ym.m, 1);
  const n = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: n }, (_, i) => dateKey(new Date(ym.y, ym.m, i + 1)))];
  while (cells.length % 7) cells.push(null);
  const shift = (d: number) => setYm(({ y, m }) => { const x = new Date(y, m + d, 1); return { y: x.getFullYear(), m: x.getMonth() }; });
  const isNow = ym.y === now.getFullYear() && ym.m === now.getMonth();

  return (
    <Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <Press onPress={() => shift(-1)} accessibilityLabel="Previous month" hitSlop={10}><ChevronIcon color={t.text} dir="left" /></Press>
        <Text style={{ fontFamily: fonts.serifMedium, fontSize: 18, color: t.text }}>{first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
        <Press onPress={() => !isNow && shift(1)} accessibilityLabel="Next month" hitSlop={10} style={{ opacity: isNow ? 0.25 : 1 }}><ChevronIcon color={t.text} /></Press>
      </View>
      <View style={{ flexDirection: 'row' }}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
          <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 10.5, color: t.faint, marginBottom: 6 }}>{w}</Text>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((k, i) => {
          if (!k) return <View key={i} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
          const d = state.days[k];
          const e = d?.entry;
          const future = k > today;
          return (
            <View key={k} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 3 }}>
              <Press disabled={future || !d} haptics="select" onPress={() => router.push({ pathname: '/page/[name]', params: { name: 'day', date: k } })}
                accessibilityLabel={`${fromKey(k).toDateString()}${e ? `, ${EMOTION_MAP[e.primary].label}` : ''}`}
                style={{ flex: 1, borderRadius: 9, backgroundColor: e ? EMOTION_MAP[e.primary].color : t.empty, opacity: future ? 0.3 : 1, alignItems: 'center', justifyContent: 'center', borderWidth: k === today ? 1.5 : 0, borderColor: t.text }}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: e ? 'rgba(11,11,12,0.7)' : t.faint }}>{fromKey(k).getDate()}</Text>
                {e?.secondary && <View style={{ position: 'absolute', right: 3, bottom: 3, width: 7, height: 7, borderRadius: 4, backgroundColor: EMOTION_MAP[e.secondary].color, borderWidth: 1, borderColor: 'rgba(255,255,255,0.7)' }} />}
              </Press>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
