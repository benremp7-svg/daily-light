import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { confirmAsync } from '../../lib/dialog';
import { useStore } from '../../lib/store';
import { addDays, fromKey, longDate } from '../../lib/date';
import { newId, PersonalGoal } from '../../lib/model';
import { BADGES } from '../../lib/stats';
import { Button, Card, Chip, Kicker, Muted, Press, Segmented, Strong, useTheme } from '../../design/ui';
import { CheckIcon, CloseIcon } from '../../design/Icons';
import { fonts } from '../../design/tokens';
import { Field, HelpButtons, Toggle } from '../common';
import { PageShell } from '../PageShell';
import { Ring } from '../charts';
import { haptic } from '../../design/haptics';

const short = (k: string) => fromKey(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// ── Personal goal (new or existing) ────────────────────────────────
export function GoalPage({ id }: { id: string }) {
  const t = useTheme();
  const router = useRouter();
  const { state, today, put, remove, setExtras } = useStore();
  const existing = id !== 'new' ? state.goals[id] : undefined;
  const [draft, setDraft] = useState<PersonalGoal>(existing ?? { id: newId(), title: '', why: '', createdAt: new Date().toISOString(), milestones: [], checkins: [] });
  const [step, setStep] = useState('');
  const [note, setNote] = useState('');
  const g = existing ? state.goals[id] ?? draft : draft;
  const save = (next: PersonalGoal) => { if (existing) put('goals', next); else setDraft(next); };
  const done = g.milestones.filter((m) => m.done).length;
  const pct = g.milestones.length ? done / g.milestones.length : 0;

  const toggleMs = (mid: string) => {
    const milestones = g.milestones.map((m) => (m.id === mid ? { ...m, done: !m.done } : m));
    const allDone = milestones.length > 0 && milestones.every((m) => m.done);
    haptic[allDone ? 'success' : 'select']();
    save({ ...g, milestones });
    if (allDone && existing) setExtras((e) => (e.earned['personal-goal'] ? e : { ...e, earned: { ...e.earned, 'personal-goal': today } }));
  };
  const addStep = () => { if (!step.trim()) return; save({ ...g, milestones: [...g.milestones, { id: newId(), text: step.trim(), done: false }] }); setStep(''); };

  if (!existing) {
    return (
      <PageShell kicker="New goal" title="What are you working toward?">
        <Field value={draft.title} onChangeText={(title) => setDraft({ ...draft, title })} placeholder="e.g. Make the spring team" />
        <Field value={draft.why} onChangeText={(why) => setDraft({ ...draft, why })} placeholder="Why does it matter to you? (optional)" multiline />
        <Kicker>Target date (optional)</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {([['None', 0], ['1 month', 30], ['3 months', 91], ['6 months', 182], ['1 year', 365]] as [string, number][]).map(([l, d]) => (
            <Chip key={l} label={l} on={d ? draft.targetDate === addDays(today, d) : !draft.targetDate} onPress={() => setDraft({ ...draft, targetDate: d ? addDays(today, d) : undefined })} />
          ))}
        </View>
        <Kicker>Steps</Kicker>
        {draft.milestones.map((m) => <Muted key={m.id}>• {m.text}</Muted>)}
        <Field value={step} onChangeText={setStep} placeholder="+ Add a step, then press return" onSubmitEditing={addStep} returnKeyType="done" blurOnSubmit={false} />
        <Button title="Create goal" disabled={!draft.title.trim()} onPress={() => { put('goals', { ...draft, title: draft.title.trim() }); haptic.success(); router.back(); }} />
      </PageShell>
    );
  }

  return (
    <PageShell kicker="Personal goal" title={g.title} sub={g.why || undefined}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <Ring value={pct} size={88} label={`${Math.round(pct * 100)}%`} />
        <View style={{ flex: 1, gap: 4 }}>
          <Strong>{done} of {g.milestones.length} steps</Strong>
          {g.targetDate && <Muted>Target: {longDate(g.targetDate)}</Muted>}
          <Muted>Started {short(g.createdAt.slice(0, 10))}</Muted>
        </View>
      </Card>
      <Card>
        <Kicker style={{ marginBottom: 6 }}>Steps</Kicker>
        {g.milestones.map((m) => (
          <Press key={m.id} onPress={() => toggleMs(m.id)} haptics={false} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }} accessibilityRole="checkbox" accessibilityState={{ checked: m.done }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: m.done ? t.accent : t.line, backgroundColor: m.done ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              {m.done && <CheckIcon color={t.onAccent} size={13} />}
            </View>
            <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 15.5, color: m.done ? t.muted : t.text, textDecorationLine: m.done ? 'line-through' : 'none' }}>{m.text}</Text>
            <Press onPress={() => save({ ...g, milestones: g.milestones.filter((x) => x.id !== m.id) })} accessibilityLabel="Remove step" hitSlop={8}><CloseIcon color={t.faint} size={14} /></Press>
          </Press>
        ))}
        <Field value={step} onChangeText={setStep} placeholder="+ Add a step" onSubmitEditing={addStep} returnKeyType="done" blurOnSubmit={false} />
      </Card>
      <Card>
        <Kicker>Check-ins</Kicker>
        <Muted style={{ marginTop: 4 }}>How's it going? A sentence is plenty.</Muted>
        <Field value={note} onChangeText={setNote} placeholder="Today I…" style={{ marginTop: 10 }} />
        <Button small title="Add check-in" disabled={!note.trim()} onPress={() => { save({ ...g, checkins: [{ date: today, note: note.trim() }, ...g.checkins] }); setNote(''); haptic.success(); }} style={{ marginTop: 10, alignSelf: 'flex-start' }} />
        {g.checkins.map((c, i) => (
          <View key={i} style={{ marginTop: 12 }}>
            <Kicker>{short(c.date)}</Kicker>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, color: t.text, marginTop: 3 }}>{c.note}</Text>
          </View>
        ))}
      </Card>
      <View style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 4 }}>
        <Press onPress={() => { put('goals', { ...g, archived: true }); router.back(); }}><Muted>Archive</Muted></Press>
        <Press onPress={async () => { if (await confirmAsync('Delete this goal?', 'This can’t be undone.', 'Delete', true)) { remove('goals', g.id); router.back(); } }}>
          <Text style={{ fontFamily: fonts.medium, color: t.text, fontSize: 14, textDecorationLine: 'underline' }}>Delete</Text>
        </Press>
      </View>
    </PageShell>
  );
}

