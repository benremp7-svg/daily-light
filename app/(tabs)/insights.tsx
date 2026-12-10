import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { EMOTION_MAP } from '../../src/content/emotions';
import { addDays, fromKey } from '../../src/lib/date';
import { checkins, goalStats, monthRange, morningValence, patterns, summarize, valence } from '../../src/lib/stats';
import { Card, Display, Kicker, Muted, Press, Rise, Screen, Segmented, SectionHeader, Strong, useTheme } from '../../src/design/ui';
import { EmotionFace } from '../../src/design/EmotionFace';
import { ChevronIcon } from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { MoodLine, Ring, seriesFor, weeklySeries, WordCloud, YearPixels } from '../../src/features/charts';
import { GrowthInsights } from '../../src/features/growth/GrowthInsights';

const CAT: Record<string, string> = { body: 'Body', mind: 'Mind', people: 'People', growth: 'Growth', faith: 'Faith', sports: 'Sports' };

/** Renders *word* as emphasized text. */
function Rich({ text }: { text: string }) {
  const t = useTheme();
  return (
    <Text style={{ fontFamily: fonts.serif, fontSize: 18, lineHeight: 26, color: t.text }}>
      {text.split(/(\*[^*]+\*)/g).map((p, i) => p.startsWith('*') ? <Text key={i} style={{ fontFamily: fonts.serifItalic, color: t.accent }}>{p.slice(1, -1)}</Text> : p)}
    </Text>
  );
}

