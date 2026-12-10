import React, { useRef } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { conceptById } from '../../src/content/concepts';
import { CRASH_COURSE, PEOPLE_IDEAS, WORD_LEVELS } from '../../src/content/growthExtras';
import {
  booksThisYear, conceptStats, dueReviews, finishedBooks, growthExtras, growthWelcomeBack, habitDone, habitStreak,
  levelUpOffer, markGot, markReview, weekIndex, wordsOn,
} from '../../src/lib/growth';
import { fromKey } from '../../src/lib/date';
import { Button, Card, Display, Kicker, Muted, Press, Rise, Screen, SectionHeader, Strong, useTheme } from '../../src/design/ui';
import { ChevronIcon, PlayIcon } from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { Sheet, SheetHandle } from '../../src/design/Sheet';
import { HabitCircle, openLink, ReadLogHandle, ReadLogSheet, StatTile, TopicTag, useGrowth } from '../../src/features/growth/GrowthUI';
import { haptic } from '../../src/design/haptics';

export default function Growth() {
  const t = useTheme();
  const router = useRouter();
  const { state, today, put, setGrowth, updateGrowthDay } = useStore();
  const g = useGrowth();
  const readLog = useRef<ReadLogHandle>(null);
  const goalSheet = useRef<SheetHandle>(null);
  const go = (name: string, params: Record<string, string> = {}) => router.push({ pathname: '/page/[name]', params: { name, ...params } });

  const c = g.concept;
  const prog = state.concepts[c.id];
  const stats = conceptStats(state);
  const reviews = dueReviews(state, today);
  const gx = growthExtras(state);
  const words = wordsOn(state, today);
  const wordGoal = state.growthDays[today]?.wordGoal ?? gx.wordGoal;
  const offer = levelUpOffer(state);
  const streaks = { read: habitStreak(state, 'read', today).count, write: habitStreak(state, 'write', today).count, explain: habitStreak(state, 'explain', today).count };
  const reading = Object.values(state.books).filter((b) => b.status === 'reading');
  const finished = finishedBooks(state).length;
  const yearDone = booksThisYear(state, today);
  const person = PEOPLE_IDEAS[weekIndex(today) % PEOPLE_IDEAS.length];
  const isMonday = fromKey(today).getDay() === 1;
  const teaser = c.idea.split(/(?<=[.!?])\s/)[0];

  return (
    <Screen>
      <Rise i={0}>
        <View style={{ paddingHorizontal: 4 }}>
          <Kicker>Growth</Kicker>
          <Display style={{ marginTop: 6 }}>Get a little smarter.</Display>
          <Muted style={{ marginTop: 6 }}>{growthWelcomeBack(state, today) ? 'Welcome back. Pick up where you left off.' : 'One idea a day. It adds up fast.'}</Muted>
        </View>
      </Rise>

      <Rise i={1}>
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatTile value={stats.got} label="Concepts learned" />
            <StatTile value={finished} label={finished === 1 ? 'Book finished' : 'Books finished'} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatTile value={streaks.read} label="Reading streak" />
            <StatTile value={streaks.write} label="Writing streak" />
            <StatTile value={streaks.explain} label="Explain streak" />
          </View>
        </View>
      </Rise>

      {/* Concept of the Day */}
      <Rise i={2}>
        <Press onPress={() => router.push({ pathname: '/concept/[id]', params: { id: c.id } })} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`Concept of the day: ${c.name}. Learn it.`}>
          <Card raised>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <TopicTag topic={c.topic} />
              {prog?.status === 'got' && <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.accent }}>Got it ✓</Text>}
              {prog?.status === 'review' && <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.muted }}>In review ↻</Text>}
            </View>
            <Kicker style={{ marginTop: 14 }}>Concept of the day</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 30, lineHeight: 36, color: t.text, marginTop: 6 }}>{c.name}</Text>
            <Muted style={{ marginTop: 8, fontSize: 15, lineHeight: 22 }}>{teaser}</Muted>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 }}>
              <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: t.accent }}>Learn it</Text>
              <ChevronIcon color={t.accent} size={14} />
            </View>
          </Card>
        </Press>
        {isMonday && c.drill && (
          <Button kind="secondary" small title="Monday drill: 60 seconds" onPress={() => router.push({ pathname: '/practice', params: { id: c.id } })} style={{ marginTop: 10, alignSelf: 'flex-start' }} />
        )}
      </Rise>

      {reviews.length > 0 && (
        <Rise i={3}>
          <SectionHeader kicker="Quick review" title={reviews.length === 1 ? 'One to look at again' : `${reviews.length} to look at again`} />
          <View style={{ gap: 10 }}>
            {reviews.slice(0, 3).map((r) => {
              const k = conceptById(r.id);
              if (!k) return null;
              return (
                <Card key={r.id} style={{ gap: 10 }}>
                  <Press onPress={() => router.push({ pathname: '/concept/[id]', params: { id: r.id } })} accessibilityRole="button">
                    <Muted style={{ fontSize: 12 }}>Quick review</Muted>
                    <Strong style={{ marginTop: 2 }}>{k.name}</Strong>
                    <Muted numberOfLines={2} style={{ marginTop: 4 }}>{k.idea}</Muted>
                  </Press>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Button small title="Got it ✓" onPress={() => { haptic.success(); put('concepts', markGot(r, r.id, today)); }} />
                    <Button small kind="ghost" title="Still fuzzy ↻" onPress={() => { haptic.tap(); put('concepts', markReview(r, r.id, today)); }} />
                  </View>
                </Card>
              );
            })}
          </View>
        </Rise>
      )}

      {/* Habits */}
      <Rise i={4}>
        <SectionHeader kicker="Daily habits" title="Three small reps" right={<Press onPress={() => goalSheet.current?.open()}><Muted>Word goal</Muted></Press>} />
        <Card>
          <View style={{ flexDirection: 'row' }}>
            <HabitCircle done={habitDone(state, today, 'read')} label="Read 20 pages" sub={state.growthDays[today]?.pages ? `${state.growthDays[today]!.pages} pages` : 'Hold to log'} onPress={g.toggleRead} onLongPress={() => readLog.current?.open()} />
            <HabitCircle done={words >= wordGoal} progress={words / wordGoal} label={`Write ${wordGoal}`} sub={`${words} words`} onPress={() => router.push('/growth-write')} />
            <HabitCircle done={habitDone(state, today, 'explain')} label="Explain it" sub={state.growthDays[today]?.explained === 'told' ? 'Told someone' : state.growthDays[today]?.explained ? 'Wrote it' : 'Tell or write'} onPress={() => router.push({ pathname: '/concept/[id]', params: { id: c.id } })} />
          </View>
          <Press onPress={() => readLog.current?.open()} style={{ marginTop: 14, alignSelf: 'center' }} accessibilityRole="button">
            <Muted style={{ fontSize: 13 }}>Log book and page</Muted>
          </Press>
          {state.settings.streakFreeze && <Muted style={{ fontSize: 11.5, textAlign: 'center', marginTop: 8 }}>One missed day a week is covered automatically. No pressure.</Muted>}
        </Card>
        {offer && (
          <Card style={{ marginTop: 10, borderColor: t.accent }}>
            <Kicker style={{ color: t.accent }}>Level up?</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 20, lineHeight: 26, color: t.text, marginTop: 6 }}>You've hit {gx.wordGoal} words on 7 days. Want to try {offer}?</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Button small title={`Try ${offer}`} onPress={() => { haptic.success(); setGrowth({ wordGoal: offer, goalSince: today }); }} />
              <Button small kind="ghost" title="Not now" onPress={() => setGrowth({ levelDismissed: gx.wordGoal })} />
            </View>
          </Card>
        )}
      </Rise>

      {/* Reading */}
      <Rise i={5}>
        <SectionHeader kicker="Reading list" title={`${yearDone} of ${gx.bookGoal} books this year`} right={<Press onPress={() => go('books')}><Muted>See all</Muted></Press>} />
        <Press onPress={() => go('books')} scaleTo={0.985} accessibilityRole="button">
          <Card style={{ gap: 12 }}>
            {reading.length ? reading.slice(0, 2).map((b) => {
              const pct = b.totalPages ? b.currentPage / b.totalPages : 0;
              return (
                <View key={b.id} style={{ gap: 6 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Strong style={{ flex: 1 }} numberOfLines={1}>{b.title}</Strong>
                    <Muted style={{ fontSize: 12.5 }}>{b.totalPages ? `p. ${b.currentPage} of ${b.totalPages}` : `p. ${b.currentPage}`}</Muted>
                  </View>
                  <View style={{ height: 4, borderRadius: 2, backgroundColor: t.line, overflow: 'hidden' }}>
                    <View style={{ width: `${Math.round(pct * 100)}%`, height: 4, backgroundColor: t.accent }} />
                  </View>
                </View>
              );
            }) : <Muted>Pick a book from your list to start. Five good ones are waiting.</Muted>}
          </Card>
        </Press>
      </Rise>

      {/* Videos */}
      <Rise i={6}>
        <SectionHeader kicker="Watch and learn" title="Free videos" right={<Press onPress={() => go('videos')}><Muted>Manage</Muted></Press>} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Press onPress={() => openLink(CRASH_COURSE.url)} style={{ flex: 1 }} accessibilityRole="link" accessibilityLabel="Open Crash Course">
            <Card style={{ gap: 8 }}>
              <PlayIcon color={t.text} />
              <Strong>{CRASH_COURSE.name}</Strong>
              <Muted style={{ fontSize: 12.5 }}>{CRASH_COURSE.sub}</Muted>
            </Card>
          </Press>
          <Press onPress={() => go('videos')} style={{ flex: 1 }} accessibilityRole="button">
            <Card style={{ gap: 8 }}>
              <PlayIcon color={t.muted} />
              <Strong>Your channels</Strong>
              <Muted style={{ fontSize: 12.5 }}>{Object.keys(state.videos).length ? `${Object.keys(state.videos).length} saved` : 'Add your own'}</Muted>
            </Card>
          </Press>
        </View>
      </Rise>

      {/* People */}
      <Rise i={7}>
        <Press onPress={() => go('people')} scaleTo={0.985} accessibilityRole="button">
          <Card>
            <Kicker>Learn from people · this week</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: t.text, marginTop: 8 }}>{person}</Text>
            <Muted style={{ marginTop: 8 }}>Who did you learn from this week? Tap to jot it down.</Muted>
          </Card>
        </Press>
      </Rise>

      {/* Library */}
      <Rise i={8}>
        <Press onPress={() => go('library')} scaleTo={0.985} accessibilityRole="button">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ flex: 1 }}>
              <Strong>Concept Library</Strong>
              <Muted style={{ marginTop: 2 }}>{stats.seen ? `${stats.seen} seen · ${stats.got} got it · ${stats.review} in review` : 'Every concept you see lands here.'}</Muted>
            </View>
            <ChevronIcon color={t.faint} size={16} />
          </Card>
        </Press>
      </Rise>

      <ReadLogSheet ref={readLog} onFinished={(b) => go('books', { finish: b.id })} />

      <Sheet ref={goalSheet}>
        <Kicker>Daily word goal</Kicker>
        <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.text }}>Pick what fits right now.</Text>
        <Muted>Lower it anytime. A smaller goal you hit beats a big one you dread. Bigger goals unlock after 7 days at your current one.</Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {WORD_LEVELS.map((w) => (
            <Press key={w} haptics="select" disabled={w > gx.wordGoal} accessibilityState={{ disabled: w > gx.wordGoal, selected: w === gx.wordGoal }}
              onPress={() => { setGrowth({ wordGoal: w, goalSince: today }); if (state.growthDays[today]?.wordGoal) updateGrowthDay(today, { wordGoal: w }); goalSheet.current?.close(); }}
              style={{ opacity: w > gx.wordGoal ? 0.35 : 1, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: w === gx.wordGoal ? t.accent : t.line, backgroundColor: w === gx.wordGoal ? t.accentSoft : 'transparent' }}>
              <Text style={{ fontFamily: fonts.semibold, color: t.text }}>{w.toLocaleString()}</Text>
            </Press>
          ))}
        </View>
      </Sheet>
    </Screen>
  );
}
