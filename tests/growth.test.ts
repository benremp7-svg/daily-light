/// <reference types="node" />
// Run with: TZ=America/Detroit npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CONCEPTS, BY_TOPIC, TOPIC_ORDER } from '../src/content/concepts';
import {
  conceptForDate, topicFor, topicOrder, weekIndex, markGot, markReview, dueReviews, streak, habitStreak,
  levelUpOffer, goalHits, makeDrill, makeProblem, isRight, countWords, growthWelcomeBack, conceptStats,
} from '../src/lib/growth';
import { addDays, fromKey, seeded } from '../src/lib/date';
import { emptyState, AppState, DEFAULT_GROWTH } from '../src/lib/model';
import { fromBackup, toBackup } from '../src/lib/backup';
import { planNotifications } from '../src/lib/notifyPlan';
import type { DrillKind } from '../src/content/concepts';

const TODAY = '2026-12-10'; // a Thursday
const st = (): AppState => { const s = emptyState(); s.settings.onboarded = true; return s; };

// ── Content ─────────────────────────────────────────────────────────
test('at least 26 concepts per topic, Saturday shares tech + fun, ids unique, every field filled', () => {
  for (const t of TOPIC_ORDER) if (t !== 'tech' && t !== 'fun') assert.ok(BY_TOPIC[t].length >= 26, `${t}: ${BY_TOPIC[t].length}`);
  assert.ok(BY_TOPIC.tech.length >= 26, 'tech');
  assert.ok(BY_TOPIC.fun.length >= 13, 'fun');
  assert.equal(new Set(CONCEPTS.map((c) => c.id)).size, CONCEPTS.length);
  assert.equal(new Set(CONCEPTS.map((c) => c.name)).size, CONCEPTS.length, 'names unique');
  for (const c of CONCEPTS) for (const f of ['name', 'idea', 'example', 'tryIt', 'deeper', 'related'] as const) assert.ok(c[f].trim().length >= 3, `${c.id}.${f}`);
  for (const c of BY_TOPIC.fun) assert.ok(c.steps && c.steps.length >= 3, `${c.id} has steps`);
});

test('every worked example on a card is arithmetically correct', () => {
  let n = 0;
  for (const c of CONCEPTS) for (const [expr, ans] of c.checks ?? []) {
    const v = Function(`return (${expr})`)() as number;
    assert.ok(Math.abs(v - ans) < 1e-9, `${c.id}: ${expr} = ${v}, card says ${ans}`);
    n++;
  }
  assert.ok(n >= 90, `${n} checks`);
});

// Implement each trick the way the card teaches it, and compare with plain multiplication over full ranges.
test('the mental-math tricks themselves are right for every input', () => {
  const x11 = (a: number) => { const t = Math.floor(a / 10), o = a % 10, s = t + o; return (t + Math.floor(s / 10)) * 100 + (s % 10) * 10 + o; };
  const sq5 = (d: number) => d * (d + 1) * 100 + 25;
  const near50 = (n: number) => (25 + (n - 50)) * 100 + (n - 50) ** 2;
  const teen = (a: number, b: number) => (a + (b % 10)) * 10 + (a % 10) * (b % 10);
  const sub = (base: number, x: number) => { const ds = String(x).padStart(String(base).length - 1, '0').split('').map(Number); return Number(ds.map((d, i) => (i === ds.length - 1 ? 10 - d : 9 - d)).join('')); };
  const updown = (n: number) => { const d = n % 10 >= 5 ? 10 - (n % 10) : n % 10; return (n - d) * (n + d) + d * d; };
  const x99 = (n: number) => (n - 1) * 100 + (100 - n);
  const fingers9 = (n: number) => (n - 1) * 10 + (10 - n);
  const pctswap = (x: number, y: number) => (y * x) / 100;
  for (let a = 10; a <= 99; a++) assert.equal(x11(a), a * 11, `x11 ${a}`);
  for (let d = 1; d <= 20; d++) assert.equal(sq5(d), (d * 10 + 5) ** 2, `sq5 ${d}`);
  for (let n = 41; n <= 59; n++) assert.equal(near50(n), n * n, `near50 ${n}`);
  for (let a = 11; a <= 19; a++) for (let b = 11; b <= 19; b++) assert.equal(teen(a, b), a * b, `teen ${a}x${b}`);
  for (let x = 1; x <= 999; x++) if (x % 10 !== 0) assert.equal(sub(1000, x), 1000 - x, `1000-${x}`);
  for (let x = 1; x <= 99; x++) if (x % 10 !== 0) assert.equal(sub(100, x), 100 - x, `100-${x}`);
  for (let n = 11; n <= 99; n++) assert.equal(updown(n), n * n, `square ${n}`);
  for (let n = 11; n <= 99; n++) assert.equal(x99(n), n * 99, `x99 ${n}`);
  for (let n = 1; n <= 10; n++) assert.equal(fingers9(n), 9 * n, `fingers ${n}`);
  for (let x = 1; x <= 100; x++) assert.ok(Math.abs(pctswap(x, 50) - (x / 100) * 50) < 1e-9);
  // The "Denmark" trick: any 1–10 times 9 has a digit root of 9.
  for (let n = 1; n <= 10; n++) { const v = 9 * n; assert.equal(v >= 10 ? Math.floor(v / 10) + (v % 10) : v, 9); }
  // 1089: any 3-digit number with first/last digits differing by 2+.
  for (let n = 100; n <= 999; n++) {
    const a = Math.floor(n / 100), c = n % 10; if (Math.abs(a - c) < 2) continue;
    const rev = (k: number) => Number(String(k).padStart(3, '0').split('').reverse().join(''));
    const d = Math.abs(n - rev(n)); assert.equal(d + rev(d), 1089, `1089 from ${n}`);
  }
  // X-ray dice: opposite faces sum to 7, so hidden faces in a 3-stack total 21 − top.
  for (let top = 1; top <= 6; top++) assert.equal((7 - top) + 7 + 7, 21 - top);
});