export default function Insights() {
  const t = useTheme();
  const router = useRouter();
  const { state, today } = useStore();
  const [range, setRange] = useState<'week' | 'month' | 'year'>('month');
  const now = fromKey(today);
  const n = range === 'week' ? 7 : range === 'month' ? 30 : 364;
  const keys = Array.from({ length: n }, (_, i) => addDays(today, i - n + 1));
  const fmt = (k: string) => fromKey(k).toLocaleDateString('en-US', range === 'week' ? { weekday: 'short' } : { month: 'short', day: 'numeric' });
  const { night, morning } = seriesFor(state.days, keys, fmt);
  const lineSeries = range === 'year' ? weeklySeries(state.days, keys) : night;
  const total = checkins(state.days).length;
  const pats = patterns(state.days);
  const m = monthRange(now.getFullYear(), now.getMonth());
  const month = summarize(state.days, m.from, m.to);
  const g = goalStats(state.days);

  // Morning vs night over the last 14 days.
  const mk = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
  const mvn = seriesFor(state.days, mk, (k) => fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
  const pairs = mk.map((k) => state.days[k]).filter((d) => d?.entry && d.morningMood);
  const diff = pairs.length ? pairs.reduce((a, d) => a + (valence(d!)! - morningValence(d!)!), 0) / pairs.length : 0;

  return (
    <Screen>
      <Rise i={0}>
        <View style={{ paddingHorizontal: 4 }}>
          <Kicker>Insights</Kicker>
          <Display style={{ marginTop: 6 }}>How things have been going.</Display>
        </View>
      </Rise>

      <Rise i={1}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StoryTile title="Week in review" sub="Your week, in colors" onPress={() => router.push({ pathname: '/story/[kind]', params: { kind: 'week' } })} />
          <StoryTile title="Monthly recap" sub={now.toLocaleDateString('en-US', { month: 'long' })} onPress={() => router.push({ pathname: '/story/[kind]', params: { kind: 'month' } })} />
        </View>
      </Rise>

      <Rise i={2}>
        <Card>
          <SectionHeader kicker="Mood over time" title={range === 'year' ? 'This year, by week' : range === 'month' ? 'Last 30 days' : 'This week'} />
          <Segmented value={range} onChange={setRange} options={[['week', 'Week'], ['month', 'Month'], ['year', 'Year']]} />
          <View style={{ marginTop: 16 }}>
            {total ? <MoodLine series={lineSeries} /> : <Muted>Check in a few evenings and your line will start to draw itself.</Muted>}
          </View>
        </Card>
      </Rise>

      <Rise i={3}>
        <Card>
          <SectionHeader kicker="Morning vs night" title="How days start and end" />
          {pairs.length >= 3 ? (
            <>
              <MoodLine series={mvn.night} second={mvn.morning} height={130} />
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 10 }}>
                <Legend dash={false} label="Evening" />
                <Legend dash label="Morning" />
              </View>
              <Muted style={{ marginTop: 10 }}>
                {diff > 0.25 ? 'Your evenings are usually a little brighter than your mornings. You warm up as the day goes.' : diff < -0.25 ? 'Mornings tend to start brighter. Evenings can be a good time to slow down and recharge.' : 'Your mornings and evenings are pretty even. Steady is good.'}
              </Muted>
            </>
          ) : <Muted>Tap a morning mood in your brief and check in at night. After a few days you'll see both here.</Muted>}
        </Card>
      </Rise>

      <Rise i={4}>
        <Card>
          <SectionHeader kicker="Patterns" title="What tends to help" />
          {pats.length ? (
            <View style={{ gap: 14 }}>{pats.map((p, i) => <Rich key={i} text={p} />)}</View>
          ) : (
            <Muted>Patterns show up after about two weeks of check-ins ({Math.min(total, 14)}/14). No rush.</Muted>
          )}
        </Card>
      </Rise>

      <Rise i={5}>
        <Card>
          <SectionHeader kicker="Year in pixels" title={String(now.getFullYear())} />
          <YearPixels days={state.days} year={now.getFullYear()} />
        </Card>
      </Rise>

      <Rise i={6}>
        <Card>
          <SectionHeader kicker={now.toLocaleDateString('en-US', { month: 'long' })} title="Your words" />
          {month.wordCounts.length ? <WordCloud words={month.wordCounts} /> : <Muted>Words you tap at night will gather here.</Muted>}
          {month.topEmotion && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 }}>
              <EmotionFace emotion={month.topEmotion} size={36} />
              <Muted>Felt most often: <Text style={{ color: t.text, fontFamily: fonts.semibold }}>{EMOTION_MAP[month.topEmotion].label}</Text></Muted>
            </View>
          )}
        </Card>
      </Rise>

      <Rise i={7}>
        <Card>
          <SectionHeader kicker="Goals" title="Small steps, adding up" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <Ring value={g.rate} size={84} label={`${g.done}`} />
            <View style={{ flex: 1, gap: 6 }}>
              <Strong>{g.done} {g.done === 1 ? 'goal' : 'goals'} done</Strong>
              <Muted>{g.sizes.small} small · {g.sizes.medium} medium · {g.sizes.big} big</Muted>
              {g.topCategories.length > 0 && <Muted>Favorites: {g.topCategories.map((c) => CAT[c]).join(', ')}</Muted>}
            </View>
          </View>
          <Muted style={{ marginTop: 14 }}>Every one of those counts.</Muted>
        </Card>
      </Rise>

      {state.settings.growthEnabled && <GrowthInsights />}
    </Screen>
  );
}

function Legend({ dash, label }: { dash: boolean; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 16, height: 0, borderTopWidth: 1.5, borderStyle: dash ? 'dashed' : 'solid', borderColor: dash ? t.faint : t.text }} />
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
    </View>
  );
}

function StoryTile({ title, sub, onPress }: { title: string; sub: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={title}>
      <View style={{ padding: 16, borderRadius: 20, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line, minHeight: 100, justifyContent: 'space-between' }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: t.accent }} />
        <View>
          <Text style={{ fontFamily: fonts.serifMedium, fontSize: 17, color: t.text }}>{title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Muted style={{ fontSize: 12.5 }}>{sub}</Muted>
            <ChevronIcon color={t.faint} size={15} />
          </View>
        </View>
      </View>
    </Press>
  );
}
