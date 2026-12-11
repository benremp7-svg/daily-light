import React, { useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { EMOTION_MAP } from '../content/emotions';
import { dateKey, fromKey } from '../lib/date';
import type { DayRecord } from '../lib/model';
import { morningValence, valence } from '../lib/stats';
import { useTheme } from '../design/ui';
import { fonts, moodGray } from '../design/tokens';

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

/** Year in Pixels: months across, days down. Each square is that day's main feeling. */
export function YearPixels({ days, year }: { days: Record<string, DayRecord>; year: number }) {
  const t = useTheme();
  const [w, setW] = useState(300);
  const labelW = 16;
  const cell = Math.floor((w - labelW) / 12);
  const sq = cell - 3;
  return (
    <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      <View style={{ flexDirection: 'row', marginLeft: labelW, marginBottom: 4 }}>
        {MONTHS.map((m, i) => <Text key={i} style={{ width: cell, textAlign: 'center', fontFamily: fonts.medium, fontSize: 9.5, color: t.faint }}>{m}</Text>)}
      </View>
      <Svg width={w} height={31 * cell}>
        {Array.from({ length: 12 }, (_, m) =>
          Array.from({ length: 31 }, (_, d) => {
            const date = new Date(year, m, d + 1);
            if (date.getMonth() !== m) return null;
            const e = days[dateKey(date)]?.entry;
            return <Rect key={`${m}-${d}`} x={labelW + m * cell + 1.5} y={d * cell + 1.5} width={sq} height={sq} rx={sq * 0.28} fill={e ? EMOTION_MAP[e.primary].color : t.empty} />;
          })
        )}
      </Svg>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, marginLeft: labelW }} accessible accessibilityLabel="Lighter squares are lighter days, darker squares are heavier days">
        <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>heavier</Text>
        {[-2, -1, 0, 1, 2].map((v) => <View key={v} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: moodGray(v) }} />)}
        <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>lighter</Text>
      </View>
      <View style={{ position: 'absolute', left: 0, top: 18 }}>
        {[1, 10, 20, 31].map((d) => <Text key={d} style={{ position: 'absolute', top: (d - 1) * cell + cell / 2 - 7, fontFamily: fonts.medium, fontSize: 9, color: t.faint }}>{d}</Text>)}
      </View>
    </View>
  );
}

type Pt = { label: string; v: number | null; color?: string };

function smooth(points: [number, number][]) {
  if (points.length < 2) return '';
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

/** Mood over time. Neutral line; dots are the emotion colors. No numbers, just "lighter" and "heavier". */
export function MoodLine({ series, second, height = 170 }: { series: Pt[]; second?: Pt[]; height?: number }) {
  const t = useTheme();
  const [w, setW] = useState(300);
  const pad = 10;
  const y = (v: number) => pad + ((2 - v) / 4) * (height - pad * 2);
  const x = (i: number) => (series.length <= 1 ? w / 2 : 30 + (i / (series.length - 1)) * (w - 40));
  const pts = series.map((p, i) => (p.v == null ? null : ([x(i), y(p.v)] as [number, number]))).filter(Boolean) as [number, number][];
  const pts2 = second?.map((p, i) => (p.v == null ? null : ([x(i), y(p.v)] as [number, number]))).filter(Boolean) as [number, number][] | undefined;
  const line = smooth(pts);
  const area = pts.length > 1 ? `${line} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z` : '';
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Svg width={w} height={height}>
        <Defs>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={t.accent} stopOpacity={0.22} />
            <Stop offset="1" stopColor={t.accent} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Line x1={30} x2={w} y1={y(0)} y2={y(0)} stroke={t.line} strokeDasharray="3 5" />
        {area ? <Path d={area} fill="url(#fade)" /> : null}
        {pts2 && pts2.length > 1 && <Path d={smooth(pts2)} stroke={t.faint} strokeWidth={1.5} strokeDasharray="4 5" fill="none" />}
        {line ? <Path d={line} stroke={t.text} strokeOpacity={0.7} strokeWidth={1.6} fill="none" /> : null}
        {series.map((p, i) => (p.v == null ? null : <Circle key={i} cx={x(i)} cy={y(p.v)} r={series.length > 40 ? 2.2 : 4} fill={p.color ?? t.text} />))}
      </Svg>
      <Text style={{ position: 'absolute', left: 0, top: 2, fontFamily: fonts.medium, fontSize: 9.5, color: t.faint }}>lighter</Text>
      <Text style={{ position: 'absolute', left: 0, top: height - 14, fontFamily: fonts.medium, fontSize: 9.5, color: t.faint }}>heavier</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginLeft: 30, marginTop: 4 }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>{series[0]?.label}</Text>
        <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>{series[series.length - 1]?.label}</Text>
      </View>
    </View>
  );
}