test('drill answers are always correct and practice sets have no duplicates', () => {
  const kinds = [...new Set(CONCEPTS.map((c) => c.drill).filter(Boolean))] as DrillKind[];
  assert.ok(kinds.length >= 20);
  const rnd = seeded(42);
  for (const k of kinds) {
    for (let i = 0; i < 300; i++) {
      const p = makeProblem(k, rnd);
      assert.ok(Number.isFinite(p.a), `${k} ${p.q}`);
      // Recompute from the question text where it's plain arithmetic.
      const m = p.q.match(/^(\d+) ([×+−÷]) (\d+)$/);
      if (m) {
        const [a, op, b] = [Number(m[1]), m[2], Number(m[3])];
        const v = op === '×' ? a * b : op === '+' ? a + b : op === '−' ? a - b : a / b;
        assert.ok(Math.abs(v - p.a) < 1e-9, `${k}: ${p.q} gave ${p.a}`);
      }
      assert.ok(Math.round(p.a * 10) === p.a * 10 || k === 'casting9', `${k} answers have at most one decimal: ${p.a}`);
    }
    const d = makeDrill(k, 7);
    assert.equal(new Set(d.map((p) => p.q)).size, d.length);
    assert.ok(d.length >= 5, `${k} drill size ${d.length}`);
  }
  assert.ok(isRight({ q: '84 ÷ 5', a: 16.8 }, '16.8'));
  assert.ok(!isRight({ q: '84 ÷ 5', a: 16.8 }, ''));
});

// ── Rotation ────────────────────────────────────────────────────────
test('weekday topics rotate as specified, Saturdays alternate tech and fun', () => {
  const expected = ['logic', 'math', 'philosophy', 'persuasion', 'neuro', 'civics'];
  for (let i = 0; i < 14; i++) {
    const k = addDays(TODAY, i);
    const wd = fromKey(k).getDay();
    if (wd === 6) assert.equal(topicFor(k), weekIndex(k) % 2 === 0 ? 'tech' : 'fun');
    else assert.equal(topicFor(k), expected[wd]);
  }
  const sats: string[] = [];
  for (let i = 0; i < 70; i++) { const k = addDays(TODAY, i); if (fromKey(k).getDay() === 6) sats.push(topicFor(k)); }
  for (let i = 1; i < sats.length; i++) assert.notEqual(sats[i], sats[i - 1], 'Saturdays alternate');
});

test('no concept repeats until its whole topic has been shown, and the pick is stable', () => {
  for (const topic of TOPIC_ORDER) {
    const len = topicOrder(topic).length;
    const seen: string[] = [];
    for (let i = 0; seen.length < len * 2 && i < 7 * 4 * len; i++) {
      const k = addDays('2027-01-04', i);
      if (topicFor(k) === topic) seen.push(conceptForDate(k).id);
    }
    // Any window of `len` consecutive appearances contains every concept exactly once.
    for (let s = 0; s + len <= seen.length; s += 3) assert.equal(new Set(seen.slice(s, s + len)).size, len, `${topic} window at ${s}`);
  }
  assert.equal(conceptForDate(TODAY).id, conceptForDate(TODAY).id);
  assert.equal(conceptForDate(TODAY).topic, 'neuro');
});