// ── Sports ───────────────────────────────────────────────────────────
const KINDS: [ 'play' | 'compliment' | 'win', string][] = [['play', 'Great play'], ['compliment', 'Compliment'], ['win', 'Win']];

export function SportsPage() {
  const t = useTheme();
  const { state, today, getDay, updateDay, setSettings, put, remove } = useStore();
  const day = getDay(today);
  const [tab, setTab] = useState<'gameday' | 'post' | 'bank'>(day.gameDay ? 'post' : 'gameday');
  const [item, setItem] = useState('');
  const [newCheck, setNewCheck] = useState('');
  const [pg, setPg] = useState({ well: '', work: '', letGo: '' });
  const [kind, setKind] = useState<'play' | 'compliment' | 'win'>('play');
  const bank = Object.values(state.confidence).sort((a, b) => b.date.localeCompare(a.date));
  const posts = Object.values(state.postgame).sort((a, b) => b.date.localeCompare(a.date));
  const list = state.settings.gameDayChecklist;

  return (
    <PageShell kicker="Sports" title="Play with a clear head.">
      <Segmented value={tab} onChange={setTab} options={[['gameday', 'Game Day'], ['post', 'Post-game'], ['bank', 'Confidence']]} />
      {tab === 'gameday' && (
        <>
          <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Strong>Game day today</Strong>
              <Muted style={{ marginTop: 2 }}>Shows a pre-game card on Today.</Muted>
            </View>
            <Toggle value={day.gameDay} onChange={(v) => updateDay(today, { gameDay: v })} label="Game day today" />
          </Card>
          <Card>
            <Kicker>Your pre-game checklist</Kicker>
            {list.map((c, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, gap: 10 }}>
                <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 15, color: t.text }}>{c}</Text>
                <Press onPress={() => setSettings({ gameDayChecklist: list.filter((_, j) => j !== i) })} accessibilityLabel={`Remove ${c}`} hitSlop={8}><CloseIcon color={t.faint} size={14} /></Press>
              </View>
            ))}
            <Field value={newCheck} onChangeText={setNewCheck} placeholder="+ Add an item" returnKeyType="done" blurOnSubmit={false}
              onSubmitEditing={() => { if (newCheck.trim()) setSettings({ gameDayChecklist: [...list, newCheck.trim()] }); setNewCheck(''); }} />
          </Card>
        </>
      )}
      {tab === 'post' && (
        <>
          <Card style={{ gap: 12 }}>
            <Kicker>After the game</Kicker>
            <Strong>What went well?</Strong>
            <Field value={pg.well} onChangeText={(well) => setPg({ ...pg, well })} placeholder="Even one shift or one shot" multiline />
            <Strong>One thing to work on</Strong>
            <Field value={pg.work} onChangeText={(work) => setPg({ ...pg, work })} placeholder="Just one" />
            <Strong>What can you let go of?</Strong>
            <Field value={pg.letGo} onChangeText={(letGo) => setPg({ ...pg, letGo })} placeholder="A mistake, a call, a bounce" />
            <Button title="Save reflection" disabled={!pg.well.trim() && !pg.work.trim() && !pg.letGo.trim()}
              onPress={() => { put('postgame', { id: newId(), date: today, ...pg }); if (pg.well.trim()) put('confidence', { id: newId(), date: today, kind: 'play', text: pg.well.trim() }); setPg({ well: '', work: '', letGo: '' }); haptic.success(); }} />
            <Muted style={{ fontSize: 12.5 }}>"What went well" also goes in your confidence bank.</Muted>
          </Card>
          {posts.slice(0, 10).map((p) => (
            <Card key={p.id}>
              <Kicker>{short(p.date)}</Kicker>
              {!!p.well && <Text style={{ fontFamily: fonts.body, color: t.text, marginTop: 6 }}>✓ {p.well}</Text>}
              {!!p.work && <Muted style={{ marginTop: 4 }}>Work on: {p.work}</Muted>}
              {!!p.letGo && <Muted style={{ marginTop: 4 }}>Let go: {p.letGo}</Muted>}
            </Card>
          ))}
        </>
      )}
      {tab === 'bank' && (
        <>
          <Card style={{ gap: 10 }}>
            <Muted>Save the good moments. Read them before a big game.</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>{KINDS.map(([k, l]) => <Chip key={k} label={l} on={kind === k} onPress={() => setKind(k)} />)}</View>
            <Field value={item} onChangeText={setItem} placeholder={kind === 'compliment' ? 'What did someone say?' : kind === 'win' ? 'What did you pull off?' : 'Describe the play'} multiline />
            <Button title="Add to bank" disabled={!item.trim()} onPress={() => { put('confidence', { id: newId(), date: today, kind, text: item.trim() }); setItem(''); haptic.success(); }} />
          </Card>
          {bank.map((c) => (
            <Press key={c.id} onLongPress={() => remove('confidence', c.id)} haptics={false} accessibilityHint="Long-press to remove">
              <Card>
                <Kicker style={{ color: t.accent }}>{KINDS.find((k) => k[0] === c.kind)?.[1]} · {short(c.date)}</Kicker>
                <Text style={{ fontFamily: fonts.serif, fontSize: 17, lineHeight: 24, color: t.text, marginTop: 6 }}>{c.text}</Text>
              </Card>
            </Press>
          ))}
        </>
      )}
    </PageShell>
  );
}

