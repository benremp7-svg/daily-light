import { AppState, DayRecord, DEFAULT_SETTINGS, emptyState } from './model';

/** Shape of the version 1 app's AsyncStorage data ("dailylight:v1"). */
export type V1State = {
  settings?: {
    morningHour?: number; morningMinute?: number; eveningEnabled?: boolean; eveningHour?: number; eveningMinute?: number;
    theme?: 'system' | 'light' | 'dark'; goalPref?: 'mix' | 'small' | 'big';
  };
  days?: Record<string, {
    date: string; verseId: number; goalId: number; shownGoalIds?: number[]; swapsUsed?: number; goalDone?: boolean;
    checkInAnswer?: string; gameDay?: boolean;
    entry?: { primary: any; secondary?: any; words?: string[]; note?: string; gratitude?: string; savedAt?: string };
  }>;
  customWords?: string[];
  careDismissedOn?: string;
};

/**
 * Converts version 1 data to the 2.0 shape. Every saved day keeps its verse, goal, goal status,
 * answer, game-day flag and evening check-in. Verse and goal ids are unchanged (2.0 only adds new ones).
 */
export function migrateV1(v1: V1State): AppState {
  const out = emptyState();
  const s = v1.settings ?? {};
  out.settings = {
    ...DEFAULT_SETTINGS,
    wakeHour: s.morningHour ?? DEFAULT_SETTINGS.wakeHour,
    wakeMinute: s.morningMinute ?? DEFAULT_SETTINGS.wakeMinute,
    eveningEnabled: s.eveningEnabled ?? true,
    bedHour: s.eveningHour ?? DEFAULT_SETTINGS.bedHour,
    bedMinute: s.eveningMinute ?? DEFAULT_SETTINGS.bedMinute,
    theme: s.theme ?? 'dark',
    goalPref: s.goalPref ?? 'mix',
  };
  for (const [key, d] of Object.entries(v1.days ?? {})) {
    const rec: DayRecord = {
      date: d.date ?? key,
      verseId: d.verseId,
      goalId: d.goalId,
      shownGoalIds: d.shownGoalIds ?? [d.goalId],
      swapsUsed: d.swapsUsed ?? 0,
      goalDone: !!d.goalDone,
      noonReminder: false,
      briefSeen: true,
      checkInAnswer: d.checkInAnswer ?? '',
      gameDay: !!d.gameDay,
    };
    if (d.entry?.primary) {
      rec.entry = {
        primary: d.entry.primary,
        secondary: d.entry.secondary,
        intensity: 0.5,
        words: d.entry.words ?? [],
        factors: [],
        gratitude: d.entry.gratitude ?? '',
        note: d.entry.note ?? '',
        savedAt: d.entry.savedAt ?? new Date().toISOString(),
      };
      if (rec.entry.gratitude) {
        const id = `v1-${rec.date}`;
        out.gratitude[id] = { id, date: rec.date, createdAt: rec.entry.savedAt, text: rec.entry.gratitude };
      }
    }
    out.days[rec.date] = rec;
  }
  out.extras.customWords = v1.customWords ?? [];
  out.extras.careDismissedOn = v1.careDismissedOn;
  return out;
}