// ── Review queue ────────────────────────────────────────────────────
test('review again resurfaces after 3, then 7, then 14 days; Got it during review completes it', () => {
  const id = 'phil-stoicism';
  let p = markReview(undefined, id, TODAY);
  assert.equal(p.due, addDays(TODAY, 3));
  const s = st(); s.concepts[id] = p;
  assert.equal(dueReviews(s, addDays(TODAY, 2)).length, 0);
  assert.equal(dueReviews(s, addDays(TODAY, 3)).length, 1);
  const d1 = addDays(TODAY, 3);
  p = markReview(p, id, d1); assert.equal(p.due, addDays(d1, 7));
  const d2 = addDays(d1, 7);
  p = markReview(p, id, d2); assert.equal(p.due, addDays(d2, 14));
  p = markReview(p, id, addDays(d2, 14)); assert.equal(p.due, addDays(d2, 28), 'stays at 14 after that');
  p = markGot(p, id, addDays(d2, 28));
  assert.equal(p.status, 'got'); assert.equal(p.due, undefined);
  s.concepts[id] = p;
  assert.equal(dueReviews(s, '2030-01-01').length, 0);
  assert.equal(p.firstSeen, TODAY, 'first-seen date is kept');
});

// ── Streaks ─────────────────────────────────────────────────────────
test('streaks: today pending never breaks it, one missed day per week is frozen, two in a row resets', () => {
  const done = (keys: string[]) => (k: string) => keys.includes(k);
  const d = (n: number) => addDays(TODAY, -n);
  // Done the last 4 days, today not yet: streak 4, not broken.
  assert.equal(streak(done([d(1), d(2), d(3), d(4)]), TODAY, true).count, 4);
  // Missed d(2) only: frozen with freezes on, broken without.
  const gap = done([TODAY, d(1), d(3), d(4), d(5)]);
  assert.equal(streak(gap, TODAY, true).count, 5);
  assert.deepEqual(streak(gap, TODAY, true).frozen, [d(2)]);
  assert.equal(streak(gap, TODAY, false).count, 2);
  // Two missed days in a row: resets even with freezes.
  assert.equal(streak(done([TODAY, d(1), d(4), d(5)]), TODAY, true).count, 2);
  // Only one freeze per week: Thu 12-10 back to Mon 12-07 is one week; misses on Tue and Wed? two separate misses in the same week.
  const twoInWeek = done(['2026-12-10', '2026-12-08', '2026-12-06']); // misses 12-09 (Wed) and 12-07 (Mon), same week
  assert.equal(streak(twoInWeek, '2026-12-10', true).count, 2);
  // Yesterday missed and today not done yet: the freeze covers yesterday.
  assert.equal(streak(done([d(2), d(3)]), TODAY, true).count, 2);
});

test('habit streak uses real data and the welcome-back message is friendly, never a warning', () => {
  const s = st();
  for (const n of [1, 2, 3]) s.growthDays[addDays(TODAY, -n)] = { date: addDays(TODAY, -n), conceptId: 'x', read: true };
  assert.equal(habitStreak(s, 'read', TODAY).count, 3);
  assert.equal(growthWelcomeBack(s, TODAY), false);
  assert.equal(growthWelcomeBack(s, addDays(TODAY, 5)), true);
});

// ── Writing ─────────────────────────────────────────────────────────
test('word goal level-up after 7 days at goal (not in a row), and not again once declined', () => {
  const s = st();
  const words = (n: number) => Array.from({ length: n }, () => 'idea').join(' ');
  s.extras.growth = { ...DEFAULT_GROWTH, wordGoal: 200, goalSince: '2026-11-01' };
  const put = (date: string, n: number) => { s.journal[date] = { id: date, date, createdAt: date, updatedAt: date, body: words(n), tag: 'growth' }; };
  for (const [i, k] of [1, 3, 5, 8, 10, 13].entries()) put(addDays(TODAY, -k), 200 + i);
  put(addDays(TODAY, -2), 150); // under goal: doesn't count
  assert.equal(goalHits(s), 6);
  assert.equal(levelUpOffer(s), null);
  put(addDays(TODAY, -20), 250);
  assert.equal(goalHits(s), 7);
  assert.equal(levelUpOffer(s), 300);
  s.extras.growth = { ...s.extras.growth, levelDismissed: 200 };
  assert.equal(levelUpOffer(s), null);
  s.extras.growth = { ...s.extras.growth, wordGoal: 300, goalSince: TODAY, levelDismissed: 200 };
  assert.equal(goalHits(s), 0, 'counting restarts at the new goal');
  s.extras.growth = { ...s.extras.growth, wordGoal: 1000 };
  for (let i = 0; i < 8; i++) put(addDays(TODAY, i), 1000);
  assert.equal(levelUpOffer(s), null, '1,000 is the top');
  assert.equal(countWords('  Hello there,   world — ok. '), 4);
});

