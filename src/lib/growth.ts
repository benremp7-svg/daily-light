// Daily Growth logic. Pure functions, no React Native imports, so everything here is unit-tested.
import { BY_TOPIC, CONCEPTS, conceptById, type Concept, type DrillKind, type TopicKey, TOPIC_ORDER } from '../content/concepts';
import { WORD_LEVELS } from '../content/growthExtras';
import { addDays, dayNumber, fromKey, seeded } from './date';
import {
  type AppState, type ConceptProgress, DEFAULT_GROWTH, type GrowthDay, type GrowthExtras,
} from './model';

// ── Concept of the day ────────────────────────────────────────────

const WEEKDAY_TOPIC: (TopicKey | null)[] = ['logic', 'math', 'philosophy', 'persuasion', 'neuro', 'civics', null];

/** Monday-start week number. 2024-01-01 (day 0) was a Monday. */
export const weekIndex = (key: string) => Math.floor(dayNumber(key) / 7);

/** Saturdays alternate: tech on even weeks, a fun skill on odd weeks. */
export function topicFor(key: string): TopicKey {
  const t = WEEKDAY_TOPIC[fromKey(key).getDay()];
  if (t) return t;
  return weekIndex(key) % 2 === 0 ? 'tech' : 'fun';
}

const ORDER_CACHE = new Map<TopicKey, Concept[]>();
/** Each topic gets a fixed shuffled order (same on every phone, every day). */
export function topicOrder(topic: TopicKey): Concept[] {
  let o = ORDER_CACHE.get(topic);
  if (!o) {
    const list = [...BY_TOPIC[topic]];
    const rnd = seeded(TOPIC_ORDER.indexOf(topic) * 7919 + 17);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    o = list;
    ORDER_CACHE.set(topic, o);
  }
  return o;
}

/**
 * Today's concept. A topic appears once a week (or every other Saturday), and each appearance takes the next
 * concept in that topic's order, so a topic never repeats until every one of its concepts has been shown.
 */
export function conceptForDate(key: string): Concept {
  const topic = topicFor(key);
  const w = weekIndex(key);
  const n = topic === 'tech' || topic === 'fun' ? Math.floor(w / 2) : w;
  const order = topicOrder(topic);
  return order[((n % order.length) + order.length) % order.length];
}

/** The day's concept, preferring the one already locked in for that date. */
export function todaysConcept(s: AppState, key: string): Concept {
  const locked = s.growthDays[key]?.conceptId;
  return (locked && conceptById(locked)) || conceptForDate(key);
}

// ── Review queue (simple spaced repetition) ───────────────────────

export const REVIEW_STEPS = [3, 7, 14];

export function markSeen(prev: ConceptProgress | undefined, id: string, today: string): ConceptProgress {
  return prev ?? { id, firstSeen: today, status: 'seen', stage: 0 };
}

export function markGot(prev: ConceptProgress | undefined, id: string, today: string): ConceptProgress {
  const { due: _due, ...base } = markSeen(prev, id, today);
  return { ...base, status: 'got', gotAt: base.gotAt ?? today };
}

/** First "review again" schedules +3 days; each later one moves to the next step (7, then 14, then 14…). */
export function markReview(prev: ConceptProgress | undefined, id: string, today: string): ConceptProgress {
  const { gotAt: _g, ...base } = markSeen(prev, id, today);
  const stage = base.status === 'review' ? Math.min(base.stage + 1, REVIEW_STEPS.length - 1) : 0;
  return { ...base, status: 'review', stage, due: addDays(today, REVIEW_STEPS[stage]) };
}

export const dueReviews = (s: AppState, today: string) =>
  Object.values(s.concepts).filter((c) => c.status === 'review' && !!c.due && c.due <= today).sort((a, b) => a.due!.localeCompare(b.due!));

// ── Words ─────────────────────────────────────────────────────────

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length : 0);

export const growthEntries = (s: AppState, key?: string) =>
  Object.values(s.journal).filter((j) => j.tag === 'growth' && (!key || j.date === key));

