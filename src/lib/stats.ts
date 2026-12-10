import { EMOTION_MAP, EmotionKey, HEAVY, MORNING_MOODS } from '../content/emotions';
import { goalById } from '../content/pick';
import { addDays, dateKey, fromKey } from './date';
import type { AppState, DayRecord } from './model';
import { conceptStats, finishedBooks, growthEntries, wordsOn } from './growth';

const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const checkins = (days: Record<string, DayRecord>) =>
  Object.values(days).filter((d) => d.entry).sort((a, b) => a.date.localeCompare(b.date));

export function streakInfo(days: Record<string, DayRecord>, today: string) {
  const all = checkins(days);
  let current = 0;
  let cur = days[today]?.entry ? today : addDays(today, -1);
  while (days[cur]?.entry) { current++; cur = addDays(cur, -1); }
  const last = all[all.length - 1]?.date;
  const welcomeBack = all.length > 0 && !days[today]?.entry && !!last && last < addDays(today, -2);
  // "Showing up" counts any day the app was used: a check-in, a finished goal, a morning mood or an answer.
  const shown = Object.values(days).filter((d) => d.entry || d.goalDone || d.morningMood || d.checkInAnswer).length;
  return { total: all.length, current, welcomeBack, shown };
}

const heavy = (d?: DayRecord) => !!d?.entry && (HEAVY.includes(d.entry.primary) || (!!d.entry.secondary && HEAVY.includes(d.entry.secondary)));
const heavyStrong = (d?: DayRecord) => heavy(d) && (d!.entry!.intensity ?? 0) >= 0.75;

/** 3+ heavy days in a row, or 2 in a row at high intensity (ending today, or yesterday if today isn't logged). */
export function needsCare(state: AppState, today: string): boolean {
  if (state.extras.careDismissedOn === today) return false;
  const end = state.days[today]?.entry ? today : addDays(today, -1);
  const d = (i: number) => state.days[addDays(end, -i)];
  return (heavy(d(0)) && heavy(d(1)) && heavy(d(2))) || (heavyStrong(d(0)) && heavyStrong(d(1)));
}

export const valence = (d: DayRecord) => (d.entry ? EMOTION_MAP[d.entry.primary].valence : null);
export const morningValence = (d: DayRecord) => (d.morningMood ? MORNING_MOODS[d.morningMood - 1].valence : null);

export function summarize(days: Record<string, DayRecord>, from: string, to: string) {
  const list = Object.values(days).filter((d) => d.date >= from && d.date <= to);
  const emo: Partial<Record<EmotionKey, number>> = {};
  const words: Record<string, number> = {};
  let goalsDone = 0;
  const sizes = { small: 0, medium: 0, big: 0 };
  for (const d of list) {
    if (d.goalDone) { goalsDone++; sizes[goalById(d.goalId).size]++; }
    if (!d.entry) continue;
    emo[d.entry.primary] = (emo[d.entry.primary] ?? 0) + 1;
    if (d.entry.secondary) emo[d.entry.secondary] = (emo[d.entry.secondary] ?? 0) + 0.5;
    for (const w of d.entry.words) words[w] = (words[w] ?? 0) + 1;
  }
  const topEmotion = (Object.entries(emo) as [EmotionKey, number][]).sort((a, b) => b[1] - a[1])[0]?.[0];
  const wordList = Object.entries(words).sort((a, b) => b[1] - a[1]);
  return { checkins: list.filter((d) => d.entry).length, days: list.length, goalsDone, sizes, topEmotion, topWords: wordList.slice(0, 5).map(([w]) => w), wordCounts: wordList };
}

export function weekRange(today: string) {
  const d = fromKey(today);
  return { from: addDays(today, -d.getDay()), to: today };
}
export function monthRange(y: number, m: number) {
  return { from: dateKey(new Date(y, m, 1)), to: dateKey(new Date(y, m + 1, 0)) };
}

export function goalStats(days: Record<string, DayRecord>) {
  const list = Object.values(days);
  const done = list.filter((d) => d.goalDone);
  const cats: Record<string, number> = {};
  const sizes = { small: 0, medium: 0, big: 0 };
  for (const d of done) {
    const g = goalById(d.goalId);
    cats[g.category] = (cats[g.category] ?? 0) + 1;
    sizes[g.size]++;
  }
  return {
    done: done.length,
    total: list.length,
    rate: list.length ? done.length / list.length : 0,
    sizes,
    topCategories: Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c),
  };
}

