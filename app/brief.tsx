import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../src/lib/store';
import { goalById, mondayLine, noteForDate, verseForDate } from '../src/content/pick';
import { greeting, longDate } from '../src/lib/date';
import { Story } from '../src/design/Story';
import { Ambience } from '../src/design/Ambience';
import { Body, Display, Kicker, Muted, useTheme } from '../src/design/ui';
import { fonts } from '../src/design/tokens';
import { Mark } from '../src/design/Icons';
import { MoodRow } from '../src/features/MoodRow';
import { Button } from '../src/design/ui';
import { todaysConcept } from '../src/lib/growth';
import { TopicTag } from '../src/features/growth/GrowthUI';

/** The Morning Brief: a tap-through story. Opens automatically the first time each morning. */
export default function Brief() {
  const t = useTheme();
  const router = useRouter();
  const { state, today, getDay, updateDay } = useStore();
  const day = getDay(today);
  const goal = goalById(day.goalId);
  const verse = verseForDate(today);
  const note = noteForDate(today, state.settings);
  const monday = mondayLine(today);
  const concept = todaysConcept(state, today);

  useEffect(() => { if (!day.briefSeen) updateDay(today, { briefSeen: true }); }, []);

  const slides = [
    <View key="g" style={{ gap: 18 }}>
      <Mark color={t.accent} size={48} />
      <Kicker>{longDate(today)}</Kicker>
      <Display style={{ fontSize: 44, lineHeight: 50 }}>{greeting()}{state.settings.name ? `,\n${state.settings.name}` : ''}.</Display>
      <Muted style={{ fontSize: 15 }}>Tap to begin →</Muted>
    </View>,
    <View key="m" style={{ gap: 26 }}>
      <Display>How are you waking up?</Display>
      <MoodRow big value={getDay(today).morningMood} onPick={(v) => updateDay(today, { morningMood: v })} />
      <Muted>One tap. No wrong answer.</Muted>
    </View>,
    <View key="goal" style={{ gap: 16 }}>
      <Kicker style={{ color: t.accent }}>Today's goal · {goal.size}</Kicker>
      <Text style={{ fontFamily: fonts.serif, fontSize: 38, lineHeight: 46, letterSpacing: -0.6, color: t.text }}>{goal.text}</Text>
    </View>,
    ...(state.settings.growthEnabled ? [
      <View key="concept" style={{ gap: 16 }}>
        <Kicker style={{ color: t.accent }}>Concept of the day</Kicker>
        <TopicTag topic={concept.topic} />
        <Text style={{ fontFamily: fonts.serif, fontSize: 38, lineHeight: 46, letterSpacing: -0.6, color: t.text }}>{concept.name}</Text>
        <Muted style={{ fontSize: 16, lineHeight: 24 }}>{concept.idea.split(/(?<=[.!?])\s/)[0]}</Muted>
        <Button title="Learn it" onPress={() => router.push({ pathname: '/concept/[id]', params: { id: concept.id } })} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
      </View>,
    ] : []),
    <View key="note" style={{ gap: 16 }}>
      <Kicker>A note for today</Kicker>
      {monday && <Body style={{ fontFamily: fonts.semibold }}>{monday}</Body>}
      <Text style={{ fontFamily: fonts.serif, fontSize: 26, lineHeight: 37, color: t.text }}>{note.text}</Text>
    </View>,
    <View key="v" style={{ gap: 18 }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 28, lineHeight: 40, color: t.text }}>{verse.text}</Text>
      <Kicker style={{ color: t.accent }}>{verse.reference}</Kicker>
      <Muted style={{ fontSize: 15.5, lineHeight: 23, marginTop: 8 }}>In other words: {verse.plainMeaning}</Muted>
    </View>,
    <View key="q" style={{ gap: 18 }}>
      <Kicker>Something to think about</Kicker>
      <Text style={{ fontFamily: fonts.serifMedium, fontSize: 30, lineHeight: 39, color: t.text }}>{verse.checkInQuestion}</Text>
      <Muted>You can jot an answer on Today. Have a good one.</Muted>
    </View>,
  ];

  return <Story slides={slides} onClose={() => router.back()} backdrop={<Ambience />} />;
}
