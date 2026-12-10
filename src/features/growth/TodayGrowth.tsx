import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { growthExtras, habitDone, wordsOn } from '../../lib/growth';
import { Card, Kicker, Muted, Press, Rise, useTheme } from '../../design/ui';
import { ChevronIcon } from '../../design/Icons';
import { fonts } from '../../design/tokens';
import { HabitCircle, TopicTag, useGrowth } from './GrowthUI';

/** Today dashboard: a compact "Today's concept" card and the three growth habit circles. */
export function TodayGrowth() {
  const t = useTheme();
  const router = useRouter();
  const { state, today } = useStore();
  const g = useGrowth();
  const c = g.concept;
  const prog = state.concepts[c.id];
  const words = wordsOn(state, today);
  const goal = state.growthDays[today]?.wordGoal ?? growthExtras(state).wordGoal;
  return (
    <Rise i={2}>
      <View style={{ gap: 10 }}>
        <Press onPress={() => router.push({ pathname: '/concept/[id]', params: { id: c.id } })} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`Today's concept: ${c.name}`}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 16 }}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Kicker>Today's concept</Kicker>
                {prog?.status === 'got' && <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: t.accent }}>✓</Text>}
              </View>
              <Text style={{ fontFamily: fonts.serif, fontSize: 21, lineHeight: 26, color: t.text }}>{c.name}</Text>
              <TopicTag topic={c.topic} style={{ marginTop: 2 }} />
            </View>
            <ChevronIcon color={t.faint} size={16} />
          </Card>
        </Press>
        <Card style={{ paddingVertical: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Kicker>Growth habits</Kicker>
            <Press onPress={() => router.push('/growth')} accessibilityRole="button"><Muted style={{ fontSize: 12.5 }}>Open Growth</Muted></Press>
          </View>
          <View style={{ flexDirection: 'row' }}>
            <HabitCircle size={44} done={habitDone(state, today, 'read')} label="Read" onPress={g.toggleRead} />
            <HabitCircle size={44} done={words >= goal} progress={words / goal} label="Write" sub={`${words}/${goal}`} onPress={() => router.push('/growth-write')} />
            <HabitCircle size={44} done={habitDone(state, today, 'explain')} label="Explain" onPress={() => router.push({ pathname: '/concept/[id]', params: { id: c.id } })} />
          </View>
        </Card>
      </View>
    </Rise>
  );
}
