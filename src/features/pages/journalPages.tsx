import React, { useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useStore } from '../../lib/store';
import { EMOTION_MAP, MORNING_MOODS } from '../../content/emotions';
import { goalById, verseById } from '../../content/pick';
import { addDays, fromKey, longDate } from '../../lib/date';
import { newId } from '../../lib/model';
import { Body, Button, Card, Chip, Kicker, Muted, Press, Rise, Strong, useTheme } from '../../design/ui';
import { EmotionFace } from '../../design/EmotionFace';
import { EnvelopeIcon, LockIcon } from '../../design/Icons';
import { fonts } from '../../design/tokens';
import { Sheet, SheetHandle } from '../../design/Sheet';
import { Field } from '../common';
import { PageShell } from '../PageShell';
import { Markdown, plain } from '../Markdown';
import { haptic } from '../../design/haptics';

const short = (k: string) => fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// ── Gratitude wall ────────────────────────────────────────────────
export function GratitudePage() {
  const t = useTheme();
  const { state, today, put, remove } = useStore();
  const [text, setText] = useState('');
  const items = Object.values(state.gratitude).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const add = () => {
    if (!text.trim()) return;
    put('gratitude', { id: newId(), date: today, createdAt: new Date().toISOString(), text: text.trim() });
    haptic.success();
    setText('');
  };
  return (
    <PageShell kicker="Gratitude" title="The good stuff." sub="Little things count. They add up to a wall worth looking at.">
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
        <Field value={text} onChangeText={setText} placeholder="One good thing…" style={{ flex: 1 }} returnKeyType="done" onSubmitEditing={add} />
        <Button title="Add" small onPress={add} disabled={!text.trim()} style={{ marginTop: 4 }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {items.map((g, i) => (
          <Animated.View key={g.id} entering={FadeIn.delay(Math.min(i, 12) * 40)} style={{ width: '48%' }}>
            <Press onLongPress={() => remove('gratitude', g.id)} haptics={false} scaleTo={0.98} accessibilityHint="Long-press to remove">
              <View style={{ padding: 16, borderRadius: 18, backgroundColor: i % 3 === 0 ? t.surface : t.raised, borderWidth: 0.5, borderColor: t.line, minHeight: 96, justifyContent: 'space-between', gap: 10 }}>
                <Text style={{ fontFamily: fonts.serif, fontSize: 16, lineHeight: 22, color: t.text }}>{g.text}</Text>
                <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: t.muted, letterSpacing: 1, textTransform: 'uppercase' }}>{short(g.date)}</Text>
              </View>
            </Press>
          </Animated.View>
        ))}
      </View>
      {!items.length && <Muted style={{ textAlign: 'center', marginTop: 20 }}>Your wall starts with one thing.</Muted>}
    </PageShell>
  );
}

// ── Letters to future me ──────────────────────────────────────────
const PRESETS: [string, number][] = [['1 month', 30], ['3 months', 91], ['6 months', 182], ['1 year', 365]];

