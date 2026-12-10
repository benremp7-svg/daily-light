import React from 'react';
import { Text, View } from 'react-native';
import { useStore } from '../../lib/store';
import { TOPIC_ORDER, TOPICS } from '../../content/concepts';
import { conceptStats, growthExtras, pagesOn, wordsOn } from '../../lib/growth';
import { addDays, fromKey } from '../../lib/date';
import { Card, Muted, Rise, SectionHeader, useTheme } from '../../design/ui';
import { fonts } from '../../design/tokens';
import { Bars, LabeledBars } from '../charts';

const short = (k: string) => fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** Insights → Growth: concepts per topic, words and pages over 30 days, and the mental-math best-score trend. */
export function GrowthInsights() {
  const t = useTheme();
  const { state, today } = useStore();
  const stats = conceptStats(state);
  const keys = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));
  const words = keys.map((k) => wordsOn(state, k));
  const pages = keys.map((k) => pagesOn(state.growthDays[k]));
  // Best mental-math score per practice day, last 20 practice days.
  const byDay = new Map<string, number>();
  for (const m of growthExtras(state).math) byDay.set(m.date, Math.max(byDay.get(m.date) ?? 0, m.score));
  const math = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-20);
  const rows = TOPIC_ORDER.map((k) => ({ label: TOPICS[k].label, value: stats.perTopic[k] }));
  const top = [...rows].sort((a, b) => b.value - a.value)[0];
  const totalWords = words.reduce((a, b) => a + b, 0);
  const totalPages = pages.reduce((a, b) => a + b, 0);

  return (
    <>
      <Rise i={8}>
        <Card>
          <SectionHeader kicker="Growth" title="What you're learning" />
          {stats.got ? (
            <>
              <LabeledBars rows={rows} />
              {top.value > 0 && <Muted style={{ marginTop: 14 }}>Strongest so far: <Text style={{ color: t.text, fontFamily: fonts.medium }}>{top.label}</Text>.</Muted>}
            </>
          ) : <Muted>Tap "Got it" on a concept and your topics start filling in here.</Muted>}
        </Card>
      </Rise>
      <Rise i={9}>
        <Card>
          <SectionHeader kicker="Writing" title={`${totalWords.toLocaleString()} words in 30 days`} />
          <Bars values={words} labels={[short(keys[0]), short(today)]} />
        </Card>
      </Rise>
      <Rise i={10}>
        <Card>
          <SectionHeader kicker="Reading" title={`${totalPages.toLocaleString()} pages in 30 days`} />
          <Bars values={pages} labels={[short(keys[0]), short(today)]} />
          <Muted style={{ marginTop: 10, fontSize: 12.5 }}>Logged pages count exactly; a plain check-off counts as 20.</Muted>
        </Card>
      </Rise>
      <Rise i={11}>
        <Card>
          <SectionHeader kicker="Mental math" title="Best scores" />
          {math.length ? <Bars values={math.map(([, v]) => v)} labels={[short(math[0][0]), short(math[math.length - 1][0])]} unit=" right" />
            : <Muted>Try a 60-second drill on a Monday concept, or anytime from the Library.</Muted>}
        </Card>
      </Rise>
    </>
  );
}
