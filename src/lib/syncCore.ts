// Pure helpers for cloud sync. No React Native imports, so they're covered by the tests.
import { AppState, COLLECTIONS, DEFAULT_EXTRAS, DEFAULT_SETTINGS, emptyState } from './model';

/** Fills in anything missing from a downloaded state (older app versions, partial rows). */
export function normalizeState(raw: any): AppState {
  const base = emptyState();
  if (!raw || typeof raw !== 'object') return base;
  const out: AppState = { ...base, settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) }, extras: { ...DEFAULT_EXTRAS, ...(raw.extras ?? {}) } };
  for (const c of COLLECTIONS) {
    const v = raw[c];
    if (v && typeof v === 'object' && !Array.isArray(v)) (out as any)[c] = v;
  }
  return out;
}

/** True once there's something worth keeping: finished setup or anything written down. */
export function hasRealData(s: AppState) {
  if (s.settings.onboarded) return true;
  return Object.values(s.days).some((d) => d.entry || d.goalDone || d.checkInAnswer || d.morningMood)
    || ['journal', 'gratitude', 'letters', 'prayers', 'goals', 'confidence', 'postgame', 'saved', 'concepts', 'people'].some((c) => Object.keys((s as any)[c]).length > 0);
}

/**
 * Combines two copies of the app state. `primary` wins when both have the same item;
 * items that only exist in `secondary` are kept, so nothing written on either side is lost.
 * "Finished setup" is kept if either side finished it.
 */
export function mergeStates(primary: AppState, secondary: AppState): AppState {
  const out = { ...primary } as AppState;
  for (const c of COLLECTIONS) (out as any)[c] = { ...(secondary as any)[c], ...(primary as any)[c] };
  out.settings = { ...secondary.settings, ...primary.settings, onboarded: primary.settings.onboarded || secondary.settings.onboarded };
  const pe = primary.extras, se = secondary.extras;
  out.extras = {
    ...se, ...pe,
    customWords: Array.from(new Set([...(se.customWords ?? []), ...(pe.customWords ?? [])])),
    plans: { ...se.plans, ...pe.plans },
    challenges: { ...se.challenges, ...pe.challenges },
    earned: { ...se.earned, ...pe.earned },
    growth: pe.growth || se.growth ? {
      ...(se.growth ?? {}), ...(pe.growth ?? {}),
      math: dedupeMath([...(se.growth?.math ?? []), ...(pe.growth?.math ?? [])]),
    } as any : undefined,
  };
  if (!out.extras.growth) delete out.extras.growth;
  return out;
}

function dedupeMath(list: { date: string; conceptId: string; score: number }[]) {
  const seen = new Set<string>();
  return list.filter((m) => { const k = `${m.date}|${m.conceptId}|${m.score}`; if (seen.has(k)) return false; seen.add(k); return true; }).slice(-400);
}

export type SyncMeta = {
  userId: string | null; // whose data this device's copy belongs to
  base: string | null; // the cloud row's updated_at when we last matched it
  dirty: boolean; // local edits not yet uploaded
};
export const EMPTY_META: SyncMeta = { userId: null, base: null, dirty: false };

export type Remote = { data: AppState; updatedAt: string } | null;

/**
 * Decides what to do when the app connects to the cloud.
 * - New device / first sign-in: combine (cloud wins on conflicts) and upload if anything was added.
 * - Same device, cloud changed elsewhere: take the cloud copy, or combine if there are unsent local edits.
 * - Same device, nothing changed in the cloud: upload local edits if there are any.
 */
export function planInitialSync(local: AppState, meta: SyncMeta, userId: string, remote: Remote):
  { next: AppState | null; upload: boolean } {
  const localCounts = meta.userId === null || meta.userId === userId; // never mix in a different account's data
  if (!remote) return { next: localCounts ? null : emptyState(), upload: localCounts && hasRealData(local) };
  const remoteData = normalizeState(remote.data);
  if (meta.userId !== userId) {
    if (!localCounts || !hasRealData(local)) return { next: remoteData, upload: false };
    const merged = mergeStates(remoteData, local);
    return { next: merged, upload: JSON.stringify(merged) !== JSON.stringify(remoteData) };
  }
  if (remote.updatedAt !== meta.base) {
    if (meta.dirty) return { next: mergeStates(local, remoteData), upload: true };
    return { next: remoteData, upload: false };
  }
  return { next: null, upload: meta.dirty };
}