export const wordsOn = (s: AppState, key: string) => growthEntries(s, key).reduce((a, j) => a + countWords(j.body), 0);

export const growthExtras = (s: AppState): GrowthExtras => ({ ...DEFAULT_GROWTH, ...(s.extras.growth ?? {}) });

/** Days at or above the current goal since it was set. */
export function goalHits(s: AppState): number {
  const g = growthExtras(s);
  const dates = new Set(growthEntries(s).map((j) => j.date));
  let n = 0;
  for (const d of dates) if (d >= g.goalSince && wordsOn(s, d) >= g.wordGoal) n++;
  return n;
}

/** The next goal to offer after 7 days (not necessarily in a row) at the current one, or null. */
export function levelUpOffer(s: AppState): number | null {
  const g = growthExtras(s);
  const i = WORD_LEVELS.indexOf(g.wordGoal);
  const next = i >= 0 ? WORD_LEVELS[i + 1] : WORD_LEVELS.find((l) => l > g.wordGoal);
  if (!next || g.levelDismissed === g.wordGoal) return null;
  return goalHits(s) >= 7 ? next : null;
}

// ── Habits and streaks ────────────────────────────────────────────

export type HabitKey = 'read' | 'write' | 'explain';
export const HABITS: { key: HabitKey; label: string; short: string }[] = [
  { key: 'read', label: 'Read 20 pages', short: 'Read' },
  { key: 'write', label: 'Write', short: 'Write' },
  { key: 'explain', label: 'Explain today\'s concept', short: 'Explain' },
];

export function habitDone(s: AppState, key: string, h: HabitKey): boolean {
  const g = s.growthDays[key];
  if (h === 'read') return !!g?.read;
  if (h === 'explain') return !!g?.explained;
  const goal = g?.wordGoal ?? growthExtras(s).wordGoal;
  return wordsOn(s, key) >= goal;
}

export const anyGrowth = (s: AppState, key: string) =>
  habitDone(s, key, 'read') || habitDone(s, key, 'write') || habitDone(s, key, 'explain') ||
  Object.values(s.concepts).some((c) => c.gotAt === key);

/**
 * Current streak for one habit. If today isn't done yet the streak counts from yesterday, so it never looks
 * "broken" mid-day. With freezes on, one single missed day per week (Monday–Sunday) is bridged automatically.
 */
export function streak(done: (key: string) => boolean, today: string, freeze: boolean) {
  let cur = done(today) ? today : addDays(today, -1);
  let count = 0;
  const frozen: string[] = [];
  const usedWeeks = new Set<number>();
  for (let i = 0; i < 3660; i++) {
    if (done(cur)) { count++; cur = addDays(cur, -1); continue; }
    const prev = addDays(cur, -1);
    if (freeze && count > 0 && !usedWeeks.has(weekIndex(cur)) && done(prev)) {
      usedWeeks.add(weekIndex(cur));
      frozen.push(cur);
      cur = prev;
      continue;
    }
    // A freeze can also cover yesterday when today isn't done yet.
    if (freeze && count === 0 && cur === addDays(today, -1) && done(prev) && !usedWeeks.has(weekIndex(cur))) {
      usedWeeks.add(weekIndex(cur));
      frozen.push(cur);
      cur = prev;
      continue;
    }
    break;
  }
  return { count, frozen };
}

export function habitStreak(s: AppState, h: HabitKey, today: string) {
  return streak((k) => habitDone(s, k, h), today, s.settings.streakFreeze);
}

export function growthDayCount(s: AppState): number {
  const keys = new Set<string>([...Object.keys(s.growthDays), ...growthEntries(s).map((j) => j.date)]);
  for (const c of Object.values(s.concepts)) if (c.gotAt) keys.add(c.gotAt);
  let n = 0;
  for (const k of keys) if (anyGrowth(s, k)) n++;
  return n;
}

/** True when there's earlier growth activity but none yesterday or today. Shown as a friendly welcome, never a warning. */
export function growthWelcomeBack(s: AppState, today: string): boolean {
  if (anyGrowth(s, today) || anyGrowth(s, addDays(today, -1))) return false;
  return growthDayCount(s) > 0;
}

