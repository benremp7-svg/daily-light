import React from 'react';
import { Text, View } from 'react-native';
import { useStore } from '../lib/store';
import { dayNumber } from '../lib/date';
import { Card, Kicker, Muted, Press, useTheme } from '../design/ui';
import { CheckIcon, PuckIcon } from '../design/Icons';
import { fonts } from '../design/tokens';

const LINES = [
  { loose: "Play loose. You've done the work. Trust your hands and your feet.", shake: 'Bad shift? Tap your stick, take one breath, and leave it on the bench.' },
  { loose: 'Your first shift sets the tone. Go hard, keep it simple, have fun.', shake: "The next shift doesn't know about the last one." },
  { loose: 'Nerves just mean you care. Turn them into speed.', shake: 'Short memory. Whatever happens, your job is the next puck.' },
  { loose: 'Play like you belong out there, because you do.', shake: 'A turnover is one play. How you respond is what people remember.' },
];

export const BREATHS = [
  'In through your nose for 4. Out slow for 6. Drop your shoulders.',
  'In for 4. On the way out, picture your first good play.',
  'In for 4. Out for 6, and tell yourself: "I belong here."',
];

/** Pre-game confidence card for Today when Game Day mode is on. */
export function GameDayCard() {
  const t = useTheme();
  const { state, today, getDay, updateDay } = useStore();
  const day = getDay(today);
  const line = LINES[dayNumber(today) % LINES.length];
  const done = day.checklistDone ?? [];
  const list = state.settings.gameDayChecklist;
  return (
    <Card style={{ borderColor: t.accent }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <PuckIcon color={t.accent} size={18} />
        <Kicker style={{ color: t.accent }}>Game day</Kicker>
      </View>
      <Text style={{ fontFamily: fonts.serif, fontSize: 21, lineHeight: 28, color: t.text, marginTop: 10 }}>{line.loose}</Text>
      <Muted style={{ marginTop: 8, fontSize: 15, lineHeight: 22 }}>{line.shake}</Muted>
      <View style={{ height: 1, backgroundColor: t.line, marginVertical: 14 }} />
      <Kicker style={{ marginBottom: 6 }}>3-breath reset · before warmups</Kicker>
      {BREATHS.map((b, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
          <Text style={{ fontFamily: fonts.semibold, color: t.accent }}>{i + 1}</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: t.text, flex: 1 }}>{b}</Text>
        </View>
      ))}
      {list.length > 0 && (
        <>
          <View style={{ height: 1, backgroundColor: t.line, marginVertical: 14 }} />
          <Kicker style={{ marginBottom: 4 }}>Pre-game checklist</Kicker>
          {list.map((item, i) => {
            const on = done.includes(i);
            return (
              <Press key={i} haptics="select" accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                onPress={() => updateDay(today, { checklistDone: on ? done.filter((x) => x !== i) : [...done, i] })}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7 }}>
                <View style={{ width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: on ? t.accent : t.line, alignItems: 'center', justifyContent: 'center' }}>
                  {on && <CheckIcon color={t.accent} size={15} />}
                </View>
                <Text style={{ fontFamily: fonts.body, fontSize: 15, color: on ? t.muted : t.text, textDecorationLine: on ? 'line-through' : 'none' }}>{item}</Text>
              </Press>
            );
          })}
        </>
      )}
    </Card>
  );
}
