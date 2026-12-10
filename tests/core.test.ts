/// <reference types="node" />
// Run with: TZ=America/Detroit npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planNotifications, MAX_PENDING } from '../src/lib/notifyPlan';
import { migrateV1 } from '../src/lib/migrate';
import { needsCare, patterns, streakInfo } from '../src/lib/stats';
import { fromBackup, toBackup } from '../src/lib/backup';
import { emptyState, AppState, DayRecord, Entry } from '../src/lib/model';
import { addDays, dayNumber } from '../src/lib/date';
import { GOALS } from '../src/content/goals';
import { VERSES, goalFor, verseForDate, noteForDate } from '../src/content/pick';
import { PROMPTS } from '../src/content/prompts';
import { QUESTIONS } from '../src/content/questions';
import { PLANS } from '../src/content/plans';
import { CHALLENGES } from '../src/content/challenges';
import { NOTES } from '../src/content/notes';

const TODAY = '2026-12-09';
const day = (date: string, entry?: Partial<Entry>, extra: Partial<DayRecord> = {}): DayRecord => ({
  date, verseId: 0, goalId: 0, shownGoalIds: [0], swapsUsed: 0, goalDone: false, noonReminder: false, briefSeen: true,
  checkInAnswer: '', gameDay: false,
  entry: entry ? { primary: 'happy', intensity: 0.5, words: [], factors: [], gratitude: '', note: '', savedAt: date, ...entry } as Entry : undefined,
  ...extra,
});
const onboarded = (): AppState => { const s = emptyState(); s.settings.onboarded = true; return s; };

// ── Notifications ──────────────────────────────────────────────────
test('morning notification previews the goal (not the verse) at 6:00 AM', () => {
  const s = onboarded();
  const now = new Date(2026, 11, 9, 5, 0);
  const plan = planNotifications(s, now);
  const m = plan.find((p) => p.id === `morning-${TODAY}`)!;
  assert.ok(m, 'has a morning notification today');
  // The preview matches what the app will show when the day is created.
  // First line is the goal; Daily Growth adds the concept as a second line (tested in growth.test.ts).
  assert.equal(m.body.split('\n')[0], `Today's goal: ${goalFor({ key: TODAY, settings: s.settings, history: {} }).text}`);
  assert.equal(m.date.getHours(), 6);
  assert.equal(m.date.getMinutes(), 0);
  const goal = goalFor({ key: TODAY, settings: s.settings });
  assert.equal(m.body.split('\n')[0], `Today's goal: ${goal.text}`);
  assert.ok(!m.body.includes(verseForDate(TODAY).text));
  assert.equal(m.screen, '/brief');
});

test('evening check-in is at 9 PM and skipped once checked in', () => {
  const s = onboarded();
  const now = new Date(2026, 11, 9, 8, 0);
  let e = planNotifications(s, now).find((p) => p.id === `evening-${TODAY}`)!;
  assert.equal(e.date.getHours(), 21);
  assert.equal(e.screen, '/checkin');
  s.days[TODAY] = day(TODAY, { primary: 'calm' });
  e = planNotifications(s, now).find((p) => p.id === `evening-${TODAY}`)!;
  assert.equal(e, undefined);
});

test('rescheduling follows settings changes; plan stays under the iOS cap', () => {
  const s = onboarded();
  s.settings.noonNudge = true;
  s.settings.wakeHour = 7; s.settings.wakeMinute = 30;
  for (let i = 0; i < 30; i++) s.letters[`l${i}`] = { id: `l${i}`, createdAt: TODAY, unlockDate: addDays(TODAY, i + 1), body: 'hi' };
  const plan = planNotifications(s, new Date(2026, 11, 9, 1, 0));
  assert.ok(plan.length <= MAX_PENDING && MAX_PENDING <= 64);
  const m = plan.find((p) => p.kind === 'morning')!;
  assert.equal(m.date.getHours(), 7); assert.equal(m.date.getMinutes(), 30);
  assert.ok(plan.some((p) => p.kind === 'noon'));
  assert.ok(plan.some((p) => p.kind === 'letter' && p.screen === '/page/letters'));
  s.settings.eveningEnabled = false; s.settings.missYou = false; s.settings.weeklyReview = false;
  const p2 = planNotifications(s, new Date(2026, 11, 9, 1, 0));
  assert.ok(!p2.some((p) => p.kind === 'evening' || p.kind === 'missyou' || p.kind === 'weekly'));
});

