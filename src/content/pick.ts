import versesJson from './verses.json';
import { GOALS, Goal, GoalSize, THEME_CATEGORIES } from './goals';
import { NOTES } from './notes';
import { dayNumber, seeded, weekday } from '../lib/date';
import type { DayRecord, Settings } from '../lib/model';

export type Verse = {
  id: number;
  reference: string;
  text: string;
  before: string; // a few verses of surrounding context, for "See more"
  after: string;
  plainMeaning: string;
  note: string;
  checkInQuestion: string;
  faithThought: string;
  theme: string;
  sports: boolean;
};

export const VERSES = versesJson as Verse[];
export const verseById = (id: number) => VERSES[id] ?? VERSES[0];

/** Walks through every verse once before any repeats. Same date → same verse. */
export function verseForDate(key: string): Verse {
  const n = VERSES.length;
  return VERSES[((dayNumber(key) % n) + n) % n];
}

const SPORTS_INTERESTS = ['hockey', 'golf'];
const likesSports = (s: Pick<Settings, 'interests'>) => s.interests.some((i) => SPORTS_INTERESTS.includes(i));

/**
 * The daily note is its own thing. About 1 in 3 days it builds on the verse; the rest come from a pool
 * of everyday notes (school, friends, rest, confidence…), lightly shaped by interests.
 */
export function noteForDate(key: string, s: Pick<Settings, 'interests'>): { text: string; fromVerse: boolean } {
  const n = dayNumber(key);
  const verse = verseForDate(key);
  if (n % 3 === 0 && (!verse.sports || likesSports(s))) return { text: verse.note, fromVerse: true };
  const pool = NOTES.filter((x) => !x.tag || (x.tag === 'sports' ? likesSports(s) : s.interests.includes(x.tag)));
  const idx = n - Math.floor(n / 3); // counts only non-verse days, so the pool rotates in order
  return { text: pool[((idx % pool.length) + pool.length) % pool.length].text, fromVerse: false };
}

const MONDAY_LINES = [
  "New week, fresh start. Whatever last week was, it's done. This one's yours.",
  "It's Monday: a clean page. You don't have to carry last week into this one.",
  'Fresh start Monday. Pick one small thing to do well this week. That\'s enough.',
  'New week. Nothing to prove, just a few good days to live.',
];
export function mondayLine(key: string): string | null {
  return weekday(key) === 1 ? MONDAY_LINES[Math.floor(dayNumber(key) / 7) % MONDAY_LINES.length] : null;
}

export function yahwehNote(text: string): string | null {
  return /Yahweh/.test(text) ? '"Yahweh" is God\'s personal name in Hebrew. Many Bibles print it as "the LORD."' : null;
}

// ── Goals ──────────────────────────────────────────────────────────

export function sizeFor(key: string, pref: Settings['goalPref']): GoalSize {
  const r = seeded(dayNumber(key) * 31 + 7)();
  const w = pref === 'small' ? [0.7, 0.2] : pref === 'big' ? [0.15, 0.3] : [0.4, 0.35];
  return r < w[0] ? 'small' : r < w[0] + w[1] ? 'medium' : 'big';
}

type GoalOpts = {
  key: string; settings: Pick<Settings, 'goalPref' | 'interests' | 'faithLevel'>; size?: GoalSize; exclude?: number[];
  /** Goals actually shown on earlier days (date → ids). Missing days fall back to that day's base pick. */
  history?: Record<string, number[]>;
};

function weightFor(g: Goal, verse: Verse, s: GoalOpts['settings']): number {
  if (g.category === 'sports' && !likesSports(s)) return 0;
  if (g.interest && SPORTS_INTERESTS.includes(g.interest) && !s.interests.includes(g.interest)) return 0;
  let w = 1;
  if (g.interest && !SPORTS_INTERESTS.includes(g.interest) && !s.interests.includes(g.interest)) w *= 0.4;
  const cats = verse.sports && likesSports(s) ? ['sports'] : THEME_CATEGORIES[verse.theme] ?? [];
  if (cats.includes(g.category)) w *= 3;
  if (g.interest && s.interests.includes(g.interest)) w *= 2.5;
  if (g.category === 'faith') w *= s.faithLevel === 'verse' ? 0.35 : s.faithLevel === 'deeper' ? 2 : 1;
  if (g.category === 'sports' && !verse.sports) w *= 0.6; // keep sports a light side theme
  return w;
}

function weightedPick(list: Goal[], weights: number[], r: number): Goal {
  const total = weights.reduce((a, b) => a + b, 0);
  let x = r * total;
  for (let i = 0; i < list.length; i++) {
    x -= weights[i];
    if (x <= 0) return list[i];
  }
  return list[list.length - 1];
}

function basePick(key: string, s: GoalOpts['settings'], size: GoalSize, exclude: number[]): Goal {
  const verse = verseForDate(key);
  const rand = seeded(dayNumber(key) * 101 + exclude.length * 977 + 13);
  const pool = GOALS.filter((g) => g.size === size && !exclude.includes(g.id));
  const weights = pool.map((g) => weightFor(g, verse, s));
  const usable = weights.some((w) => w > 0) ? pool : GOALS.filter((g) => g.size === size);
  return weightedPick(usable, usable === pool ? weights : usable.map(() => 1), rand());
}

/**
 * Today's goal. Deterministic (so the 6 AM notification can preview it), matched to the verse theme and
 * interests, and it avoids goals picked in the previous three weeks.
 */
export function goalFor(opts: GoalOpts): Goal {
  const { key, settings } = opts;
  const size = opts.size ?? sizeFor(key, settings.goalPref);
  const recent: number[] = [];
  if (!opts.exclude || opts.history) {
    for (let i = 1; i <= 21; i++) {
      const prev = keyMinus(key, i);
      const seen = opts.history?.[prev];
      if (seen?.length) recent.push(...seen);
      else recent.push(basePick(prev, settings, sizeFor(prev, settings.goalPref), []).id);
    }
  }
  return basePick(key, settings, size, [...(opts.exclude ?? []), ...recent]);
}

function keyMinus(key: string, n: number) {
  const [y, m, d] = key.split('-').map(Number);
  const dt = new Date(y, m - 1, d - n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export const goalById = (id: number) => GOALS.find((g) => g.id === id) ?? GOALS[0];

/** Goal ids shown on each saved day, so new goals avoid recent ones. */
export const goalHistory = (days: Record<string, DayRecord>): Record<string, number[]> =>
  Object.fromEntries(Object.values(days).map((d) => [d.date, d.shownGoalIds?.length ? d.shownGoalIds : [d.goalId]]));
