// Sign-in rules and cloud sync decisions (no network: pure functions only).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanCode, codeReady, isAllowedEmail } from '../src/lib/cloudConfig';
import { EMPTY_META, hasRealData, mergeStates, planInitialSync } from '../src/lib/syncCore';
import { emptyState, type AppState } from '../src/lib/model';
import { makeTheme, moodGray } from '../src/design/tokens';
import { EMOTIONS } from '../src/content/emotions';

const withJournal = (id: string, text: string, onboarded = true): AppState => {
  const s = emptyState();
  s.settings.onboarded = onboarded;
  s.journal[id] = { id, date: '2026-12-01', text } as any;
  return s;
};

test('only the allowed email gets in', () => {
  assert.equal(isAllowedEmail('Me@Example.com ', 'me@example.com'), true);
  assert.equal(isAllowedEmail('someone@else.com', 'me@example.com'), false);
  assert.equal(isAllowedEmail('me@example.com', ''), false, 'no allowed email set means nobody');
  assert.equal(cleanCode(' 12 34-56 '), '123456');
  assert.equal(cleanCode('1234567890'), '12345678');
  assert.equal(codeReady('12345'), false);
  assert.equal(codeReady('123456'), true);
});

test('setup is never shown again once the account has finished it', () => {
  const cloud = withJournal('a', 'cloud', true);
  const freshDevice = emptyState(); // onboarded = false
  const merged = mergeStates(freshDevice, cloud);
  assert.equal(merged.settings.onboarded, true);
  const plan = planInitialSync(freshDevice, EMPTY_META, 'u1', { data: cloud, updatedAt: 't1' });
  assert.equal(plan.next?.settings.onboarded, true);
  assert.equal(plan.upload, false);
  const real = emptyState(); real.saved['v'] = { id: 'v' } as any;
  assert.equal(hasRealData(real), true, 'real data means setup happened, even if the flag was lost');
  assert.equal(hasRealData(emptyState()), false);
});

test('first sign-in uploads what is on the device', () => {
  const local = withJournal('a', 'mine');
  assert.deepEqual(planInitialSync(local, EMPTY_META, 'u1', null), { next: null, upload: true });
  assert.deepEqual(planInitialSync(emptyState(), EMPTY_META, 'u1', null), { next: null, upload: false });
});

test('a new device downloads first, then combines without losing anything', () => {
  const local = withJournal('b', 'phone');
  const cloud = withJournal('a', 'cloud');
  const { next, upload } = planInitialSync(local, EMPTY_META, 'u1', { data: cloud, updatedAt: 't1' });
  assert.ok(next?.journal.a && next.journal.b);
  assert.equal(upload, true);
});

test('same device: unsent edits are combined with newer cloud changes, otherwise the cloud copy wins', () => {
  const local = withJournal('a', 'edited here');
  const cloud = withJournal('c', 'from laptop');
  const meta = { userId: 'u1', base: 't1', dirty: true };
  const p1 = planInitialSync(local, meta, 'u1', { data: cloud, updatedAt: 't2' });
  assert.ok(p1.next?.journal.a && p1.next.journal.c && p1.upload);
  const p2 = planInitialSync(local, { ...meta, dirty: false }, 'u1', { data: cloud, updatedAt: 't2' });
  assert.ok(p2.next?.journal.c && !p2.next.journal.a && !p2.upload);
  assert.deepEqual(planInitialSync(local, meta, 'u1', { data: cloud, updatedAt: 't1' }), { next: null, upload: true });
});

test("another account's data on this device is never mixed in", () => {
  const local = withJournal('x', 'other person');
  const p = planInitialSync(local, { userId: 'someone-else', base: 't', dirty: true }, 'u1', null);
  assert.equal(p.upload, false);
  assert.deepEqual(p.next?.journal, {});
});

test('the app is black, white and gray only', () => {
  const isGray = (hex: string) => { const h = hex.replace('#', ''); return h.slice(0, 2) === h.slice(2, 4) && h.slice(2, 4) === h.slice(4, 6); };
  for (const mode of ['dark', 'light'] as const) {
    for (const [k, v] of Object.entries(makeTheme(mode))) if (typeof v === 'string' && v.startsWith('#')) assert.ok(isGray(v), `${mode}.${k} = ${v}`);
  }
  for (const e of EMOTIONS) assert.ok(isGray(e.color), `${e.key} = ${e.color}`);
  for (let v = -2; v <= 2; v++) assert.ok(isGray(moodGray(v)));
  const sql = readFileSync('supabase/setup.sql', 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /you@example\.com/, 'the public repo must only contain the placeholder email');
});
