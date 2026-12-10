import React from 'react';
import { Linking, Platform, Switch, Text, TextInput, TextInputProps, View } from 'react-native';
import { Button, Card, Muted, Press, Strong, useTheme } from '../design/ui';
import { fonts, radius } from '../design/tokens';
import { useStore } from '../lib/store';
import { haptic } from '../design/haptics';

export function fmtTime(h: number, m: number) {
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${ap}`;
}

export function TimeStepper({ h, m, onChange, step = 15 }: { h: number; m: number; onChange: (h: number, m: number) => void; step?: number }) {
  const t = useTheme();
  const move = (d: number) => {
    const total = (h * 60 + m + d + 1440) % 1440;
    onChange(Math.floor(total / 60), total % 60);
  };
  const b = (label: string, d: number) => (
    <Press
      haptics="select"
      onPress={() => move(d)}
      accessibilityLabel={`${d > 0 ? 'Later' : 'Earlier'} by ${Math.abs(d)} minutes`}
      style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 18, color: t.text }}>{label}</Text>
    </Press>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {b('−', -step)}
      <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.serif, fontSize: 20, color: t.text, minWidth: 92, textAlign: 'center' }}>{fmtTime(h, m)}</Text>
      {b('+', step)}
    </View>
  );
}

export function Field(p: TextInputProps & { big?: boolean }) {
  const t = useTheme();
  return (
    <TextInput
      placeholderTextColor={t.faint}
      {...p}
      style={[
        {
          borderWidth: 1, borderColor: t.line, backgroundColor: t.raised, borderRadius: radius.md,
          paddingHorizontal: 14, paddingVertical: 12, color: t.text, fontFamily: fonts.body, fontSize: 15.5, lineHeight: 22,
          minHeight: p.big ? 110 : undefined, textAlignVertical: p.multiline ? 'top' : 'center',
        },
        p.style,
      ]}
    />
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const t = useTheme();
  return (
    <Switch
      value={value}
      onValueChange={(v) => { haptic.select(); onChange(v); }}
      trackColor={{ true: t.accent, false: t.line }}
      thumbColor="#FFFFFF"
      {...({ activeThumbColor: "#FFFFFF" } as any)}
      accessibilityLabel={label}
    />
  );
}

const sms = (num: string, body?: string) => (body ? `sms:${num}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(body)}` : `sms:${num}`);

export function HelpButtons() {
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button small kind="secondary" title="Call 988" onPress={() => Linking.openURL('tel:988').catch(() => {})} />
        <Button small kind="secondary" title="Text 988" onPress={() => Linking.openURL(sms('988')).catch(() => {})} />
        <Button small kind="ghost" title="Text HOME to 741741" onPress={() => Linking.openURL(sms('741741', 'HOME')).catch(() => {})} />
      </View>
      <Muted style={{ fontSize: 12.5, marginTop: 10 }}>988 Suicide & Crisis Lifeline and Crisis Text Line. Free, private, 24/7.</Muted>
    </View>
  );
}

/** Gentle, dismissible card after a heavy stretch. Never diagnoses or labels. */
export function CareCard() {
  const { today, setExtras } = useStore();
  const t = useTheme();
  return (
    <Card style={{ borderColor: t.accent }}>
      <Strong>It's been a heavy few days. That's a lot to carry.</Strong>
      <Muted style={{ marginTop: 8, fontSize: 15, lineHeight: 22 }}>
        Talking to someone you trust, like a parent, a counselor, a coach or a youth pastor, can really help. You don't need the perfect words.
      </Muted>
      <Strong style={{ marginTop: 14, fontSize: 14 }}>Need to talk now?</Strong>
      <View style={{ marginTop: 8 }}><HelpButtons /></View>
      <Press onPress={() => setExtras((e) => ({ ...e, careDismissedOn: today }))} style={{ marginTop: 12, alignSelf: 'flex-start' }} accessibilityLabel="Dismiss">
        <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: t.muted }}>Dismiss</Text>
      </Press>
    </Card>
  );
}

export const INTERESTS = ['hockey', 'golf', 'school', 'friends', 'music', 'art', 'gaming', 'reading', 'outdoors', 'cooking', 'faith', 'movies'];
