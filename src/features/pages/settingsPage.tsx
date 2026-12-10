import React, { useState } from 'react';
import { Alert, Platform, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useStore } from '../../lib/store';
import { FaithLevel, ThemePref } from '../../lib/model';
import { ACCENTS, AccentKey, fonts, makeTheme } from '../../design/tokens';
import { Button, Card, Chip, Kicker, Muted, Press, Segmented, Strong, useTheme } from '../../design/ui';
import { CheckIcon } from '../../design/Icons';
import { Field, INTERESTS, TimeStepper, Toggle, fmtTime } from '../common';
import { PageShell } from '../PageShell';
import { authAvailable, authenticate } from '../Lock';
import { sendTest } from '../../lib/notifications';
import { fromBackup, toBackup, toHtml } from '../../lib/backup';
import { haptic } from '../../design/haptics';

function Line({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}>
      <View style={{ flex: 1 }}>
        <Strong style={{ fontSize: 15 }}>{title}</Strong>
        {!!sub && <Muted style={{ fontSize: 12.5, marginTop: 2 }}>{sub}</Muted>}
      </View>
      {children}
    </View>
  );
}

export function SettingsPage() {
  const t = useTheme();
  const router = useRouter();
  const { state, setSettings, replaceAll, wipe } = useStore();
  const s = state.settings;
  const [busy, setBusy] = useState(false);
  const web = Platform.OS === 'web';

  const exportJson = async () => {
    if (web) return Alert.alert('Export works on your phone', 'Open Daily Light in Expo Go to export.');
    try {
      const f = new File(Paths.cache, `daily-light-${new Date().toISOString().slice(0, 10)}.json`);
      if (f.exists) f.delete();
      f.create();
      await f.write(toBackup(state));
      await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup', UTI: 'public.json' });
    } catch { Alert.alert("Couldn't export", 'Please try again.'); }
  };
  const exportPdf = async () => {
    try {
      setBusy(true);
      if (web) { await Print.printAsync({ html: toHtml(state) }); return; }
      const { uri } = await Print.printToFileAsync({ html: toHtml(state) });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Your journal', UTI: 'com.adobe.pdf' });
    } catch { Alert.alert("Couldn't make the PDF", 'Please try again.'); } finally { setBusy(false); }
  };
  const importJson = async () => {
    try {
      const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'public.json', '*/*'], copyToCacheDirectory: true });
      if (r.canceled || !r.assets?.[0]) return;
      const a = r.assets[0];
      const text = web && a.file ? await a.file.text() : await new File(a.uri).text();
      const next = fromBackup(text);
      const n = Object.keys(next.days).length;
      Alert.alert('Restore this backup?', `It has ${n} ${n === 1 ? 'day' : 'days'}. Everything currently in the app will be replaced.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Restore', style: 'destructive', onPress: async () => { await replaceAll(next); haptic.success(); Alert.alert('Restored', 'Your data is back.'); } },
      ]);
    } catch (e: any) { Alert.alert("Couldn't import", e?.message ?? 'Please try another file.'); }
  };
  const toggleLock = async (v: boolean) => {
    if (!v) return setSettings({ appLock: false });
    const a = await authAvailable();
    if (!a.ok) return Alert.alert('App lock unavailable', web ? 'App lock works on your phone.' : 'Set up a passcode or Face ID on your phone first.');
    if (await authenticate()) setSettings({ appLock: true });
  };
  const deleteAll = () =>
    Alert.alert('Delete everything?', 'All check-ins, journal pages, letters, prayers, goals and settings will be erased from this phone. This can’t be undone. Export a backup first if you want to keep anything.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete everything', style: 'destructive', onPress: () => Alert.alert('Are you sure?', 'This is permanent.', [
        { text: 'Keep my data', style: 'cancel' },
        { text: 'Yes, delete', style: 'destructive', onPress: async () => { await wipe(); router.replace('/onboarding'); } },
      ]) },
    ]);

  return (
    <PageShell kicker="Settings" title="Make it yours.">
      <Card>
        <Kicker>You</Kicker>
        <Field value={s.name} onChangeText={(name) => setSettings({ name })} placeholder="Your first name" style={{ marginTop: 10 }} />
      </Card>

      <Card>
        <Kicker>Notifications</Kicker>
        <Line title="Morning brief" sub={`${fmtTime(s.wakeHour, s.wakeMinute)} · previews today's goal${s.growthEnabled && s.conceptInMorning ? ' and concept' : ''}`}>
          <TimeStepper h={s.wakeHour} m={s.wakeMinute} onChange={(h, m) => setSettings({ wakeHour: h, wakeMinute: m })} />
        </Line>
        <Line title="Evening check-in" sub={s.eveningEnabled ? fmtTime(s.bedHour, s.bedMinute) : 'Off'}>
          <Toggle value={s.eveningEnabled} onChange={(eveningEnabled) => setSettings({ eveningEnabled })} label="Evening check-in" />
        </Line>
        {s.eveningEnabled && <View style={{ alignItems: 'flex-end' }}><TimeStepper h={s.bedHour} m={s.bedMinute} onChange={(h, m) => setSettings({ bedHour: h, bedMinute: m })} /></View>}
        <Line title="Noon nudge" sub="A gentle goal reminder if it's not done"><Toggle value={s.noonNudge} onChange={(noonNudge) => setSettings({ noonNudge })} label="Noon nudge" /></Line>
        <Line title="Weekly review" sub="Sunday evening"><Toggle value={s.weeklyReview} onChange={(weeklyReview) => setSettings({ weeklyReview })} label="Weekly review" /></Line>
        <Line title={'"We miss you"'} sub="One note after 3 quiet days"><Toggle value={s.missYou} onChange={(missYou) => setSettings({ missYou })} label="We miss you" /></Line>
        {!web && <Button small kind="ghost" title="Send a test notification" onPress={() => sendTest().catch(() => {})} style={{ alignSelf: 'flex-start', marginTop: 8 }} />}
      </Card>

      <Card>
        <Kicker>Daily Growth</Kicker>
        <Line title="Growth" sub={s.growthEnabled ? 'Concept of the day, habits, reading' : 'Hidden. Your Growth data is kept.'}>
          <Toggle value={s.growthEnabled} onChange={(growthEnabled) => setSettings({ growthEnabled })} label="Growth section" />
        </Line>
        {s.growthEnabled && (
          <>
            <Line title="Concept in morning notification" sub="Adds one line to the 6 AM note. No extra ping.">
              <Toggle value={s.conceptInMorning} onChange={(conceptInMorning) => setSettings({ conceptInMorning })} label="Concept in morning notification" />
            </Line>
            <Line title="Reading reminder" sub={s.readingReminder ? `${fmtTime(s.readingHour, s.readingMinute)} if you haven't read yet` : 'Off'}>
              <Toggle value={s.readingReminder} onChange={(readingReminder) => setSettings({ readingReminder })} label="Reading reminder" />
            </Line>
            {s.readingReminder && <View style={{ alignItems: 'flex-end' }}><TimeStepper h={s.readingHour} m={s.readingMinute} onChange={(h, m) => setSettings({ readingHour: h, readingMinute: m })} /></View>}
            <Line title="Streak freeze" sub="One missed day a week won't reset a streak">
              <Toggle value={s.streakFreeze} onChange={(streakFreeze) => setSettings({ streakFreeze })} label="Streak freeze" />
            </Line>
          </>
        )}
      </Card>

      <Card>
        <Kicker>Look</Kicker>
        <View style={{ marginTop: 10 }}>
          <Segmented value={s.theme} onChange={(theme: ThemePref) => setSettings({ theme })} options={[['dark', 'Dark'], ['light', 'Light'], ['system', 'System']]} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
          {(Object.keys(ACCENTS) as AccentKey[]).map((k) => {
            const c = makeTheme(t.mode, k).accent;
            return (
              <Press key={k} onPress={() => setSettings({ accent: k })} haptics="select" accessibilityLabel={ACCENTS[k].name} accessibilityState={{ selected: s.accent === k }} style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: c, alignItems: 'center', justifyContent: 'center', borderWidth: s.accent === k ? 2 : 0, borderColor: t.text }}>
                  {s.accent === k && <CheckIcon color={t.onAccent} size={16} />}
                </View>
                <Text style={{ fontFamily: fonts.medium, fontSize: 10.5, color: t.muted }}>{ACCENTS[k].name.split(' ')[0]}</Text>
              </Press>
            );
          })}
        </View>
      </Card>

      <Card>
        <Kicker>Faith</Kicker>
        <View style={{ gap: 8, marginTop: 10 }}>
          {([['verse', 'Just a daily verse'], ['reflection', 'Verses + reflection'], ['deeper', 'Go deeper']] as [FaithLevel, string][]).map(([k, l]) => (
            <Chip key={k} label={l} on={s.faithLevel === k} onPress={() => setSettings({ faithLevel: k })} />
          ))}
        </View>
        <Kicker style={{ marginTop: 18 }}>Interests</Kicker>
        <Muted style={{ fontSize: 12.5, marginTop: 4 }}>Shapes your goals and notes.</Muted>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {INTERESTS.map((i) => (
            <Chip key={i} label={i} on={s.interests.includes(i)} onPress={() => setSettings({ interests: s.interests.includes(i) ? s.interests.filter((x) => x !== i) : [...s.interests, i] })} />
          ))}
        </View>
        <Kicker style={{ marginTop: 18 }}>Goal size</Kicker>
        <View style={{ marginTop: 10 }}>
          <Segmented value={s.goalPref} onChange={(goalPref) => setSettings({ goalPref })} options={[['mix', 'Mix'], ['small', 'Mostly small'], ['big', 'Bigger']]} />
        </View>
      </Card>

      <Card>
        <Kicker>Privacy</Kicker>
        <Line title="App lock" sub="Face ID or passcode when you open the app"><Toggle value={s.appLock} onChange={toggleLock} label="App lock" /></Line>
        <Muted style={{ fontSize: 12.5 }}>Everything stays on this phone. No account, no server.</Muted>
      </Card>

      <Card style={{ gap: 10 }}>
        <Kicker>Your data</Kicker>
        <Button kind="secondary" title="Export backup (JSON)" onPress={exportJson} />
        <Button kind="secondary" title={busy ? 'Making PDF…' : 'Export journal as PDF'} onPress={exportPdf} disabled={busy} />
        <Button kind="secondary" title="Import / restore backup" onPress={importJson} />
      </Card>

      <Press onPress={() => router.push({ pathname: '/page/[name]', params: { name: 'help' } })}>
        <Card raised><Strong>Need help?</Strong><Muted style={{ marginTop: 4 }}>988 and Crisis Text Line</Muted></Card>
      </Press>

      <Button kind="danger" title="Delete all data" onPress={deleteAll} />
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>Daily Light 2.0 · Bible text: World English Bible (public domain)</Muted>
    </PageShell>
  );
}