// ── Milestones ───────────────────────────────────────────────────────
export function BadgesPage() {
  const t = useTheme();
  const { state } = useStore();
  return (
    <PageShell kicker="Milestones" title="Things you've done." sub="No streak pressure. These just remember the good stuff.">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {BADGES.map((b) => {
          const on = state.extras.earned[b.id];
          return (
            <View key={b.id} style={{ width: '48%', padding: 16, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: on ? t.accent : t.line, opacity: on ? 1 : 0.45, gap: 6 }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: on ? t.accent : t.line, alignItems: 'center', justifyContent: 'center' }}>
                {on && <CheckIcon color={t.accent} size={15} />}
              </View>
              <Strong style={{ fontSize: 14.5 }}>{b.title}</Strong>
              <Muted style={{ fontSize: 12.5 }}>{on ? `${b.detail} ${short(on)}` : b.detail}</Muted>
            </View>
          );
        })}
      </View>
    </PageShell>
  );
}

// ── Help ─────────────────────────────────────────────────────────────
export function HelpPage() {
  return (
    <PageShell kicker="Need help?" title="You don't have to carry it alone.">
      <Card>
        <Strong>Talk to someone now</Strong>
        <Muted style={{ marginTop: 6, marginBottom: 12 }}>If you're struggling or thinking about hurting yourself, reach out. It's free, private and open 24/7.</Muted>
        <HelpButtons />
      </Card>
      <Card>
        <Strong>People who can help</Strong>
        <Muted style={{ marginTop: 6, lineHeight: 21 }}>A parent or family member · a school counselor · a coach · a youth pastor · your doctor. You don't need the perfect words. "I've been having a hard time" is enough to start.</Muted>
      </Card>
      <Card>
        <Strong>If you're in danger right now</Strong>
        <Muted style={{ marginTop: 6 }}>Call 911.</Muted>
      </Card>
    </PageShell>
  );
}