// ── Stats ─────────────────────────────────────────────────────────

export function conceptStats(s: AppState) {
  const all = Object.values(s.concepts);
  const got = all.filter((c) => c.status === 'got');
  const perTopic = Object.fromEntries(TOPIC_ORDER.map((t) => [t, 0])) as Record<TopicKey, number>;
  const triedTopics = new Set<TopicKey>();
  for (const c of all) {
    const k = conceptById(c.id);
    if (!k) continue;
    triedTopics.add(k.topic === 'fun' ? 'tech' : k.topic);
    if (c.status === 'got') perTopic[k.topic]++;
  }
  return { seen: all.length, got: got.length, review: all.filter((c) => c.status === 'review').length, perTopic, triedTopics };
}

export const finishedBooks = (s: AppState) =>
  Object.values(s.books).filter((b) => b.status === 'finished').sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? ''));

export const booksThisYear = (s: AppState, today: string) => finishedBooks(s).filter((b) => b.finishedAt?.slice(0, 4) === today.slice(0, 4)).length;

export const pagesOn = (g?: GrowthDay) => (g?.pages ?? (g?.read ? 20 : 0));

export function weekGrowth(s: AppState, from: string, to: string) {
  const learned = Object.values(s.concepts).filter((c) => c.gotAt && c.gotAt >= from && c.gotAt <= to);
  let words = 0;
  let pages = 0;
  for (let k = from; k <= to; k = addDays(k, 1)) { words += wordsOn(s, k); pages += pagesOn(s.growthDays[k]); }
  const fav = learned.find((c) => c.explain) ?? learned[learned.length - 1];
  return { learned: learned.length, favorite: fav ? conceptById(fav.id) : undefined, words, pages };
}

export function bestMath(s: AppState, conceptId?: string) {
  const list = growthExtras(s).math.filter((m) => !conceptId || m.conceptId === conceptId);
  return list.reduce((a, m) => Math.max(a, m.score), 0);
}

// ── Mental-math drills ────────────────────────────────────────────