// ── Data safety ─────────────────────────────────────────────────────
test('Faith data and Growth data both survive a backup round trip', () => {
  const s = st();
  s.saved.v1 = { id: 'v1', verseId: 3, savedAt: TODAY };
  s.prayers.p1 = { id: 'p1', createdAt: TODAY, text: 'For my team', status: 'waiting' };
  s.extras.plans = { 'starting-out': { startedAt: TODAY, done: [1, 2] } };
  s.concepts['phil-stoicism'] = markGot(undefined, 'phil-stoicism', TODAY);
  s.books.b = { id: 'b', title: 'T', author: 'A', currentPage: 40, totalPages: 200, status: 'reading', addedAt: TODAY };
  s.growthDays[TODAY] = { date: TODAY, conceptId: 'phil-stoicism', read: true, pages: 22 };
  const back = fromBackup(toBackup(s));
  assert.deepEqual(back.saved, s.saved);
  assert.deepEqual(back.prayers, s.prayers);
  assert.deepEqual(back.extras.plans, s.extras.plans);
  assert.deepEqual(back.concepts, s.concepts);
  assert.deepEqual(back.books, s.books);
  assert.deepEqual(back.growthDays, s.growthDays);
  // Older backups without Growth collections still load.
  const old = JSON.parse(toBackup(s)); delete old.data.concepts; delete old.data.books;
  const o = fromBackup(JSON.stringify(old));
  assert.deepEqual(o.concepts, {}); assert.deepEqual(o.saved, s.saved);
});

test('Faith moved out of the tab bar into You; Growth is a tab', () => {
  const layout = readFileSync('app/(tabs)/_layout.tsx', 'utf8');
  const order = [...layout.matchAll(/Tabs\.Screen name="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(order, ['index', 'journal', 'growth', 'insights', 'you']);
  assert.ok(!existsSync('app/(tabs)/faith.tsx'));
  assert.ok(existsSync('app/faith.tsx'));
  assert.match(readFileSync('app/(tabs)/you.tsx', 'utf8'), /Faith/);
});

test('concept stats count per topic and topics tried', () => {
  const s = st();
  s.concepts['phil-stoicism'] = markGot(undefined, 'phil-stoicism', TODAY);
  s.concepts['fun-palace'] = markReview(undefined, 'fun-palace', TODAY);
  const c = conceptStats(s);
  assert.equal(c.got, 1); assert.equal(c.review, 1); assert.equal(c.perTopic.philosophy, 1);
  assert.ok(c.triedTopics.has('tech'), 'fun skills count toward the Saturday topic');
});

// ── Notifications ───────────────────────────────────────────────────
test('morning notification carries the concept line (no extra ping); reading reminder is opt-in at 8 PM', () => {
  const s = st();
  const now = new Date(2026, 11, 10, 0, 1);
  let plan = planNotifications(s, now);
  const morning = plan.find((n) => n.id === 'morning-2026-12-10')!;
  assert.match(morning.body, /Today's goal: /);
  assert.match(morning.body, new RegExp(`Concept: ${conceptForDate('2026-12-10').name.replace(/[()?.*+]/g, '.')}`));
  assert.equal(plan.filter((n) => n.date.getHours() === 6 && n.date.getDate() === 10).length, 1, 'one morning ping');
  assert.equal(plan.filter((n) => n.kind === 'reading').length, 0, 'reading reminder off by default');
  s.settings.readingReminder = true;
  plan = planNotifications(s, now);
  const r = plan.find((n) => n.kind === 'reading')!;
  assert.equal(r.date.getHours(), 20);
  s.settings.conceptInMorning = false;
  assert.doesNotMatch(planNotifications(s, now).find((n) => n.id === 'morning-2026-12-10')!.body, /Concept/);
  s.settings.conceptInMorning = true; s.settings.growthEnabled = false;
  plan = planNotifications(s, now);
  assert.doesNotMatch(plan.find((n) => n.id === 'morning-2026-12-10')!.body, /Concept/);
  assert.equal(plan.filter((n) => n.kind === 'reading').length, 0, 'Growth off hides everything');
});