export function LettersPage() {
  const t = useTheme();
  const { state, today, put } = useStore();
  const sheet = useRef<SheetHandle>(null);
  const readSheet = useRef<SheetHandle>(null);
  const [body, setBody] = useState('');
  const [days, setDays] = useState(182);
  const [reading, setReading] = useState<string | null>(null);
  const letters = Object.values(state.letters).sort((a, b) => a.unlockDate.localeCompare(b.unlockDate));
  const unlock = addDays(today, days);

  const seal = () => {
    put('letters', { id: newId(), createdAt: new Date().toISOString(), unlockDate: unlock, body: body.trim() });
    haptic.success();
    setBody('');
    sheet.current?.close();
  };
  const open = (id: string) => {
    const l = state.letters[id];
    if (!l.openedAt) put('letters', { ...l, openedAt: new Date().toISOString() });
    haptic.success();
    setReading(id);
    readSheet.current?.open();
  };
  const r = reading ? state.letters[reading] : null;

  return (
    <PageShell kicker="Letters" title="To future you." sub="Write a letter, seal it, and pick a day. We'll let you know when it opens."
      right={<Button small title="Write one" onPress={() => sheet.current?.open()} />}>
      {letters.map((l, i) => {
        const ready = l.unlockDate <= today;
        return (
          <Rise key={l.id} i={i}>
            <Press disabled={!ready} onPress={() => open(l.id)} accessibilityLabel={ready ? 'Open letter' : `Sealed until ${short(l.unlockDate)}`}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16, borderColor: ready && !l.openedAt ? t.accent : t.line }}>
                <View style={{ width: 52, height: 40, borderRadius: 8, borderWidth: 1, borderColor: ready ? t.accent : t.line, alignItems: 'center', justifyContent: 'center', backgroundColor: t.raised }}>
                  {ready ? <EnvelopeIcon color={t.accent} /> : <LockIcon color={t.muted} size={18} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Strong>{l.openedAt ? 'Opened' : ready ? 'Ready to open' : 'Sealed'}</Strong>
                  <Muted style={{ marginTop: 2 }}>Written {short(l.createdAt.slice(0, 10))} · {ready ? 'opened' : 'opens'} {short(l.unlockDate)}</Muted>
                </View>
              </Card>
            </Press>
          </Rise>
        );
      })}
      {!letters.length && <Muted style={{ textAlign: 'center', marginTop: 20 }}>No letters yet. Future you would love one.</Muted>}

      <Sheet ref={sheet} snapPoints={['88%']}>
        <Kicker>Dear future me</Kicker>
        <Field value={body} onChangeText={setBody} placeholder="What do you want to remember? What are you hoping for? What do you want to ask yourself?" multiline big style={{ minHeight: 200 }} />
        <Kicker>Open in</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {PRESETS.map(([label, d]) => <Chip key={label} label={label} on={days === d} onPress={() => setDays(d)} />)}
        </View>
        <Muted>Opens {longDate(unlock)}</Muted>
        <Button title="Seal letter" onPress={seal} disabled={!body.trim()} />
      </Sheet>
      <Sheet ref={readSheet} snapPoints={['85%']} onClose={() => setReading(null)}>
        {r && (
          <Animated.View entering={ZoomIn.springify().damping(16)} style={{ gap: 14 }}>
            <Kicker style={{ color: t.accent }}>From {longDate(r.createdAt.slice(0, 10))}</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 30, color: t.text }}>{r.body}</Text>
          </Animated.View>
        )}
      </Sheet>
    </PageShell>
  );
}

// ── Search ────────────────────────────────────────────────────────
type Hit = { key: string; date: string; kind: string; text: string; go: () => void };

export function SearchPage() {
  const t = useTheme();
  const router = useRouter();
  const { state } = useStore();
  const [q, setQ] = useState('');
  const hits = useMemo<Hit[]>(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return [];
    const out: Hit[] = [];
    const has = (s?: string) => !!s && s.toLowerCase().includes(needle);
    const toDay = (date: string) => () => router.push({ pathname: '/page/[name]', params: { name: 'day', date } });
    for (const d of Object.values(state.days)) {
      const e = d.entry;
      if (e && (e.words.some(has) || has(e.note) || has(e.gratitude) || e.factors?.some(has) || has(EMOTION_MAP[e.primary].label)))
        out.push({ key: `d${d.date}`, date: d.date, kind: 'Check-in', text: [EMOTION_MAP[e.primary].label, e.words.join(', '), e.note].filter(Boolean).join(' · '), go: toDay(d.date) });
      if (has(d.checkInAnswer)) out.push({ key: `a${d.date}`, date: d.date, kind: 'Answer', text: d.checkInAnswer, go: toDay(d.date) });
    }
    for (const j of Object.values(state.journal)) if (has(j.body)) out.push({ key: j.id, date: j.date, kind: 'Journal', text: plain(j.body), go: () => router.push({ pathname: '/write', params: { id: j.id } }) });
    for (const g of Object.values(state.gratitude)) if (has(g.text) && !g.id.startsWith('day-')) out.push({ key: g.id, date: g.date, kind: 'Gratitude', text: g.text, go: toDay(g.date) });
    for (const p of Object.values(state.prayers)) if (has(p.text)) out.push({ key: p.id, date: p.createdAt.slice(0, 10), kind: 'Prayer', text: p.text, go: () => router.push({ pathname: '/page/[name]', params: { name: 'prayers' } }) });
    for (const l of Object.values(state.letters)) if (l.openedAt && has(l.body)) out.push({ key: l.id, date: l.createdAt.slice(0, 10), kind: 'Letter', text: l.body, go: () => router.push({ pathname: '/page/[name]', params: { name: 'letters' } }) });
    return out.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 80);
  }, [q, state]);

  return (
    <PageShell kicker="Search" title="Find a day.">
      <Field value={q} onChangeText={setQ} placeholder="A word, a feeling, a name…" autoFocus returnKeyType="search" />
      {q.trim().length >= 2 && <Muted>{hits.length} {hits.length === 1 ? 'result' : 'results'}</Muted>}
      {hits.map((h) => (
        <Press key={h.key} onPress={h.go} scaleTo={0.99}>
          <Card style={{ paddingVertical: 14 }}>
            <Kicker>{h.kind} · {short(h.date)}</Kicker>
            <Text numberOfLines={3} style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: t.text, marginTop: 6 }}>{h.text}</Text>
          </Card>
        </Press>
      ))}
    </PageShell>
  );
}

