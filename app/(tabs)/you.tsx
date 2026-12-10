import React from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { CHALLENGES } from '../../src/content/challenges';
import { challengeFor } from '../../src/lib/challenge';
import { addDays, fromKey } from '../../src/lib/date';
import { BADGES, streakInfo } from '../../src/lib/stats';
import { Card, Display, Kicker, Muted, Press, Rise, Screen, SectionHeader, Strong, useTheme } from '../../src/design/ui';
import { BreatheIcon, CheckIcon, ChevronIcon, FaithIcon, LeafIcon, PuckIcon, WaveIcon } from '../../src/design/Icons';
import { PLANS } from '../../src/content/plans';
import { QUESTIONS } from '../../src/content/questions';
import { fonts } from '../../src/design/tokens';
import { Ring } from '../../src/features/charts';
import { haptic } from '../../src/design/haptics';

export default function You() {
  const t = useTheme();
  const router = useRouter();
  const { state, today, setExtras } = useStore();
  const go = (name: string, params: Record<string, string> = {}) => router.push({ pathname: '/page/[name]', params: { name, ...params } });
  const name = state.settings.name;
  const st = streakInfo(state.days, today);
  const goals = Object.values(state.goals).filter((g) => !g.archived);
  const ch = challengeFor(state, today);
  const challenge = CHALLENGES[ch.id];
  const doneToday = ch.doneDays.includes(today);
  const earned = BADGES.filter((b) => state.extras.earned[b.id]);
  const sporty = state.settings.interests.some((i) => i === 'hockey' || i === 'golf');
  const plansStarted = Object.keys(state.extras.plans).length;
  const prayers = Object.values(state.prayers);
  const prayersWaiting = prayers.filter((p) => p.status === 'waiting').length;
  const prayersAnswered = prayers.length - prayersWaiting;
  const savedCount = Object.keys(state.saved).length;

  const toggleChallenge = () => {
    haptic[doneToday ? 'tap' : 'success']();
    setExtras((e) => {
      const cur = e.challenges[ch.ws] ?? { challengeId: ch.id, doneDays: [] };
      const doneDays = cur.doneDays.includes(today) ? cur.doneDays.filter((d) => d !== today) : [...cur.doneDays, today];
      return { ...e, challenges: { ...e.challenges, [ch.ws]: { ...cur, doneDays } } };
    });
  };

  return (
    <Screen>
      <Rise i={0}>
        <View style={{ paddingHorizontal: 4, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Kicker>You</Kicker>
            <Display style={{ marginTop: 6 }}>{name ? `Hey, ${name}.` : 'Hey there.'}</Display>
            <Muted style={{ marginTop: 6 }}>{st.total ? `${st.total} check-ins so far.` : 'Your first check-in is waiting tonight.'}</Muted>
          </View>
          <Press onPress={() => go('settings')} accessibilityLabel="Settings" style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 0.5, borderColor: t.line }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: t.text }}>Settings</Text>
          </Press>
        </View>
      </Rise>

      <Rise i={1}>
        <SectionHeader kicker="Calm tools" title="When you need a minute" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Tool icon={<BreatheIcon color={t.text} />} title="Breathe" sub="Box or 4-7-8" onPress={() => router.push('/breathe')} />
          <Tool icon={<LeafIcon color={t.text} />} title="Ground" sub="5-4-3-2-1" onPress={() => router.push('/grounding')} />
          <Tool icon={<WaveIcon color={t.text} />} title="A moment" sub="Right now" onPress={() => router.push('/moment')} />
        </View>
      </Rise>

      <Rise i={2}>
        <Card>
          <Kicker style={{ color: t.accent }}>This week's challenge</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 22, lineHeight: 28, color: t.text, marginTop: 8 }}>{challenge.title}</Text>
          <Muted style={{ marginTop: 6 }}>{challenge.detail}</Muted>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 14 }}>
            {Array.from({ length: 7 }, (_, i) => {
              const k = addDays(ch.ws, i);
              const done = ch.doneDays.includes(k);
              return (
                <View key={k} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: done ? t.accent : 'transparent', borderWidth: 1, borderColor: k === today ? t.text : t.line, alignItems: 'center', justifyContent: 'center' }}>
                    {done && <CheckIcon color={t.onAccent} size={14} />}
                  </View>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: t.faint }}>{fromKey(k).toLocaleDateString('en-US', { weekday: 'narrow' })}</Text>
                </View>
              );
            })}
          </View>
          <Press onPress={toggleChallenge} style={{ marginTop: 14, alignSelf: 'flex-start', paddingVertical: 9, paddingHorizontal: 15, borderRadius: 999, backgroundColor: doneToday ? t.raised : t.accent }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 13.5, color: doneToday ? t.text : t.onAccent }}>{doneToday ? 'Done today ✓' : 'Did it today'}</Text>
          </Press>
        </Card>
      </Rise>

      <Rise i={3}>
        <SectionHeader kicker="Personal goals" title="Bigger things you're working on" right={<Press onPress={() => go('goal', { id: 'new' })}><Text style={{ fontFamily: fonts.semibold, color: t.accent }}>+ New</Text></Press>} />
        {goals.length ? (
          <View style={{ gap: 10 }}>
            {goals.map((g) => {
              const done = g.milestones.filter((m) => m.done).length;
              const pct = g.milestones.length ? done / g.milestones.length : 0;
              return (
                <Press key={g.id} onPress={() => go('goal', { id: g.id })} scaleTo={0.985}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                    <Ring value={pct} size={54} label={`${Math.round(pct * 100)}`} />
                    <View style={{ flex: 1 }}>
                      <Strong>{g.title}</Strong>
                      <Muted style={{ marginTop: 2 }}>{g.milestones.length ? `${done} of ${g.milestones.length} steps` : 'Add a few steps'}{g.targetDate ? ` · by ${fromKey(g.targetDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}</Muted>
                    </View>
                    <ChevronIcon color={t.faint} size={16} />
                  </Card>
                </Press>
              );
            })}
          </View>
        ) : (
          <Press onPress={() => go('goal', { id: 'new' })}><Card><Muted>Make the varsity team, learn a song, get a B in chemistry… Break it into small steps and track it here.</Muted></Card></Press>
        )}
      </Rise>

      {sporty && (
        <Rise i={4}>
          <Press onPress={() => go('sports')} scaleTo={0.985}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <PuckIcon color={t.text} />
              <View style={{ flex: 1 }}>
                <Strong>Sports</Strong>
                <Muted style={{ marginTop: 2 }}>Game Day mode, post-game reflection, confidence bank</Muted>
              </View>
              <ChevronIcon color={t.faint} size={16} />
            </Card>
          </Press>
        </Rise>
      )}

      <Rise i={5}>
        <SectionHeader kicker="Faith" title="Explore at your own pace" right={<Press onPress={() => router.push('/faith')}><Muted>Open</Muted></Press>} />
        <Card style={{ paddingVertical: 4 }}>
          {[
            { title: 'Reading plans', sub: plansStarted ? `${plansStarted} started · ${PLANS.length} plans` : `${PLANS.length} short plans`, go: () => router.push('/faith') },
            { title: 'Big Questions', sub: `${QUESTIONS.length} honest answers, short reads`, go: () => router.push('/faith') },
            { title: 'Prayer journal', sub: prayersWaiting ? `${prayersWaiting} waiting · ${prayersAnswered} answered` : 'You don\'t need fancy words. Just talk.', go: () => go('prayers') },
            { title: 'Saved verses', sub: savedCount ? `${savedCount} kept, sorted by theme` : 'Tap the heart on any verse to keep it', go: () => router.push('/faith') },
          ].map((r, i) => (
            <Press key={r.title} onPress={r.go} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={`${r.title}. ${r.sub}`}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 0.5 : 0, borderTopColor: t.line }}>
                {i === 0 ? <FaithIcon color={t.muted} size={18} /> : <View style={{ width: 18 }} />}
                <View style={{ flex: 1 }}>
                  <Strong style={{ fontSize: 15 }}>{r.title}</Strong>
                  <Muted style={{ fontSize: 12.5, marginTop: 1 }}>{r.sub}</Muted>
                </View>
                <ChevronIcon color={t.faint} size={14} />
              </View>
            </Press>
          ))}
        </Card>
      </Rise>

      <Rise i={6}>
        <SectionHeader kicker="Milestones" title={`${earned.length} of ${BADGES.length}`} right={<Press onPress={() => go('badges')}><Muted>See all</Muted></Press>} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(earned.length ? earned.slice(-6) : BADGES.slice(0, 3)).map((b) => (
            <View key={b.id} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 0.5, borderColor: earned.length ? t.accent : t.line, opacity: earned.length ? 1 : 0.5 }}>
              <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: t.text }}>{b.title}</Text>
            </View>
          ))}
        </View>
      </Rise>

      <Rise i={7}>
        <Press onPress={() => go('help')}>
          <Card raised>
            <Strong>Need help?</Strong>
            <Muted style={{ marginTop: 4 }}>People you can call or text, anytime.</Muted>
          </Card>
        </Press>
      </Rise>
    </Screen>
  );
}

function Tool({ icon, title, sub, onPress }: { icon: React.ReactNode; title: string; sub: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} style={{ flex: 1 }} accessibilityRole="button" accessibilityLabel={title}>
      <View style={{ padding: 14, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line, gap: 10, minHeight: 100 }}>
        {icon}
        <View>
          <Text style={{ fontFamily: fonts.semibold, fontSize: 14, color: t.text }}>{title}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 11.5, color: t.muted, marginTop: 2 }}>{sub}</Text>
        </View>
      </View>
    </Press>
  );
}