export type Problem = { q: string; a: number };
const ri = (rnd: () => number, lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
const pick = <T,>(rnd: () => number, xs: T[]) => xs[Math.floor(rnd() * xs.length)];
const digitalRoot = (n: number) => 1 + ((n - 1) % 9);

export function makeProblem(kind: DrillKind, rnd: () => number): Problem {
  switch (kind) {
    case 'x11': { const a = ri(rnd, 12, 98); return { q: `${a} × 11`, a: a * 11 }; }
    case 'sq5': { const d = ri(rnd, 1, 9); return { q: `${d}5²`, a: (d * 10 + 5) ** 2 }; }
    case 'pct10': { const n = 20 * ri(rnd, 1, 10); const p = pick(rnd, [10, 5, 15, 20]); return { q: `${p}% of ${n}`, a: (p * n) / 100 }; }
    case 'tip': { const p = pick(rnd, [15, 20]); const n = p === 20 ? 5 * ri(rnd, 4, 30) : 20 * ri(rnd, 1, 8); return { q: `${p}% tip on $${n}`, a: (p * n) / 100 }; }
    case 'split': { const p = ri(rnd, 2, 6); const each = ri(rnd, 8, 40); return { q: `$${p * each} split ${p} ways`, a: each }; }
    case 'doublehalf': { const a = pick(rnd, [12, 14, 16, 18, 24, 28, 32, 36, 44, 48]); const b = pick(rnd, [5, 15, 25, 35, 45]); return { q: `${a} × ${b}`, a: a * b }; }
    case 'x5': { const a = ri(rnd, 12, 198); return { q: `${a} × 5`, a: a * 5 }; }
    case 'x9': { const a = ri(rnd, 12, 99); return { q: `${a} × 9`, a: a * 9 }; }
    case 'x25': { const a = ri(rnd, 8, 60); return { q: `${a} × 25`, a: a * 25 }; }
    case 'sub100': { if (rnd() < 0.4) { const a = ri(rnd, 11, 99); return { q: `100 − ${a}`, a: 100 - a }; } const a = ri(rnd, 101, 999); return { q: `1000 − ${a}`, a: 1000 - a }; }
    case 'addleft': { if (rnd() < 0.5) { const a = ri(rnd, 15, 99), b = ri(rnd, 15, 99); return { q: `${a} + ${b}`, a: a + b }; } const a = ri(rnd, 101, 499), b = ri(rnd, 101, 499); return { q: `${a} + ${b}`, a: a + b }; }
    case 'x4': { const a = ri(rnd, 13, 99); return { q: `${a} × 4`, a: a * 4 }; }
    case 'div5': { const n = ri(rnd, 12, 300); return { q: `${n} ÷ 5`, a: n / 5 }; }
    case 'near50': { let n = ri(rnd, 41, 59); if (n === 50) n = 53; return { q: `${n}²`, a: n * n }; }
    case 'x12': { const a = ri(rnd, 11, 60); return { q: `${a} × 12`, a: a * 12 }; }
    case 'x15': { const a = ri(rnd, 8, 60); return { q: `${a} × 15`, a: a * 15 }; }
    case 'pctswap': { if (rnd() < 0.5) { const p = 4 * ri(rnd, 1, 12); return { q: `${p}% of 25`, a: p / 4 }; } const p = 2 * ri(rnd, 1, 20); return { q: `${p}% of 50`, a: p / 2 }; }
    case 'round': { const a = pick(rnd, [19, 29, 39, 49, 59, 69, 79, 98, 99]); const b = ri(rnd, 3, 9); return { q: `${a} × ${b}`, a: a * b }; }
    case 'sq': { const n = ri(rnd, 11, 99); return { q: `${n}²`, a: n * n }; }
    case 'diffsq': { const m = 10 * ri(rnd, 2, 10); const d = ri(rnd, 1, 5); return { q: `${m - d} × ${m + d}`, a: (m - d) * (m + d) }; }
    case 'x99': { const a = ri(rnd, 11, 99); return { q: `${a} × 99`, a: a * 99 }; }
    case 'casting9': { const n = ri(rnd, 1000, 9999); return { q: `Digit root of ${n.toLocaleString('en-US')}`, a: digitalRoot(n) }; }
    case 'x101': { const a = ri(rnd, 11, 99); return { q: `${a} × 101`, a: a * 101 }; }
    case 'pct': { const p = pick(rnd, [5, 15, 30, 35, 40, 45, 55, 60, 65, 70, 75, 85, 95]); const n = 20 * ri(rnd, 1, 10); return { q: `${p}% of ${n}`, a: (p * n) / 100 }; }
    case 'x50': { const a = ri(rnd, 11, 99); return { q: `${a} × 50`, a: a * 50 }; }
    case 'div25': { const k = ri(rnd, 2, 40); return { q: `${k * 25} ÷ 25`, a: k }; }
    case 'teen': { const a = ri(rnd, 11, 19), b = ri(rnd, 11, 19); return { q: `${a} × ${b}`, a: a * b }; }
  }
}

export const PRACTICE_SECONDS = 60;
export const PRACTICE_MAX = 10;

export function makeDrill(kind: DrillKind, seed: number, n = PRACTICE_MAX): Problem[] {
  const rnd = seeded(seed);
  const out: Problem[] = [];
  const seen = new Set<string>();
  for (let tries = 0; out.length < n && tries < n * 20; tries++) {
    const p = makeProblem(kind, rnd);
    if (seen.has(p.q)) continue;
    seen.add(p.q);
    out.push(p);
  }
  return out;
}

export const isRight = (p: Problem, input: string) => input.trim() !== '' && Math.abs(Number(input) - p.a) < 1e-9;

/** Any concept that has a drill, for "practice anytime" in the Library. */
export const DRILL_CONCEPTS = CONCEPTS.filter((c) => !!c.drill);