test('weekly review lands on Sunday evening', () => {
  const w = planNotifications(onboarded(), new Date(2026, 11, 9, 1, 0)).filter((p) => p.kind === 'weekly');
  assert.ok(w.length >= 1);
  for (const p of w) { assert.equal(p.date.getDay(), 0); assert.ok(p.date.getHours() >= 17); }
});

// ── Migration ──────────────────────────────────────────────────────
test('v1 data migrates with days, check-ins, gratitude and settings intact', () => {
  const v1 = {
    settings: { morningHour: 6, morningMinute: 30, eveningEnabled: true, eveningHour: 21, eveningMinute: 15, theme: 'light' as const, goalPref: 'small' as const },
    days: {
      '2026-11-01': { date: '2026-11-01', verseId: 5, goalId: 12, shownGoalIds: [12, 40], swapsUsed: 1, goalDone: true, checkInAnswer: 'went skating', gameDay: true,
        entry: { primary: 'happy', secondary: 'calm', words: ['grateful'], note: 'good day', gratitude: 'pizza', savedAt: '2026-11-01T22:00:00Z' } },
      '2026-11-02': { date: '2026-11-02', verseId: 6, goalId: 13 },
    },
    customWords: ['stoked'],
    careDismissedOn: '2026-10-30',
  };
  const s = migrateV1(v1 as any);
  const d = s.days['2026-11-01'];
  assert.equal(d.verseId, 5); assert.equal(d.goalId, 12); assert.equal(d.goalDone, true); assert.equal(d.swapsUsed, 1);
  assert.equal(d.checkInAnswer, 'went skating'); assert.equal(d.gameDay, true);
  assert.equal(d.entry!.primary, 'happy'); assert.equal(d.entry!.secondary, 'calm'); assert.deepEqual(d.entry!.words, ['grateful']);
  assert.equal(d.entry!.note, 'good day'); assert.equal(d.entry!.gratitude, 'pizza');
  assert.equal(s.gratitude['v1-2026-11-01'].text, 'pizza');
  assert.equal(s.days['2026-11-02'].goalId, 13);
  assert.equal(s.settings.wakeMinute, 30); assert.equal(s.settings.bedMinute, 15); assert.equal(s.settings.theme, 'light'); assert.equal(s.settings.goalPref, 'small');
  assert.deepEqual(s.extras.customWords, ['stoked']);
  // Old goal and verse ids still resolve to the same content (2.0 only appended new ones).
  assert.ok(GOALS[12] && VERSES[5]);
});

// ── Backup round trip ──────────────────────────────────────────────
test('export → import round trip keeps everything; junk is rejected', () => {
  const s = onboarded();
  s.days[TODAY] = day(TODAY, { primary: 'proud', words: ['strong'] });
  s.journal.j1 = { id: 'j1', date: TODAY, createdAt: TODAY, updatedAt: TODAY, body: '**hi**' };
  s.prayers.p1 = { id: 'p1', createdAt: TODAY, text: 'help', status: 'waiting' };
  const back = fromBackup(toBackup(s));
  assert.deepEqual(back.days, s.days);
  assert.deepEqual(back.journal, s.journal);
  assert.deepEqual(back.prayers, s.prayers);
  assert.throws(() => fromBackup('not json'));
  assert.throws(() => fromBackup('{"hello":1}'));
});

// ── Care, streaks, patterns ────────────────────────────────────────
test('care card: 3 heavy days in a row, or 2 strong heavy days', () => {
  const s = onboarded();
  s.days[addDays(TODAY, -2)] = day(addDays(TODAY, -2), { primary: 'sad' });
  s.days[addDays(TODAY, -1)] = day(addDays(TODAY, -1), { primary: 'lonely' });
  assert.equal(needsCare(s, TODAY), false);
  s.days[TODAY] = day(TODAY, { primary: 'anxious' });
  assert.equal(needsCare(s, TODAY), true);
  s.extras.careDismissedOn = TODAY;
  assert.equal(needsCare(s, TODAY), false);

  const t = onboarded();
  t.days[addDays(TODAY, -1)] = day(addDays(TODAY, -1), { primary: 'angry', intensity: 0.9 });
  t.days[TODAY] = day(TODAY, { primary: 'stressed', intensity: 0.8 });
  assert.equal(needsCare(t, TODAY), true);
  t.days[TODAY] = day(TODAY, { primary: 'stressed', intensity: 0.4 });
  assert.equal(needsCare(t, TODAY), false);
});

