import React, { useEffect, useRef } from 'react';
import { Platform, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { EMOTION_MAP } from '../../src/content/emotions';
import { verseById, verseForDate } from '../../src/content/pick';
import { addDays, fromKey } from '../../src/lib/date';
import { monthRange, summarize, weekRange } from '../../src/lib/stats';
import { Story } from '../../src/design/Story';
import { Display, Kicker, Muted, useTheme } from '../../src/design/ui';
import { EmotionFace } from '../../src/design/EmotionFace';
import { Mark } from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { Ring, WordCloud } from '../../src/features/charts';
import { shareView } from '../../src/features/share';
import { weekGrowth } from '../../src/lib/growth';

const CHEERS = [
  'You showed up for yourself. That matters more than any perfect week.',
  'Every check-in is a little snapshot of you. Keep collecting them.',
  "Whatever this stretch held, you're still here, still growing.",
  'Good days, hard days, in-between days. All of them count.',
];

/** Weekly Review (Sunday) and Monthly Recap. Story-style, auto-advancing, shareable. */
export default function Recap() {
  const t = useTheme();
  const router = useRouter();
  const { kind } = useLocalSearchParams<{ kind: 'week' | 'month' }>();
  const { state, today, setExtras } = useStore();
  const captureRef = useRef<any>(null);
  const isMonth = kind === 'month';

  const now = fromKey(today);
  // On the first few days of a month, the recap covers last month.
  const target = isMonth && now.getDate() <= 7 ? new Date(now.getFullYear(), now.getMonth() - 1, 1) : now;
  const range = isMonth ? monthRange(target.getFullYear(), target.getMonth()) : weekRange(today);
  const sum = summarize(state.days, range.from, range.to);
  const keys: string[] = [];
  for (let k = range.from; k <= range.to && k <= today; k = addDays(k, 1)) keys.push(k);
  const title = isMonth ? target.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Your week';

  const saved = Object.values(state.saved).filter((s) => s.savedAt.slice(0, 10) >= range.from && s.savedAt.slice(0, 10) <= range.to);
  const best = keys.map((k) => state.days[k]).filter((d) => d?.entry).sort((a, b) => EMOTION_MAP[b!.entry!.primary].valence - EMOTION_MAP[a!.entry!.primary].valence)[0];
  const favVerse = saved.length ? verseById(saved[saved.length - 1].verseId) : best ? verseById(best.verseId) : verseForDate(today);
  const grats = Object.values(state.gratitude).filter((g) => g.date >= range.from && g.date <= range.to).length;
  const cheer = CHEERS[(fromKey(range.from).getDate() + keys.length) % CHEERS.length];

  useEffect(() => {
    setExtras((e) => ({ ...e, [isMonth ? 'monthlySeen' : 'weeklySeen']: today }));
  }, []);

  const colors = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isMonth ? 6 : 10, justifyContent: 'center' }}>
      {keys.map((k) => {
        const e = state.days[k]?.entry;
        const size = isMonth ? 30 : 38;
        return (
          <View key={k} style={{ alignItems: 'center', gap: 4 }}>
            {e ? <EmotionFace emotion={e.primary} size={size} /> : <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: t.empty }} />}
            {!isMonth && <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: t.muted }}>{fromKey(k).toLocaleDateString('en-US', { weekday: 'narrow' })}</Text>}
          </View>
        );
      })}
    </View>
  );

  const slides = [
    <View key="t" style={{ gap: 16 }}>
      <Mark color={t.accent} size={44} />
      <Kicker>{isMonth ? 'Monthly recap' : 'Weekly review'}</Kicker>
      <Display style={{ fontSize: 44, lineHeight: 50 }}>{title}</Display>
      <Muted>{sum.checkins} {sum.checkins === 1 ? 'check-in' : 'check-ins'} · {sum.goalsDone} {sum.goalsDone === 1 ? 'goal' : 'goals'} done</Muted>
    </View>,
    <View key="c" style={{ gap: 26 }}>
      <Display>{isMonth ? 'Your month in faces' : 'Your week in faces'}</Display>
      {colors}
      {sum.topEmotion && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <EmotionFace emotion={sum.topEmotion} size={44} alive />
          <Muted style={{ fontSize: 15 }}>Felt most: <Text style={{ color: t.text, fontFamily: fonts.semibold }}>{EMOTION_MAP[sum.topEmotion].label}</Text></Muted>
        </View>
      )}
    </View>,
    <View key="w" style={{ gap: 26 }}>
      <Display>Your words</Display>
      {sum.wordCounts.length ? <WordCloud words={sum.wordCounts} /> : <Muted>No words this time. That's okay.</Muted>}
    </View>,
    <View key="g" style={{ gap: 22, alignItems: 'flex-start' }}>
      <Display>Goals</Display>
      <Ring value={keys.length ? sum.goalsDone / keys.length : 0} size={120} label={String(sum.goalsDone)} />
      <Muted style={{ fontSize: 15 }}>{sum.goalsDone ? `${sum.sizes.small} small, ${sum.sizes.medium} medium, ${sum.sizes.big} big. Every one counts.` : 'New goals every morning, whenever you’re ready.'}</Muted>
      {grats > 0 && <Muted style={{ fontSize: 15 }}>Plus {grats} good {grats === 1 ? 'thing' : 'things'} on your gratitude wall.</Muted>}
    </View>,
    ...(state.settings.growthEnabled && !isMonth ? [(() => {
      const gw = weekGrowth(state, range.from, range.to);
      const line = gw.learned >= 5 ? 'That\'s a serious week of learning.' : gw.learned || gw.words || gw.pages ? 'Small reps, real progress.' : 'A fresh week of ideas starts tomorrow.';
      return (
        <View key="growth" style={{ gap: 18 }}>
          <Kicker>Growth this week</Kicker>
          <Display>{gw.learned} {gw.learned === 1 ? 'concept' : 'concepts'} learned</Display>
          {gw.favorite && <Muted style={{ fontSize: 16 }}>Favorite: <Text style={{ color: t.text, fontFamily: fonts.serifItalic }}>{gw.favorite.name}</Text></Muted>}
          <View style={{ flexDirection: 'row', gap: 26 }}>
            <View><Text style={{ fontFamily: fonts.serif, fontSize: 34, color: t.text }}>{gw.words.toLocaleString()}</Text><Muted>words written</Muted></View>
            <View><Text style={{ fontFamily: fonts.serif, fontSize: 34, color: t.text }}>{gw.pages.toLocaleString()}</Text><Muted>pages read</Muted></View>
          </View>
          <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 30, color: t.accent }}>{line}</Text>
        </View>
      );
    })()] : []),
    <View key="v" style={{ gap: 18 }}>
      <Kicker>{saved.length ? 'A verse you saved' : 'A verse from a good day'}</Kicker>
      <Text style={{ fontFamily: fonts.serif, fontSize: 26, lineHeight: 37, color: t.text }}>{favVerse.text}</Text>
      <Kicker style={{ color: t.accent }}>{favVerse.reference}</Kicker>
    </View>,
    <View key="end" style={{ gap: 18 }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 32, lineHeight: 42, color: t.text }}>{cheer}</Text>
      <Muted>{isMonth ? 'See you next month.' : 'Here’s to a good week ahead.'}</Muted>
    </View>,
  ];

  return (
    <View ref={captureRef} collapsable={false} style={{ flex: 1 }}>
      <Story slides={slides} autoMs={6000} onClose={() => router.back()} onShare={Platform.OS === 'web' ? undefined : () => shareView(captureRef, 'Share your recap', false)} />
    </View>
  );
}