/** Plain-words patterns from real data. Only returns anything with 14+ check-ins, and only encouraging framings. */
export function patterns(days: Record<string, DayRecord>): string[] {
  const list = checkins(days);
  if (list.length < 14) return [];
  const out: string[] = [];
  const good = (d: DayRecord) => (valence(d) ?? 0) >= 1.5;
  const goodDays = list.filter(good);

  // 1. Words that show up on good days more than usual.
  const wordAll: Record<string, number> = {};
  const wordGood: Record<string, number> = {};
  for (const d of list) for (const w of d.entry!.words) wordAll[w] = (wordAll[w] ?? 0) + 1;
  for (const d of goodDays) for (const w of d.entry!.words) wordGood[w] = (wordGood[w] ?? 0) + 1;
  if (goodDays.length >= 4) {
    const lifts = Object.keys(wordGood)
      .filter((w) => wordGood[w] >= 3 && wordAll[w] >= 3)
      .map((w) => [w, (wordGood[w] / goodDays.length) / (wordAll[w] / list.length)] as const)
      .filter(([, l]) => l >= 1.25)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([w]) => w);
    if (lifts.length === 2) out.push(`Your best days often include *${lifts[0]}* and *${lifts[1]}*.`);
    else if (lifts.length === 1) out.push(`Your best days often include *${lifts[0]}*.`);
  }

  // 2. Sleep.
  const slept = list.filter((d) => d.entry!.sleep != null);
  const lots = slept.filter((d) => d.entry!.sleep! >= 8);
  const less = slept.filter((d) => d.entry!.sleep! < 8);
  if (lots.length >= 4 && less.length >= 4) {
    const a = lots.filter(good).length / lots.length;
    const b = Math.max(less.filter(good).length / less.length, 0.05);
    const r = a / b;
    if (r >= 1.4) out.push(`After nights with 8+ hours of sleep, you're ${r >= 1.95 ? `${Math.round(r)}x` : 'noticeably'} more likely to feel good.`);
  }

  // 3. Weekday.
  const byDay: number[][] = [[], [], [], [], [], [], []];
  const calmByDay = [0, 0, 0, 0, 0, 0, 0];
  for (const d of list) {
    const wd = fromKey(d.date).getDay();
    byDay[wd].push(valence(d)!);
    if (d.entry!.primary === 'calm') calmByDay[wd]++;
  }
  const avgs = byDay.map((v) => (v.length >= 2 ? v.reduce((a, b) => a + b, 0) / v.length : -99));
  const best = avgs.indexOf(Math.max(...avgs));
  if (avgs[best] > -99 && avgs[best] > 0.5) {
    const calmest = calmByDay.indexOf(Math.max(...calmByDay));
    out.push(calmByDay[calmest] >= 2 ? `${WEEKDAY[calmest]}s tend to be your most peaceful day.` : `${WEEKDAY[best]}s tend to be some of your best days.`);
  }

  // 4. What helps.
  const fGood: Record<string, number> = {};
  const fAll: Record<string, number> = {};
  for (const d of list) for (const f of d.entry!.factors ?? []) { fAll[f] = (fAll[f] ?? 0) + 1; if (good(d)) fGood[f] = (fGood[f] ?? 0) + 1; }
  const topF = Object.keys(fGood).filter((f) => f !== 'other' && fAll[f] >= 3 && fGood[f] / fAll[f] >= 0.6).sort((a, b) => fGood[b] - fGood[a])[0];
  if (topF) out.push(`When *${topF}* shapes your day, it's usually a good one.`);

  // 5. Goals.
  const withGoal = list.filter((d) => d.goalDone);
  const without = list.filter((d) => !d.goalDone);
  if (withGoal.length >= 4 && without.length >= 4) {
    const avg = (xs: DayRecord[]) => xs.reduce((a, d) => a + (valence(d) ?? 0), 0) / xs.length;
    if (avg(withGoal) - avg(without) >= 0.4) out.push('On days you finish your goal, you tend to end the day feeling better.');
  }

  // 6. Morning vs night.
  const both = list.filter((d) => d.morningMood);
  if (both.length >= 6) {
    const diff = both.reduce((a, d) => a + (valence(d)! - morningValence(d)!), 0) / both.length;
    if (diff >= 0.3) out.push('Your days usually end a little brighter than they start. Mornings are hard; you warm up.');
  }

  // 7. Energy.
  const hi = list.filter((d) => d.entry!.energy === 'high');
  if (hi.length >= 4 && hi.filter(good).length / hi.length >= 0.7) out.push('High-energy days are usually good days for you. Moving your body seems to help.');

  return out;
}