test('streaks welcome you back instead of shaming', () => {
  const s = onboarded();
  s.days[addDays(TODAY, -5)] = day(addDays(TODAY, -5), { primary: 'happy' });
  const st = streakInfo(s.days, TODAY);
  assert.equal(st.welcomeBack, true);
  assert.equal(st.current, 0);
});

test('patterns appear only after 14 check-ins and are plain words', () => {
  const s = onboarded();
  for (let i = 0; i < 10; i++) s.days[addDays(TODAY, -i)] = day(addDays(TODAY, -i), { primary: 'happy', sleep: 9 });
  assert.equal(patterns(s.days).length, 0);
  for (let i = 0; i < 30; i++) {
    const k = addDays(TODAY, -i);
    const good = i % 2 === 0;
    s.days[k] = day(k, { primary: good ? 'happy' : 'tired', sleep: good ? 9 : 5.5, energy: good ? 'high' : 'low', factors: good ? ['friends'] : ['school'] }, { goalDone: good });
  }
  const p = patterns(s.days);
  assert.ok(p.length > 0);
  for (const line of p) assert.ok(!/\d+\.\d{2,}/.test(line), `no raw stats: ${line}`);
});

// ── Content ────────────────────────────────────────────────────────
test('content counts meet the spec', () => {
  assert.ok(VERSES.length >= 365, `verses: ${VERSES.length}`);
  assert.ok(GOALS.length >= 250, `goals: ${GOALS.length}`);
  const sports = GOALS.filter((g) => g.category === 'sports').length / GOALS.length;
  assert.ok(sports >= 0.1 && sports <= 0.15, `sports goals ${sports}`);
  const sv = VERSES.filter((v) => v.sports).length / VERSES.length;
  assert.ok(sv > 0.1 && sv < 0.18, `sports verses ${sv}`);
  assert.ok(PROMPTS.length >= 100, `prompts: ${PROMPTS.length}`);
  assert.ok(QUESTIONS.length >= 15 && QUESTIONS.length <= 20);
  assert.deepEqual(PLANS.map((p) => p.readings.length), [7, 7, 10, 5]);
  assert.ok(CHALLENGES.length >= 20);
  for (const v of VERSES) {
    assert.ok(v.text && v.plainMeaning && v.note && v.checkInQuestion && v.faithThought && v.theme, v.reference);
    assert.ok(v.before || v.after || v.reference === 'Psalm 117:1-2', `context for ${v.reference}`); // Psalm 117 is the whole chapter
  }
});

test('every verse appears once before any repeats', () => {
  const seen = new Set<number>();
  const start = '2026-01-01';
  for (let i = 0; i < VERSES.length; i++) seen.add(verseForDate(addDays(start, i)).id);
  assert.equal(seen.size, VERSES.length);
});

test('goals are deterministic, avoid recent repeats, and skip sports for non-fans', () => {
  const s = onboarded().settings;
  assert.equal(goalFor({ key: TODAY, settings: s }).id, goalFor({ key: TODAY, settings: s }).id);
  // Simulate opening the app every day for 6 weeks: no goal repeats within 21 days.
  const history: Record<string, number[]> = {};
  const ids: number[] = [];
  for (let i = 0; i < 42; i++) {
    const k = addDays(TODAY, i);
    const id = goalFor({ key: k, settings: s, history }).id;
    history[k] = [id]; ids.push(id);
  }
  for (let i = 0; i < ids.length; i++) assert.ok(!ids.slice(Math.max(0, i - 21), i).includes(ids[i]), `repeat on day ${i}`);
  const noSports = { ...s, interests: ['music', 'reading'] };
  for (let i = 0; i < 120; i++) assert.notEqual(goalFor({ key: addDays(TODAY, i), settings: noSports }).category, 'sports');
});

test('daily note references the verse about 1 in 3 days', () => {
  const s = onboarded().settings;
  let fromVerse = 0;
  for (let i = 0; i < 300; i++) if (noteForDate(addDays(TODAY, i), s).fromVerse) fromVerse++;
  assert.ok(fromVerse > 70 && fromVerse < 110, `fromVerse ${fromVerse}`);
  assert.ok(NOTES.length >= 100);
  assert.equal(typeof dayNumber(TODAY), 'number');
});
