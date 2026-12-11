import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, COLLECTIONS, CollectionName, DEFAULT_EXTRAS, DEFAULT_SETTINGS, emptyState } from '../lib/model';
import { migrateV1 } from '../lib/migrate';

// The local copy of your data. On iOS/Android that's a SQLite database (expo-sqlite):
// one table per collection (id, date, data JSON) plus a key/value table. On the website it's localStorage.
// When cloud sign-in is set up, src/lib/cloud.tsx keeps this copy in step with your private Supabase row.

export interface Repo {
  load(): Promise<AppState>;
  put(coll: CollectionName, id: string, value: unknown, date?: string): Promise<void>;
  remove(coll: CollectionName, id: string): Promise<void>;
  setKV(key: 'settings' | 'extras', value: unknown): Promise<void>;
  replaceAll(state: AppState): Promise<void>;
  wipe(): Promise<void>;
}

const V1_KEY = 'dailylight:v1';
const MIGRATED_FLAG = 'migrated_v1';

async function readV1(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(V1_KEY);
    return raw ? migrateV1(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function sqliteRepo(): Repo {
  // Loaded lazily so the web preview never pulls in the native module.
  const SQLite = require('expo-sqlite') as typeof import('expo-sqlite');
  let dbp: Promise<import('expo-sqlite').SQLiteDatabase> | null = null;
  const db = () => {
    if (!dbp) {
      dbp = (async () => {
        const d = await SQLite.openDatabaseAsync('dailylight.db');
        await d.execAsync(
          'PRAGMA journal_mode = WAL;\n' +
            'CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);\n' +
            COLLECTIONS.map(
              (c) => `CREATE TABLE IF NOT EXISTS ${c} (id TEXT PRIMARY KEY NOT NULL, date TEXT, data TEXT NOT NULL);`
            ).join('\n')
        );
        return d;
      })();
    }
    return dbp;
  };

  const repo: Repo = {
    async load() {
      const d = await db();
      const flag = await d.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', MIGRATED_FLAG);
      if (!flag) {
        // One-time migration from version 1. The old AsyncStorage copy is left in place as a backup.
        const v1 = await readV1();
        if (v1) await repo.replaceAll(v1);
        await d.runAsync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', MIGRATED_FLAG, new Date().toISOString());
      }
      const state = emptyState();
      for (const c of COLLECTIONS) {
        const rows = await d.getAllAsync<{ id: string; data: string }>(`SELECT id, data FROM ${c}`);
        for (const r of rows) (state[c] as Record<string, unknown>)[r.id] = JSON.parse(r.data);
      }
      const kv = await d.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM kv');
      for (const r of kv) {
        if (r.key === 'settings') state.settings = { ...DEFAULT_SETTINGS, ...JSON.parse(r.value) };
        if (r.key === 'extras') state.extras = { ...DEFAULT_EXTRAS, ...JSON.parse(r.value) };
      }
      return state;
    },
    async put(coll, id, value, date) {
      const d = await db();
      await d.runAsync(`INSERT OR REPLACE INTO ${coll} (id, date, data) VALUES (?, ?, ?)`, id, date ?? null, JSON.stringify(value));
    },
    async remove(coll, id) {
      const d = await db();
      await d.runAsync(`DELETE FROM ${coll} WHERE id = ?`, id);
    },
    async setKV(key, value) {
      const d = await db();
      await d.runAsync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', key, JSON.stringify(value));
    },
    async replaceAll(state) {
      const d = await db();
      await d.withTransactionAsync(async () => {
        for (const c of COLLECTIONS) {
          await d.runAsync(`DELETE FROM ${c}`);
          for (const [id, v] of Object.entries(state[c])) {
            await d.runAsync(`INSERT INTO ${c} (id, date, data) VALUES (?, ?, ?)`, id, (v as any).date ?? null, JSON.stringify(v));
          }
        }
        await d.runAsync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', 'settings', JSON.stringify(state.settings));
        await d.runAsync('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', 'extras', JSON.stringify(state.extras));
      });
    },
    async wipe() {
      const d = await db();
      for (const c of COLLECTIONS) await d.runAsync(`DELETE FROM ${c}`);
      await d.runAsync("DELETE FROM kv WHERE key != ?", MIGRATED_FLAG);
      await AsyncStorage.removeItem(V1_KEY).catch(() => {});
    },
  };
  return repo;
}

function webRepo(): Repo {
  const KEY = 'dailylight:v2';
  const read = (): AppState => {
    try {
      const raw = globalThis.localStorage?.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        return { ...emptyState(), ...s, settings: { ...DEFAULT_SETTINGS, ...s.settings }, extras: { ...DEFAULT_EXTRAS, ...s.extras } };
      }
    } catch {}
    return emptyState();
  };
  let cache: AppState | null = null;
  const save = () => { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(cache)); } catch {} };
  return {
    async load() {
      cache = read();
      if (!globalThis.localStorage?.getItem(KEY)) {
        const v1 = await readV1();
        if (v1) { cache = v1; save(); }
      }
      return JSON.parse(JSON.stringify(cache)) as AppState;
    },
    async put(coll, id, value) { (cache![coll] as any)[id] = value; save(); },
    async remove(coll, id) { delete (cache![coll] as any)[id]; save(); },
    async setKV(key, value) { (cache as any)[key] = value; save(); },
    async replaceAll(state) { cache = JSON.parse(JSON.stringify(state)); save(); },
    async wipe() { cache = emptyState(); save(); },
  };
}

export const repo: Repo = Platform.OS === 'web' ? webRepo() : sqliteRepo();