// ── Milestones ─────────────────────────────────────────────────────
export type Badge = { id: string; title: string; detail: string };
export const BADGES: Badge[] = [
  { id: 'first-checkin', title: 'First check-in', detail: 'You started.' },
  { id: 'first-week', title: 'First week', detail: '7 check-ins.' },
  { id: 'streak-7', title: 'Seven in a row', detail: 'A full week, back to back.' },
  { id: 'checkins-30', title: '30 check-ins', detail: 'A month of noticing.' },
  { id: 'checkins-100', title: '100 check-ins', detail: 'That is real consistency.' },
  { id: 'goals-10', title: '10 goals done', detail: 'Small steps, adding up.' },
  { id: 'goals-50', title: '50 goals done', detail: 'You keep showing up.' },
  { id: 'big-goal', title: 'Went big', detail: 'Finished a Big goal.' },
  { id: 'first-journal', title: 'First page', detail: 'Wrote in your journal.' },
  { id: 'gratitude-25', title: 'Gratitude wall', detail: '25 good things logged.' },
  { id: 'first-letter', title: 'Dear future me', detail: 'Wrote your first letter.' },
  { id: 'plan-done', title: 'Finished a reading plan', detail: 'Start to finish.' },
  { id: 'first-prayer', title: 'First prayer', detail: 'Just talked. That counts.' },
  { id: 'confidence-10', title: 'Confidence bank', detail: '10 good moments saved.' },
  { id: 'calm-5', title: 'Calm practice', detail: '5 breathing sessions.' },
  { id: 'personal-goal', title: 'Goal reached', detail: 'Finished a personal goal.' },
  { id: 'first-concept', title: 'First concept', detail: 'Learned your first idea.' },
  { id: 'concepts-25', title: '25 concepts', detail: 'A real toolbox of ideas.' },
  { id: 'concepts-100', title: '100 concepts', detail: 'Seriously well-read.' },
  { id: 'first-book', title: 'First book finished', detail: 'Cover to cover.' },
  { id: 'words-1000', title: '1,000-word day', detail: 'A thousand words in one day.' },
  { id: 'all-topics', title: 'Every topic tried', detail: 'Math to philosophy and back.' },
];

export function earnedBadges(s: AppState, today: string): string[] {
  const ids: string[] = [];
  const st = streakInfo(s.days, today);
  const g = goalStats(s.days);
  const n = st.total;
  if (n >= 1) ids.push('first-checkin');
  if (n >= 7) ids.push('first-week');
  if (n >= 30) ids.push('checkins-30');
  if (n >= 100) ids.push('checkins-100');
  if (st.current >= 7) ids.push('streak-7');
  if (g.done >= 10) ids.push('goals-10');
  if (g.done >= 50) ids.push('goals-50');
  if (g.sizes.big >= 1) ids.push('big-goal');
  if (Object.keys(s.journal).length) ids.push('first-journal');
  if (Object.keys(s.gratitude).length >= 25) ids.push('gratitude-25');
  if (Object.keys(s.letters).length) ids.push('first-letter');
  if (Object.keys(s.prayers).length) ids.push('first-prayer');
  if (Object.keys(s.confidence).length >= 10) ids.push('confidence-10');
  if ((s.extras.breatheCount ?? 0) >= 5) ids.push('calm-5');
  if (Object.values(s.goals).some((x) => x.milestones.length > 0 && x.milestones.every((m) => m.done))) ids.push('personal-goal');
  const cs = conceptStats(s);
  if (cs.got >= 1) ids.push('first-concept');
  if (cs.got >= 25) ids.push('concepts-25');
  if (cs.got >= 100) ids.push('concepts-100');
  if (finishedBooks(s).length) ids.push('first-book');
  if (new Set(growthEntries(s).map((j) => j.date)).size && [...new Set(growthEntries(s).map((j) => j.date))].some((d) => wordsOn(s, d) >= 1000)) ids.push('words-1000');
  if (cs.triedTopics.size >= 7) ids.push('all-topics');
  return ids;
}