// ── One day ───────────────────────────────────────────────────────
export function DayPage({ date }: { date: string }) {
  const t = useTheme();
  const router = useRouter();
  const { state } = useStore();
  const d = state.days[date];
  if (!d) return <PageShell title={longDate(date)}><Muted>Nothing saved for this day.</Muted></PageShell>;
  const e = d.entry;
  const verse = verseById(d.verseId);
  const goal = goalById(d.goalId);
  const pages = Object.values(state.journal).filter((j) => j.date === date);
  const grats = Object.values(state.gratitude).filter((g) => g.date === date && g.text !== e?.gratitude);
  return (
    <PageShell kicker={e ? EMOTION_MAP[e.primary].label : 'A day'} title={longDate(date)}>
      {e ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <EmotionFace emotion={e.primary} size={56} />
            {e.secondary && <EmotionFace emotion={e.secondary} size={42} />}
            <View style={{ flex: 1 }}>
              <Strong>{EMOTION_MAP[e.primary].label}{e.secondary ? ` + ${EMOTION_MAP[e.secondary].label.toLowerCase()}` : ''}</Strong>
              <Muted style={{ marginTop: 2 }}>{e.intensity >= 0.75 ? 'Strongly' : e.intensity <= 0.25 ? 'A little' : 'Somewhat'}{e.energy ? ` · ${e.energy} energy` : ''}{e.sleep != null ? ` · ${e.sleep}h sleep` : ''}</Muted>
            </View>
          </View>
          {e.words.length > 0 && <Muted style={{ marginTop: 14 }}>{e.words.join(' · ')}</Muted>}
          {e.factors?.length > 0 && <Muted style={{ marginTop: 6 }}>Shaped by: {e.factors.join(', ')}</Muted>}
          {!!e.gratitude && <View style={{ marginTop: 14 }}><Kicker>One good thing</Kicker><Text style={{ fontFamily: fonts.serifItalic, fontSize: 17, color: t.text, marginTop: 4 }}>{e.gratitude}</Text></View>}
          {!!e.note && <View style={{ marginTop: 14 }}><Kicker>Anything else</Kicker><Body style={{ marginTop: 4 }}>{e.note}</Body></View>}
        </Card>
      ) : <Card><Muted>No evening check-in this day. That's okay.</Muted></Card>}
      {d.morningMood && <Card><Kicker>Morning</Kicker><Strong style={{ marginTop: 4 }}>Woke up feeling {MORNING_MOODS[d.morningMood - 1].label.toLowerCase()}</Strong></Card>}
      <Card>
        <Kicker style={{ color: t.accent }}>Goal · {goal.size}</Kicker>
        <Text style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 26, color: t.text, marginTop: 6 }}>{goal.text}</Text>
        <Muted style={{ marginTop: 6 }}>{d.goalDone ? 'Done ✓' : "Not that day, and that's okay."}</Muted>
      </Card>
      {!!d.checkInAnswer && <Card><Kicker>{verse.checkInQuestion}</Kicker><Body style={{ marginTop: 6 }}>{d.checkInAnswer}</Body></Card>}
      {grats.map((g) => <Card key={g.id}><Kicker>Gratitude</Kicker><Body style={{ marginTop: 4 }}>{g.text}</Body></Card>)}
      {pages.map((j) => (
        <Press key={j.id} onPress={() => router.push({ pathname: '/write', params: { id: j.id } })}>
          <Card><Kicker>Journal</Kicker><View style={{ marginTop: 6 }}><Markdown text={j.body} size={15} /></View></Card>
        </Press>
      ))}
      <Card>
        <Kicker>{verse.reference}</Kicker>
        <Text style={{ fontFamily: fonts.serif, fontSize: 17, lineHeight: 26, color: t.text, marginTop: 6 }}>{verse.text}</Text>
      </Card>
      {d.gameDay && <Muted style={{ paddingHorizontal: 4 }}>Game day</Muted>}
    </PageShell>
  );
}