export function seriesFor(days: Record<string, DayRecord>, keys: string[], fmt: (k: string) => string): { night: Pt[]; morning: Pt[] } {
  return {
    night: keys.map((k) => {
      const d = days[k];
      return { label: fmt(k), v: d ? valence(d) : null, color: d?.entry ? EMOTION_MAP[d.entry.primary].color : undefined };
    }),
    morning: keys.map((k) => ({ label: fmt(k), v: days[k] ? morningValence(days[k]) : null })),
  };
}

/** Weekly averages for the year view. */
export function weeklySeries(days: Record<string, DayRecord>, keys: string[]): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < keys.length; i += 7) {
    const chunk = keys.slice(i, i + 7).map((k) => days[k]).filter((d) => d?.entry) as DayRecord[];
    const v = chunk.length ? chunk.reduce((a, d) => a + valence(d)!, 0) / chunk.length : null;
    out.push({ label: fromKey(keys[i]).toLocaleDateString('en-US', { month: 'short' }), v });
  }
  return out;
}

/** A thin progress ring. */
export function Ring({ value, size = 72, label }: { value: number; size?: number; label?: string }) {
  const t = useTheme();
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.line} strokeWidth={3} fill="none" />
        {value > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.accent} strokeWidth={3} fill="none" strokeDasharray={`${c * Math.min(1, value)} ${c}`} strokeLinecap="round" />}
      </Svg>
      {!!label && <Text style={{ fontFamily: fonts.serif, fontSize: size * 0.26, color: t.text }}>{label}</Text>}
    </View>
  );
}

/** Words sized by how often you used them. */
export function WordCloud({ words }: { words: [string, number][] }) {
  const t = useTheme();
  if (!words.length) return null;
  const max = words[0][1];
  const shuffled = words.slice(0, 24).map((w, i) => ({ w, k: (i * 7919) % 24 })).sort((a, b) => a.k - b.k).map((x) => x.w);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 10, rowGap: 4 }}>
      {shuffled.map(([w, n]) => {
        const s = n / max;
        return (
          <Text key={w} style={{ fontFamily: s > 0.6 ? fonts.serifMedium : fonts.serif, fontSize: 13 + s * 22, color: s > 0.6 ? t.text : s > 0.3 ? t.muted : t.faint }}>{w}</Text>
        );
      })}
    </View>
  );
}

/** Simple vertical bars (words, pages, scores). Values are shown as the max label only, to stay calm and uncluttered. */
export function Bars({ values, labels, height = 110, unit = '' }: { values: number[]; labels?: [string, string]; height?: number; unit?: string }) {
  const t = useTheme();
  const [w, setW] = useState(300);
  const max = Math.max(1, ...values);
  const gap = values.length > 20 ? 2 : 4;
  const bw = Math.max(2, (w - gap * (values.length - 1)) / Math.max(1, values.length));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint, marginBottom: 4 }}>{Math.round(max).toLocaleString()}{unit}</Text>
      <Svg width={w} height={height}>
        <Line x1={0} x2={w} y1={height - 0.5} y2={height - 0.5} stroke={t.line} />
        {values.map((v, i) => {
          const h = v ? Math.max(3, (v / max) * (height - 4)) : 0;
          return h ? <Rect key={i} x={i * (bw + gap)} y={height - h} width={bw} height={h} rx={Math.min(3, bw / 2)} fill={t.accent} opacity={0.85} /> : null;
        })}
      </Svg>
      {labels && (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>{labels[0]}</Text>
          <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>{labels[1]}</Text>
        </View>
      )}
    </View>
  );
}

/** Horizontal bars with labels, for "concepts learned per topic". */
export function LabeledBars({ rows }: { rows: { label: string; value: number }[] }) {
  const t = useTheme();
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <View style={{ gap: 9 }}>
      {rows.map((r) => (
        <View key={r.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityLabel={`${r.label}: ${r.value}`}>
          <Text numberOfLines={1} style={{ width: 112, fontFamily: fonts.medium, fontSize: 12, color: t.muted }}>{r.label}</Text>
          <View style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: t.line, overflow: 'hidden' }}>
            <View style={{ width: `${(r.value / max) * 100}%`, height: 8, borderRadius: 4, backgroundColor: t.accent }} />
          </View>
          <Text style={{ width: 22, textAlign: 'right', fontFamily: fonts.semibold, fontSize: 12, color: t.text }}>{r.value}</Text>
        </View>
      ))}
    </View>
  );
}
