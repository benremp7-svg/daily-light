import React, { useRef } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/lib/store';
import { verseById, verseForDate } from '../src/content/pick';
import { PLANS } from '../src/content/plans';
import { QUESTIONS } from '../src/content/questions';
import { Card, Display, Kicker, Muted, Press, Rise, Screen, SectionHeader, Strong, useTheme } from '../src/design/ui';
import { ChevronIcon, HeartIcon } from '../src/design/Icons';
import { fonts } from '../src/design/tokens';
import { SheetHandle } from '../src/design/Sheet';
import { VerseSheet } from '../src/features/VerseSheet';
import { Ring } from '../src/features/charts';

const SUB: Record<string, string> = {
  verse: 'A verse a day, and room for questions whenever you want them.',
  reflection: 'Verses, plain meanings, and a little to think about.',
  deeper: 'Reading plans, big questions, and a place to pray.',
};

export default function Faith() {
  const t = useTheme();
  const router = useRouter();
  const { state, today } = useStore();
  const sheet = useRef<SheetHandle>(null);
  const [open, setOpen] = React.useState(verseForDate(today));
  const day = state.days[today];
  const verse = day ? verseById(day.verseId) : verseForDate(today);
  const saved = Object.values(state.saved).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  const byTheme = saved.reduce<Record<string, number[]>>((acc, s) => {
    const v = verseById(s.verseId);
    (acc[v.theme] ??= []).push(v.id);
    return acc;
  }, {});
  const prayers = Object.values(state.prayers);
  const waiting = prayers.filter((p) => p.status === 'waiting').length;
  const answered = prayers.length - waiting;
  const show = (id: number) => { setOpen(verseById(id)); requestAnimationFrame(() => sheet.current?.open()); };
  const deeper = state.settings.faithLevel === 'deeper';

  const plansBlock = (
    <Rise i={2}>
      <SectionHeader kicker="Reading plans" title="Read a little at a time" />
      <View style={{ gap: 10 }}>
        {PLANS.map((p) => {
          const prog = state.extras.plans[p.id];
          const done = prog?.done.length ?? 0;
          const next = p.readings.findIndex((_, i) => !prog?.done.includes(i));
          return (
            <Press key={p.id} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`${p.title}, ${done} of ${p.readings.length} read`}
              onPress={() => router.push({ pathname: '/read/[kind]', params: { kind: 'plan', id: p.id, day: String(next < 0 ? 0 : next) } })}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <Ring value={done / p.readings.length} size={52} label={done ? `${done}` : ''} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.serifMedium, fontSize: 18, color: t.text }}>{p.title}</Text>
                  <Muted style={{ marginTop: 2 }}>{done === p.readings.length ? 'Finished. Read again anytime.' : done ? `Day ${next + 1} of ${p.readings.length}: ${p.readings[next].title}` : `${p.readings.length} days · ${p.blurb}`}</Muted>
                </View>
                <ChevronIcon color={t.faint} size={16} />
              </Card>
            </Press>
          );
        })}
      </View>
    </Rise>
  );

  return (
    <Screen contentStyle={{ paddingBottom: 60 }}>
      <Rise i={0}>
        <Press onPress={() => router.back()} accessibilityLabel="Back" style={{ padding: 6, marginLeft: -2, alignSelf: 'flex-start' }}><ChevronIcon color={t.text} dir="left" size={22} /></Press>
        <View style={{ paddingHorizontal: 4 }}>
          <Kicker>Faith</Kicker>
          <Display style={{ marginTop: 6 }}>Explore at your own pace.</Display>
          <Muted style={{ marginTop: 8, fontSize: 15 }}>{SUB[state.settings.faithLevel]}</Muted>
        </View>
      </Rise>

      <Rise i={1}>
        <Press onPress={() => show(verse.id)} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`Today's verse, ${verse.reference}`}>
          <Card>
            <Kicker style={{ color: t.accent }}>Today · {verse.reference}</Kicker>
            <Text numberOfLines={4} style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 28, color: t.text, marginTop: 8 }}>{verse.text}</Text>
            <Muted style={{ marginTop: 10 }}>{verse.plainMeaning}</Muted>
          </Card>
        </Press>
      </Rise>

      {deeper && plansBlock}

      <Rise i={3}>
        <SectionHeader kicker="Big questions" title="Honest answers, short reads" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 16 }} style={{ marginHorizontal: -16, paddingLeft: 16 }}>
          {QUESTIONS.map((q) => (
            <Press key={q.id} onPress={() => router.push({ pathname: '/read/[kind]', params: { kind: 'question', id: q.id } })} accessibilityRole="button" accessibilityLabel={q.title}>
              <View style={{ width: 200, height: 150, padding: 16, borderRadius: 20, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line, justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 18, lineHeight: 24, color: t.text }}>{q.title}</Text>
                <Muted style={{ fontSize: 12 }}>{q.minutes} min read</Muted>
              </View>
            </Press>
          ))}
        </ScrollView>
      </Rise>

      {!deeper && plansBlock}

      <Rise i={4}>
        <Press onPress={() => router.push({ pathname: '/page/[name]', params: { name: 'prayers' } })} scaleTo={0.985} accessibilityRole="button">
          <Card>
            <Kicker>Prayer journal</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 21, lineHeight: 28, color: t.text, marginTop: 8 }}>You don't need fancy words. Just talk.</Text>
            <Muted style={{ marginTop: 8 }}>{prayers.length ? `${waiting} still waiting · ${answered} answered` : 'Write one down. Look back later.'}</Muted>
          </Card>
        </Press>
      </Rise>

      <Rise i={5}>
        <SectionHeader kicker="Saved" title="Verses you kept" />
        {saved.length ? (
          <View style={{ gap: 14 }}>
            {Object.entries(byTheme).map(([theme, ids]) => (
              <View key={theme} style={{ gap: 8 }}>
                <Kicker style={{ paddingHorizontal: 4 }}>{theme}</Kicker>
                {ids.map((id) => {
                  const v = verseById(id);
                  return (
                    <Card key={id} style={{ paddingVertical: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                        <Press onPress={() => show(id)} scaleTo={0.99} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={`${v.reference}. ${v.text}`}>
                          <Strong style={{ fontSize: 14 }}>{v.reference}</Strong>
                          <Text numberOfLines={2} style={{ fontFamily: fonts.serif, fontSize: 15.5, lineHeight: 22, color: t.muted, marginTop: 3 }}>{v.text}</Text>
                        </Press>
                        <Press onPress={() => router.push({ pathname: '/memorize', params: { id: String(id) } })} accessibilityLabel={`Memorize ${v.reference}`}
                          style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 0.5, borderColor: t.line }}>
                          <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.text }}>Memorize</Text>
                        </Press>
                    </Card>
                  );
                })}
              </View>
            ))}
          </View>
        ) : (
          <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <HeartIcon color={t.muted} size={20} />
            <Muted style={{ flex: 1 }}>Tap the heart on any verse to keep it here, sorted by theme.</Muted>
          </Card>
        )}
      </Rise>

      <VerseSheet ref={sheet} verse={open} />
    </Screen>
  );
}
