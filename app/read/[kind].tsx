import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useStore } from '../../src/lib/store';
import { planById } from '../../src/content/plans';
import { QUESTIONS } from '../../src/content/questions';
import { Button, Card, Kicker, Muted, Press, useTheme } from '../../src/design/ui';
import { fonts } from '../../src/design/tokens';
import { PageShell } from '../../src/features/PageShell';
import { Field } from '../../src/features/common';
import { newId } from '../../src/lib/model';
import { haptic } from '../../src/design/haptics';
import { speak, stopSpeaking } from '../../src/lib/speech';
import { SpeakerIcon } from '../../src/design/Icons';

/** Reader for reading-plan days and Big Questions. */
export default function Read() {
  const { kind, id, day } = useLocalSearchParams<{ kind: string; id: string; day?: string }>();
  return kind === 'plan' ? <PlanDay id={id} day={Number(day ?? 0)} /> : <Question id={id} />;
}

function ReadAloud({ text }: { text: string }) {
  const t = useTheme();
  const [on, setOn] = useState(false);
  React.useEffect(() => () => { stopSpeaking(); }, []);
  return (
    <Press onPress={() => { if (on) { stopSpeaking(); setOn(false); } else { setOn(true); speak(text, () => setOn(false)); } }}
      accessibilityLabel={on ? 'Stop reading aloud' : 'Read aloud'} style={{ padding: 6 }}>
      <SpeakerIcon color={on ? t.accent : t.text} size={20} />
    </Press>
  );
}

function Question({ id }: { id: string }) {
  const t = useTheme();
  const router = useRouter();
  const i = QUESTIONS.findIndex((q) => q.id === id);
  const q = QUESTIONS[i] ?? QUESTIONS[0];
  const next = QUESTIONS[(i + 1) % QUESTIONS.length];
  return (
    <PageShell kicker={`Big question · ${q.minutes} min`} title={q.title} right={<ReadAloud text={`${q.title}. ${q.body}`} />}>
      <View style={{ gap: 16, paddingHorizontal: 4 }}>
        {q.body.split(/\n\n+/).map((p, k) => (
          <Text key={k} style={{ fontFamily: k === 0 ? fonts.serif : fonts.body, fontSize: k === 0 ? 20 : 16.5, lineHeight: k === 0 ? 29 : 26, color: t.text }}>{p}</Text>
        ))}
      </View>
      <Muted style={{ paddingHorizontal: 4, marginTop: 8 }}>Quotes from the World English Bible.</Muted>
      <Press onPress={() => router.replace({ pathname: '/read/[kind]', params: { kind: 'question', id: next.id } })} style={{ marginTop: 10 }}>
        <Card raised>
          <Kicker>Next</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 18, color: t.text, marginTop: 4 }}>{next.title} →</Text>
        </Card>
      </Press>
    </PageShell>
  );
}

function PlanDay({ id, day }: { id: string; day: number }) {
  const t = useTheme();
  const router = useRouter();
  const { state, today, setExtras, put } = useStore();
  const plan = planById(id);
  const [note, setNote] = useState('');
  if (!plan) return <PageShell title="Plan not found"><Muted>Try again from the Faith tab.</Muted></PageShell>;
  const r = plan.readings[day] ?? plan.readings[0];
  const prog = state.extras.plans[id];
  const isDone = !!prog?.done.includes(day);
  const fullText = r.passages.map((p) => p.verses.map((v) => v.t).join(' ')).join(' ');

  const finish = () => {
    haptic.success();
    setExtras((e) => {
      const cur = e.plans[id] ?? { startedAt: new Date().toISOString(), done: [] };
      const done = Array.from(new Set([...cur.done, day])).sort((a, b) => a - b);
      const all = done.length >= plan.readings.length;
      return { ...e, plans: { ...e.plans, [id]: { ...cur, done } }, earned: all && !e.earned['plan-done'] ? { ...e.earned, 'plan-done': today } : e.earned };
    });
    if (note.trim()) {
      put('journal', { id: newId(), date: today, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), body: note.trim(), prompt: `${plan.title}, day ${day + 1}: ${r.question}` });
    }
    router.back();
  };

  return (
    <PageShell kicker={`${plan.title} · Day ${day + 1} of ${plan.readings.length}`} title={r.title} sub={r.intro} right={<ReadAloud text={fullText} />}>
      {r.passages.map((p) => (
        <Card key={p.ref}>
          <Kicker style={{ color: t.accent, marginBottom: 10 }}>{p.ref}</Kicker>
          <Text style={{ fontFamily: fonts.serif, fontSize: 18, lineHeight: 30, color: t.text }}>
            {p.verses.map((v, k) => (
              <Text key={k}>
                <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: t.faint }}> {v.v} </Text>
                {v.t}
              </Text>
            ))}
          </Text>
        </Card>
      ))}
      <Muted style={{ paddingHorizontal: 4 }}>World English Bible (public domain). "Yahweh" is God's personal name; many Bibles print it as "the LORD."</Muted>
      <Card>
        <Kicker>Something to think about</Kicker>
        <Text style={{ fontFamily: fonts.serifItalic, fontSize: 19, lineHeight: 27, color: t.text, marginTop: 6 }}>{r.question}</Text>
        <Field value={note} onChangeText={setNote} placeholder="Jot a thought (saves to your journal)" multiline style={{ marginTop: 12 }} />
      </Card>
      <Button title={isDone ? 'Read again ✓' : 'Mark as read'} onPress={finish} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {day > 0 ? <Press onPress={() => router.replace({ pathname: '/read/[kind]', params: { kind: 'plan', id, day: String(day - 1) } })}><Muted>← Day {day}</Muted></Press> : <View />}
        {day < plan.readings.length - 1 && <Press onPress={() => router.replace({ pathname: '/read/[kind]', params: { kind: 'plan', id, day: String(day + 1) } })}><Muted>Day {day + 2} →</Muted></Press>}
      </View>
    </PageShell>
  );
}
