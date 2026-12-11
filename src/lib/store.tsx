import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { repo } from '../db/repo';
import { goalById, goalFor, goalHistory, verseForDate } from '../content/pick';
import { dateKey } from './date';
import {
  AppState, CollectionName, Collections, DayRecord, DEFAULT_GROWTH, emptyState, Extras, GrowthDay, GrowthExtras, MAX_SWAPS, Settings,
} from './model';
import { conceptForDate } from './growth';
import { BOOKS, BOOKS_VERSION, bookByKey, STARTER_TO_KEY } from '../content/books';

/** Builds a fresh record for a date. Pure and deterministic. */
export function makeDay(key: string, settings: Settings, days: Record<string, DayRecord> = {}): DayRecord {
  const goal = goalFor({ key, settings, history: goalHistory(days) });
  return {
    date: key, verseId: verseForDate(key).id, goalId: goal.id, shownGoalIds: [goal.id], swapsUsed: 0, goalDone: false,
    noonReminder: false, briefSeen: false, checkInAnswer: '', gameDay: false,
  };
}

type Item<C extends CollectionName> = Collections[C][string];

type Store = {
  ready: boolean;
  state: AppState;
  today: string;
  getDay: (key: string) => DayRecord;
  updateDay: (key: string, patch: Partial<DayRecord>) => void;
  swapGoal: (key: string) => void;
  put: <C extends CollectionName>(coll: C, item: Item<C> & { id?: string }, id?: string) => void;
  remove: (coll: CollectionName, id: string) => void;
  setSettings: (patch: Partial<Settings>) => void;
  setExtras: (fn: (e: Extras) => Extras) => void;
  growthDay: (key: string) => GrowthDay;
  updateGrowthDay: (key: string, patch: Partial<GrowthDay>) => void;
  setGrowth: (patch: Partial<GrowthExtras>) => void;
  replaceAll: (s: AppState) => Promise<void>;
  wipe: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState(dateKey());
  const ref = useRef(state);
  ref.current = state;

  const commit = (next: AppState) => { ref.current = next; setState(next); };

  useEffect(() => {
    repo.load().then((s) => { commit(s); setReady(true); }).catch(() => setReady(true));
    const t = setInterval(() => setToday(dateKey()), 60_000);
    return () => clearInterval(t);
  }, []);

  const getDay = useCallback((key: string) => ref.current.days[key] ?? makeDay(key, ref.current.settings, ref.current.days), [state]);

  const writeDay = (rec: DayRecord) => {
    commit({ ...ref.current, days: { ...ref.current.days, [rec.date]: rec } });
    repo.put('days', rec.date, rec, rec.date).catch(() => {});
  };

  const updateDay = useCallback((key: string, patch: Partial<DayRecord>) => {
    const cur = ref.current.days[key] ?? makeDay(key, ref.current.settings, ref.current.days);
    writeDay({ ...cur, ...patch });
  }, []);

  const swapGoal = useCallback((key: string) => {
    const cur = ref.current.days[key] ?? makeDay(key, ref.current.settings, ref.current.days);
    if (cur.swapsUsed >= MAX_SWAPS || cur.goalDone) return;
    const next = goalFor({ key, settings: ref.current.settings, size: goalById(cur.goalId).size, exclude: cur.shownGoalIds, history: goalHistory(ref.current.days) });
    writeDay({ ...cur, goalId: next.id, shownGoalIds: [...cur.shownGoalIds, next.id], swapsUsed: cur.swapsUsed + 1 });
  }, []);

  const put = useCallback(<C extends CollectionName>(coll: C, item: Item<C> & { id?: string }, id?: string) => {
    const key = id ?? item.id!;
    commit({ ...ref.current, [coll]: { ...ref.current[coll], [key]: item } });
    repo.put(coll, key, item, (item as any).date).catch(() => {});
  }, []);

  const remove = useCallback((coll: CollectionName, id: string) => {
    const next = { ...ref.current[coll] } as Record<string, unknown>;
    delete next[id];
    commit({ ...ref.current, [coll]: next });
    repo.remove(coll, id).catch(() => {});
  }, []);

  const setSettings = useCallback((patch: Partial<Settings>) => {
    const settings = { ...ref.current.settings, ...patch };
    commit({ ...ref.current, settings });
    repo.setKV('settings', settings).catch(() => {});
  }, []);

  const setExtras = useCallback((fn: (e: Extras) => Extras) => {
    const extras = fn(ref.current.extras);
    commit({ ...ref.current, extras });
    repo.setKV('extras', extras).catch(() => {});
  }, []);

  const growthDay = useCallback((key: string): GrowthDay => ref.current.growthDays[key] ?? { date: key, conceptId: conceptForDate(key).id }, []);

  const updateGrowthDay = useCallback((key: string, patch: Partial<GrowthDay>) => {
    const cur = ref.current.growthDays[key] ?? { date: key, conceptId: conceptForDate(key).id };
    const next = { ...cur, ...patch };
    commit({ ...ref.current, growthDays: { ...ref.current.growthDays, [key]: next } });
    repo.put('growthDays', key, next, key).catch(() => {});
  }, []);

  const setGrowth = useCallback((patch: Partial<GrowthExtras>) => {
    setExtras((e) => ({ ...e, growth: { ...DEFAULT_GROWTH, ...(e.growth ?? {}), ...patch } }));
  }, []);

  // Lock in today's verse, goal and concept the first time the day is seen.
  useEffect(() => {
    if (!ready) return;
    if (!ref.current.days[today]) writeDay(makeDay(today, ref.current.settings, ref.current.days));
    if (ref.current.extras.lastOpen !== today) setExtras((e) => ({ ...e, lastOpen: today }));
    if (!ref.current.growthDays[today]) updateGrowthDay(today, {});
    // Built-in reading list, added once per catalog version. Deleting a book later never brings it back.
    const g = ref.current.extras.growth;
    if ((g?.booksVersion ?? 0) < BOOKS_VERSION) {
      const now = new Date().toISOString();
      const seededBefore = !!g?.booksSeeded;
      const books = ref.current.books;
      // Upgrade the old starter books (they pointed at search pages) in place.
      Object.entries(STARTER_TO_KEY).forEach(([id, key]) => {
        const old = books[id]; const cat = bookByKey(key);
        if (old && cat) put('books', { ...old, url: cat.url, topic: cat.topic, why: cat.why });
      });
      const have = new Set(Object.values(books).map((b) => b.title.toLowerCase()));
      const starterKeys = new Set(Object.values(STARTER_TO_KEY));
      BOOKS.forEach((cat) => {
        const id = `lib-${cat.key}`;
        // Someone who already had the starter list and deleted one of those books shouldn't get it back.
        if (books[id] || have.has(cat.title.toLowerCase()) || (seededBefore && starterKeys.has(cat.key))) return;
        put('books', { id, title: cat.title, author: cat.author, url: cat.url, topic: cat.topic, why: cat.why, currentPage: 0, status: 'not-started', addedAt: now });
      });
      setGrowth({ booksSeeded: true, booksVersion: BOOKS_VERSION });
    }
  }, [ready, today]);

  const replaceAll = useCallback(async (s: AppState) => {
    await repo.replaceAll(s);
    commit(s);
  }, []);

  const wipe = useCallback(async () => {
    await repo.wipe();
    commit(emptyState());
  }, []);

  const value = useMemo(
    () => ({ ready, state, today, getDay, updateDay, swapGoal, put, remove, setSettings, setExtras, growthDay, updateGrowthDay, setGrowth, replaceAll, wipe }),
    [ready, state, today, getDay]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
