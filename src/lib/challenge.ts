import { CHALLENGES } from '../content/challenges';
import { addDays, dayNumber, weekday } from './date';
import type { AppState } from './model';

export const weekStart = (k: string) => addDays(k, -((weekday(k) + 6) % 7)); // Monday

export function challengeFor(state: AppState, today: string) {
  const ws = weekStart(today);
  const saved = state.extras.challenges[ws];
  const likes = state.settings.interests.some((i) => i === 'hockey' || i === 'golf');
  const pool = CHALLENGES.map((c, i) => ({ c, i })).filter(({ c }) => !c.sports || likes);
  const pick = pool[Math.floor(dayNumber(ws) / 7) % pool.length];
  return { ws, id: saved?.challengeId ?? pick.i, doneDays: saved?.doneDays ?? [] };
}

