import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useStore } from '../../lib/store';
import { fromKey } from '../../lib/date';
import { newId } from '../../lib/model';
import { Button, Card, Kicker, Muted, Press, Segmented, useTheme } from '../../design/ui';
import { fonts } from '../../design/tokens';
import { Field } from '../common';
import { PageShell } from '../PageShell';
import { haptic } from '../../design/haptics';

const short = (iso: string) => fromKey(iso.slice(0, 10)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function PrayersPage() {
  const t = useTheme();
  const { state, today, put, remove } = useStore();
  const [text, setText] = useState('');
  const [tab, setTab] = useState<'waiting' | 'answered'>('waiting');
  const [answering, setAnswering] = useState<string | null>(null);
  const [answerNote, setAnswerNote] = useState('');
  const list = Object.values(state.prayers).filter((p) => p.status === tab).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const add = () => {
    if (!text.trim()) return;
    put('prayers', { id: newId(), createdAt: new Date().toISOString(), text: text.trim(), status: 'waiting' });
    haptic.success();
    setText('');
    setTab('waiting');
  };

  return (
    <PageShell kicker="Prayer journal" title="Just talk." sub="You don't need fancy words. Write it like you'd say it.">
      <Card>
        <Field value={text} onChangeText={setText} placeholder="God, today I…" multiline big style={{ minHeight: 110 }} />
        <Button title="Save prayer" onPress={add} disabled={!text.trim()} style={{ marginTop: 12 }} />
      </Card>
      <Segmented value={tab} onChange={setTab} options={[['waiting', 'Still waiting'], ['answered', 'Answered']]} />
      {list.map((p) => (
        <Animated.View key={p.id} entering={FadeIn}>
          <Card>
            <Kicker>{short(p.createdAt)}</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 17, lineHeight: 25, color: t.text, marginTop: 6 }}>{p.text}</Text>
            {p.status === 'answered' && (
              <View style={{ marginTop: 10, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: t.accent }}>
                <Kicker style={{ color: t.accent }}>Answered {p.answeredAt ? short(p.answeredAt) : ''}</Kicker>
                {!!p.answerNote && <Muted style={{ marginTop: 4 }}>{p.answerNote}</Muted>}
              </View>
            )}
            {answering === p.id ? (
              <View style={{ marginTop: 12, gap: 8 }}>
                <Field value={answerNote} onChangeText={setAnswerNote} placeholder="How was it answered? (optional)" multiline />
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Button small title="Mark answered" onPress={() => { put('prayers', { ...p, status: 'answered', answeredAt: new Date().toISOString(), answerNote: answerNote.trim() || undefined }); haptic.success(); setAnswering(null); setAnswerNote(''); }} />
                  <Button small kind="ghost" title="Cancel" onPress={() => setAnswering(null)} />
                </View>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', gap: 18, marginTop: 12 }}>
                {p.status === 'waiting'
                  ? <Press onPress={() => setAnswering(p.id)}><Text style={{ fontFamily: fonts.medium, color: t.accent, fontSize: 13.5 }}>Answered?</Text></Press>
                  : <Press onPress={() => put('prayers', { ...p, status: 'waiting', answeredAt: undefined })}><Muted style={{ fontSize: 13.5 }}>Move back to waiting</Muted></Press>}
                <Press onPress={() => remove('prayers', p.id)}><Muted style={{ fontSize: 13.5 }}>Delete</Muted></Press>
              </View>
            )}
          </Card>
        </Animated.View>
      ))}
      {!list.length && <Muted style={{ textAlign: 'center', marginTop: 10 }}>{tab === 'waiting' ? 'Nothing here yet.' : 'When a prayer gets answered, mark it. It’s good to look back.'}</Muted>}
    </PageShell>
  );
}
