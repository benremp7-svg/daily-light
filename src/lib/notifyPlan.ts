import { goalById, goalFor, goalHistory } from '../content/pick';
import { addDays, dateKey, fromKey } from './date';
import { todaysConcept } from './growth';
import type { AppState } from './model';

// Pure planning (easy to test). iOS keeps at most 64 pending local notifications, so the plan is capped.
export const DAYS_AHEAD = 14;
export const MAX_PENDING = 60;

export type Kind = 'morning' | 'evening' | 'noon' | 'weekly' | 'missyou' | 'letter' | 'reading';
export type Planned = { id: string; kind: Kind; title: string; body: string; date: Date; screen: string };

const at = (key: string, h: number, m: number) => {
  const d = fromKey(key);
  d.setHours(h, m, 0, 0);
  return d;
};

export function planNotifications(state: AppState, now: Date = new Date()): Planned[] {
  const s = state.settings;
  const today = dateKey(now);
  const out: Planned[] = [];
  const history = goalHistory(state.days);

  // Letters to future me come first so they're never squeezed out.
  for (const l of Object.values(state.letters)) {
    if (l.openedAt) continue;
    const d = at(l.unlockDate, 9, 0);
    if (d > now) out.push({ id: `letter-${l.id}`, kind: 'letter', title: 'A letter from past you just opened ✉️', body: 'You wrote this a while back. Take a minute to read it.', date: d, screen: '/page/letters' });
  }

  // "We miss you": once, 3 days after the last open, at 5 PM.
  if (s.missYou) {
    const d = at(addDays(today, 3), 17, 0);
    out.push({ id: 'missyou', kind: 'missyou', title: 'Hey, no pressure 🙂', body: "Just checking in. Daily Light is here whenever you're ready.", date: d, screen: '/' });
  }

  for (let i = 0; i < DAYS_AHEAD; i++) {
    const key = addDays(today, i);
    const day = state.days[key];
    const goalText = (day ? goalById(day.goalId) : goalFor({ key, settings: s, history })).text;

    const morning = at(key, s.wakeHour, s.wakeMinute);
    if (morning > now) {
      // The concept rides along inside the same morning notification. No separate ping.
      const concept = s.growthEnabled && s.conceptInMorning ? `\nConcept: ${todaysConcept(state, key).name}` : '';
      out.push({ id: `morning-${key}`, kind: 'morning', title: 'Your morning brief is ready ☀️', body: `Today's goal: ${goalText}${concept}`, date: morning, screen: '/brief' });
    }
    const noonWanted = s.noonNudge || day?.noonReminder;
    if (noonWanted && !day?.goalDone) {
      const noon = at(key, 12, 0);
      if (noon > now) out.push({ id: `noon-${key}`, kind: 'noon', title: 'Halfway through the day', body: `Still on deck: ${goalText}`, date: noon, screen: '/' });
    }
    if (s.eveningEnabled && !day?.entry) {
      const eve = at(key, s.bedHour, s.bedMinute);
      if (eve > now) out.push({ id: `evening-${key}`, kind: 'evening', title: 'How was today?', body: 'Tap to check in. About a minute.', date: eve, screen: '/checkin' });
    }
    if (s.growthEnabled && s.readingReminder && !state.growthDays[key]?.read) {
      const rd = at(key, s.readingHour, s.readingMinute);
      if (rd > now) out.push({ id: `reading-${key}`, kind: 'reading', title: 'Reading time 📖', body: 'A few pages before bed? Even 10 counts.', date: rd, screen: '/page/books' });
    }
    if (s.weeklyReview && fromKey(key).getDay() === 0) {
      const wk = at(key, Math.max(17, Math.min(s.bedHour, 20)), 0);
      if (wk > now) out.push({ id: `weekly-${key}`, kind: 'weekly', title: 'Your week in review', body: 'A quick look back at your week, in colors.', date: wk, screen: '/story/week' });
    }
  }
  out.sort((a, b) => a.date.getTime() - b.date.getTime());
  return out.slice(0, MAX_PENDING);
}

export function morningPreview(state: AppState, key: string) {
  return planNotifications(state, at(key, 0, 1)).find((n) => n.id === `morning-${key}`);
}
