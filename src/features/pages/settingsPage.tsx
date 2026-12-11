import React, { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { useStore } from '../../lib/store';
import { dateKey } from '../../lib/date';
import { useCloud } from '../../lib/cloud';
import { FaithLevel, ThemePref } from '../../lib/model';
import { fonts } from '../../design/tokens';
import { Button, Card, Chip, Kicker, Muted, Press, Segmented, Strong, useTheme } from '../../design/ui';
import { Field, INTERESTS, TimeStepper, Toggle, fmtTime } from '../common';
import { PageShell } from '../PageShell';
import { authAvailable, authenticate } from '../Lock';
import { sendTest } from '../../lib/notifications';
import { fromBackup, toBackup, toHtml } from '../../lib/backup';
import { confirmAsync, downloadFile, notify, printHtml } from '../../lib/dialog';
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

/** True when the website is running as an installed Home Screen app. */
const installed = () => Platform.OS === 'web' && typeof window !== 'undefined'
  && (window.matchMedia?.('(display-mode: standalone)').matches || (window.navigator as any).standalone === true);

export function SettingsPage() {
  const t = useTheme();
  const router = useRouter();
  const { state, setSettings, replaceAll, wipe } = useStore();
  const cloud = useCloud();
  const s = state.settings;
  const [busy, setBusy] = useState(false);
  const web = Platform.OS === 'web';

  const stamp = () => dateKey(); // local date, not UTC

  const exportJson = async () => {
    try {
      if (web) { downloadFile(`daily-light-${stamp()}.json`, toBackup(state)); return; }
      const f = new File(Paths.cache, `daily-light-${stamp()}.json`);
      if (f.exists) f.delete();
      f.create();
      await f.write(toBackup(state));
      await Sharing.shareAsync(f.uri, { mimeType: 'application/json', dialogTitle: 'Save your backup', UTI: 'public.json' });
    } catch { notify("Couldn't export", 'Please try again.'); }
  };
  const exportPdf = async () => {
    try {
      setBusy(true);
      if (web) { if (!printHtml(toHtml(state))) notify('Allow pop-ups to print', 'Your browser blocked the print window. Allow pop-ups for this site and try again.'); return; }
      const { uri } = await Print.printToFileAsync({ html: toHtml(state) });
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Your journal', UTI: 'com.adobe.pdf' });
    } catch { notify("Couldn't make the PDF", 'Please try again.'); } finally { setBusy(false); }
  };
  const importJson = async () => {
    try {
      // On the website this opens the browser's file picker.
      const r = await DocumentPicker.getDocumentAsync({ type: web ? ['application/json', '.json'] : ['application/json', 'public.json', '*/*'], copyToCacheDirectory: true });
      if (r.canceled || !r.assets?.[0]) return;
      const a = r.assets[0];
      const text = web && a.file ? await a.file.text() : await new File(a.uri).text();
      const next = fromBackup(text);
      const n = Object.keys(next.days).length;
      const ok = await confirmAsync('Restore this backup?', `It has ${n} ${n === 1 ? 'day' : 'days'}. Everything currently in the app${cloud.enabled ? ' and your account' : ''} will be replaced.`, 'Restore', true);
      if (!ok) return;
      await replaceAll(next);
      haptic.success();
      notify('Restored', 'Your data is back.');
    } catch (e: any) { notify("Couldn't import", e?.message ?? 'Please try another file.'); }
  };
  const toggleLock = async (v: boolean) => {
    if (!v) return setSettings({ appLock: false });
    const a = await authAvailable();
    if (!a.ok) return notify('App lock unavailable', 'Set up a passcode or Face ID on your phone first.');
    if (await authenticate()) setSettings({ appLock: true });
  };
  const deleteAll = async () => {
    const where = cloud.enabled ? 'from this device and your account' : 'from this device';
    if (!(await confirmAsync('Delete everything?', `All check-ins, journal pages, letters, prayers, goals, learning progress and settings will be erased ${where}. This can’t be undone. Export a backup first if you want to keep anything.`, 'Delete everything', true))) return;
    if (!(await confirmAsync('Are you sure?', 'This is permanent.', 'Yes, delete', true))) return;
    await wipe();
    router.replace('/onboarding');
  };
  const signOut = async () => {
    if (!(await confirmAsync('Sign out?', 'Your data stays safe in your account. It will be removed from this device until you sign in again.', 'Sign out'))) return;
    const r = await cloud.signOut();
    if (r === 'unsaved' && await confirmAsync('Some changes aren\'t saved yet', 'They couldn\'t reach the cloud. Sign out anyway and lose them? Or cancel, check your connection and try again.', 'Sign out anyway', true)) await cloud.signOut(true);
  };
  const savedLine = cloud.status === 'saving' ? 'Saving…'
    : cloud.status === 'error' ? 'Not saved to the cloud yet. Your changes are safe on this device.'
    : cloud.lastSaved ? `Saved to your account at ${new Date(cloud.lastSaved).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : 'Saved to your account';

  return (
    <PageShell kicker="Settings" title="Make it yours.">
      {cloud.enabled && (
        <Card style={{ gap: 4 }}>
          <Kicker>Account</Kicker>
          <Strong style={{ marginTop: 8 }}>{cloud.email}</Strong>
          <Muted style={{ fontSize: 12.5 }}>{savedLine}</Muted>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            {cloud.status === 'error' && <Button small kind="secondary" title="Try again" onPress={cloud.retry} />}
            <Button small kind="secondary" title="Sign out" onPress={signOut} />
          </View>
        </Card>
      )}

      <Card>
        <Kicker>You</Kicker>
        <Field value={s.name} onChangeText={(name) => setSettings({ name })} placeholder="Your first name" style={{ marginTop: 10 }} />
      </Card>

      {/* Notifications, App lock and reminders only work in the phone app, so the website doesn't show them. */}
      {!web && <Card>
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
        <Button small kind="ghost" title="Send a test notification" onPress={() => sendTest().catch(() => {})} style={{ alignSelf: 'flex-start', marginTop: 8 }} />
      </Card>}

      <Card>
        <Kicker>Daily Growth</Kicker>
        <Line title="Growth" sub={s.growthEnabled ? 'Concept of the day, habits, reading' : 'Hidden. Your Growth data is kept.'}>
          <Toggle value={s.growthEnabled} onChange={(growthEnabled) => setSettings({ growthEnabled })} label="Growth section" />
        </Line>
        {s.growthEnabled && (
          <>
            {!web && <><Line title="Concept in morning notification" sub="Adds one line to the 6 AM note. No extra ping.">
              <Toggle value={s.conceptInMorning} onChange={(conceptInMorning) => setSettings({ conceptInMorning })} label="Concept in morning notification" />
            </Line>
            <Line title="Reading reminder" sub={s.readingReminder ? `${fmtTime(s.readingHour, s.readingMinute)} if you haven't read yet` : 'Off'}>
              <Toggle value={s.readingReminder} onChange={(readingReminder) => setSettings({ readingReminder })} label="Reading reminder" />
            </Line>
            {s.readingReminder && <View style={{ alignItems: 'flex-end' }}><TimeStepper h={s.readingHour} m={s.readingMinute} onChange={(h, m) => setSettings({ readingHour: h, readingMinute: m })} /></View>}</>}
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
        <Muted style={{ fontSize: 12.5, marginTop: 10 }}>Black, white and grays only.</Muted>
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
        {!web && <Line title="App lock" sub="Face ID or passcode when you open the app"><Toggle value={s.appLock} onChange={toggleLock} label="App lock" /></Line>}
        <Muted style={{ fontSize: 12.5, marginTop: web ? 8 : 0 }}>
          {cloud.enabled
            ? 'Only your email can sign in. Your data is saved on this device and in your private account, which only you can read.'
            : 'Everything stays on this device. Cloud sign-in isn\'t set up for this copy of the app.'}
        </Muted>
      </Card>

      {web && (
        <Card>
          <Kicker>Add to Home Screen</Kicker>
          <Muted style={{ fontSize: 13, lineHeight: 19, marginTop: 8 }}>
            {installed()
              ? 'You\'re using the Home Screen app. Nice.'
              : 'On iPhone: open this site in Safari, tap the Share button, then "Add to Home Screen". It opens full screen like a real app, and you stay signed in.'}
          </Muted>
        </Card>
      )}

      <Card style={{ gap: 10 }}>
        <Kicker>Your data</Kicker>
        <Button kind="secondary" title={web ? 'Download backup (.json)' : 'Export backup (JSON)'} onPress={exportJson} />
        <Button kind="secondary" title={busy ? 'Making PDF…' : web ? 'Print or save journal as PDF' : 'Export journal as PDF'} onPress={exportPdf} disabled={busy} />
        <Button kind="secondary" title={web ? 'Restore from a backup file' : 'Import / restore backup'} onPress={importJson} />
      </Card>

      <Press onPress={() => router.push({ pathname: '/page/[name]', params: { name: 'help' } })}>
        <Card raised><Strong>Need help?</Strong><Muted style={{ marginTop: 4 }}>988 and Crisis Text Line</Muted></Card>
      </Press>

      <Button kind="danger" title="Delete all data" onPress={deleteAll} />
      <Muted style={{ textAlign: 'center', fontSize: 12 }}>Daily Light 3.0 · Bible text: World English Bible (public domain)</Muted>
    </PageShell>
  );
}
