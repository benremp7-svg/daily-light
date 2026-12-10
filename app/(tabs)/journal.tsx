import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { EMOTION_MAP } from '../../src/content/emotions';
import { fromKey, weekday } from '../../src/lib/date';
import { needsCare } from '../../src/lib/stats';
import { Card, Display, Kicker, Muted, Press, Rise, Screen, SectionHeader, useTheme } from '../../src/design/ui';
import { EmotionFace } from '../../src/design/EmotionFace';
import { ChevronIcon, EnvelopeIcon, LeafIcon, PenIcon, SearchIcon } from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { CareCard } from '../../src/features/common';
import { MoodCalendar } from '../../src/features/Calendar';
import { plain } from '../../src/features/Markdown';

export default function Journal() {
  const t = useTheme();
  const router = useRouter();
  const { state, today, getDay } = useStore();
  const day = getDay(today);
  const e = day.entry;
  const entries = Object.values(state.journal).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const letters = Object.values(state.letters);
  const ready = letters.filter((l) => !l.openedAt && l.unlockDate <= today).length;
  const go = (name: string) => router.push({ pathname: '/page/[name]', params: { name } });

  return (
    <Screen>
      <Rise i={0}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: 4, gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Kicker>Journal</Kicker>
            <Display style={{ marginTop: 6 }}>Your days, in your words.</Display>
          </View>
          <Press onPress={() => go('search')} accessibilityLabel="Search journal" style={{ padding: 6 }}><SearchIcon color={t.text} /></Press>
        </View>
      </Rise>

      {needsCare(state, today) && <Rise i={1}><CareCard /></Rise>}

      <Rise i={1}>
        <Press onPress={() => router.push('/checkin')} scaleTo={0.985} accessibilityRole="button">
          <Card style={{ padding: 24 }}>
            <Kicker style={{ color: t.accent }}>Evening check-in</Kicker>
            {e ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 }}>
                <EmotionFace emotion={e.primary} size={52} />
                {e.secondary && <EmotionFace emotion={e.secondary} size={40} />}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: t.text }}>{EMOTION_MAP[e.primary].closing}</Text>
                  <Muted style={{ marginTop: 4 }}>Saved. Tap to edit.</Muted>
                </View>
              </View>
            ) : (
              <>
                <Text style={{ fontFamily: fonts.serif, fontSize: 28, lineHeight: 34, color: t.text, marginTop: 10 }}>How was today?</Text>
                <Muted style={{ marginTop: 6 }}>About a minute. One step at a time.</Muted>
                <View style={{ marginTop: 16, alignSelf: 'flex-start', backgroundColor: t.accent, borderRadius: 999, paddingVertical: 9, paddingHorizontal: 15 }}>
                  <Text style={{ fontFamily: fonts.semibold, fontSize: 13.5, color: t.onAccent }}>Start check-in</Text>
                </View>
              </>
            )}
          </Card>
        </Press>
      </Rise>

      {weekday(today) === 0 && (
        <Rise i={2}>
          <Press onPress={() => router.push({ pathname: '/story/[kind]', params: { kind: 'week' } })} accessibilityRole="button">
            <Card raised>
              <Kicker>Sunday</Kicker>
              <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: t.text, marginTop: 6 }}>Your week in review →</Text>
            </Card>
          </Press>
        </Rise>
      )}

      <Rise i={2}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tile icon={<PenIcon color={t.text} />} title="Free write" onPress={() => router.push('/write')} />
          <Tile icon={<LeafIcon color={t.text} />} title="Gratitude" sub={`${Object.keys(state.gratitude).length} on the wall`} onPress={() => go('gratitude')} />
          <Tile icon={<EnvelopeIcon color={t.text} />} title="Letters" sub={ready ? `${ready} ready to open` : 'to future you'} onPress={() => go('letters')} highlight={ready > 0} />
        </View>
      </Rise>

      <Rise i={3}>
        <SectionHeader kicker="History" title="Your month in color" />
        <MoodCalendar />
      </Rise>

      {entries.length > 0 && (
        <Rise i={4}>
          <SectionHeader kicker="Recent" title="Pages" />
          <Card style={{ paddingVertical: 6 }}>
            {entries.map((j, i) => (
              <Press key={j.id} onPress={() => router.push({ pathname: '/write', params: { id: j.id } })} scaleTo={0.99}
                style={{ paddingVertical: 14, borderTopWidth: i ? 0.5 : 0, borderTopColor: t.line, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.muted }}>{fromKey(j.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</Text>
                  <Text numberOfLines={2} style={{ fontFamily: fonts.serif, fontSize: 16, lineHeight: 22, color: t.text, marginTop: 3 }}>{plain(j.body) || 'Untitled'}</Text>
                </View>
                {j.mood && <EmotionFace emotion={j.mood} size={26} />}
                <ChevronIcon color={t.faint} size={16} />
              </Press>
            ))}
          </Card>
        </Rise>
      )}
    </Screen>
  );
}

function Tile({ icon, title, sub, onPress, highlight }: { icon: React.ReactNode; title: string; sub?: string; onPress: () => void; highlight?: boolean }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={title}>
      <View style={{ padding: 14, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: highlight ? t.accent : t.line, gap: 10, minHeight: 104 }}>
        {icon}
        <View>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: t.text }}>{title}</Text>
          {!!sub && <Text style={{ fontFamily: fonts.body, fontSize: 11.5, color: highlight ? t.accent : t.muted, marginTop: 2 }}>{sub}</Text>}
        </View>
      </View>
    </Press>
  );
}
