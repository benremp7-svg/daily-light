import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as WebBrowser from 'expo-web-browser';
import { useStore } from '../../lib/store';
import { conceptById, TOPICS, type TopicKey } from '../../content/concepts';
import { markGot, markReview, markSeen, todaysConcept } from '../../lib/growth';
import { newId, type Book } from '../../lib/model';
import { Button, Kicker, Muted, Press, Strong, useTheme } from '../../design/ui';
import { CheckIcon } from '../../design/Icons';
import { Sheet, SheetHandle } from '../../design/Sheet';
import { fonts } from '../../design/tokens';
import { haptic } from '../../design/haptics';
import { Field } from '../common';

/** Opens a link in the in-app browser. */
export const openLink = (url: string) => { WebBrowser.openBrowserAsync(url).catch(() => {}); };

export function TopicTag({ topic, style }: { topic: TopicKey; style?: object }) {
  const t = useTheme();
  return (
    <View style={[{ alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999, borderWidth: 0.5, borderColor: t.accent }, style]}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: 10.5, letterSpacing: 1.1, textTransform: 'uppercase', color: t.accent }}>{TOPICS[topic].label}</Text>
    </View>
  );
}

/** A check circle with a thin progress ring around it. */
export function HabitCircle({ done, progress = done ? 1 : 0, label, sub, size = 58, onPress, onLongPress }: {
  done: boolean; progress?: number; label: string; sub?: string; size?: number; onPress: () => void; onLongPress?: () => void;
}) {
  const t = useTheme();
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  return (
    <Press onPress={onPress} onLongPress={onLongPress} haptics={done ? 'tap' : 'success'} accessibilityRole="checkbox" accessibilityState={{ checked: done }}
      accessibilityLabel={`${label}${sub ? `, ${sub}` : ''}`} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.line} strokeWidth={2} fill="none" />
          {progress > 0 && <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.accent} strokeWidth={2.5} fill="none" strokeDasharray={`${c * Math.min(1, progress)} ${c}`} strokeLinecap="round" />}
        </Svg>
        <View style={{ width: size - 14, height: size - 14, borderRadius: size, backgroundColor: done ? t.accent : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          {done && <CheckIcon color={t.onAccent} size={size * 0.36} />}
        </View>
      </View>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: t.text }}>{label}</Text>
        {!!sub && <Text style={{ fontFamily: fonts.body, fontSize: 11, color: t.muted, marginTop: 1 }}>{sub}</Text>}
      </View>
    </Press>
  );
}

export function StatTile({ value, label }: { value: string | number; label: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, minWidth: '30%', paddingVertical: 14, paddingHorizontal: 12, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line }}>
      <Text style={{ fontFamily: fonts.serif, fontSize: 26, color: t.text }}>{value}</Text>
      <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: t.muted, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

/** Store actions shared by the Growth tab, Today, the concept card and the check-in. */
export function useGrowth() {
  const store = useStore();
  const { state, today, put, updateGrowthDay } = store;
  const concept = todaysConcept(state, today);
  return {
    concept,
    seen: (id: string) => { if (!state.concepts[id]) put('concepts', markSeen(undefined, id, today)); },
    got: (id: string) => { haptic.success(); put('concepts', markGot(state.concepts[id], id, today)); },
    review: (id: string) => { haptic.tap(); put('concepts', markReview(state.concepts[id], id, today)); },
    toggleRead: () => {
      const g = state.growthDays[today];
      updateGrowthDay(today, { read: !g?.read });
    },
    explain: (how: 'told' | 'wrote', id: string, text?: string) => {
      if (text !== undefined) put('concepts', { ...markSeen(state.concepts[id], id, today), explain: text });
      if (id === concept.id) updateGrowthDay(today, { explained: how });
    },
    unexplain: () => updateGrowthDay(today, { explained: undefined }),
  };
}

export const conceptName = (id: string) => conceptById(id)?.name ?? 'Concept';

// ── Reading log ───────────────────────────────────────────────────

export type ReadLogHandle = { open: () => void };

/** "Which book, and what page are you on?" Updates the reading list and checks off today's reading. */
export const ReadLogSheet = forwardRef<ReadLogHandle, { onFinished?: (b: Book) => void }>(({ onFinished }, ref) => {
  const t = useTheme();
  const { state, today, put, updateGrowthDay } = useStore();
  const sheet = useRef<SheetHandle>(null);
  const books = Object.values(state.books).filter((b) => b.status !== 'finished').sort((a, b) => (a.status === 'reading' ? -1 : 1) - (b.status === 'reading' ? -1 : 1));
  const [bookId, setBookId] = useState<string | undefined>();
  const [page, setPage] = useState('');
  const [total, setTotal] = useState('');
  useImperativeHandle(ref, () => ({
    open: () => {
      const g = state.growthDays[today];
      const b = (g?.bookId && state.books[g.bookId]) || books[0];
      setBookId(b?.id); setPage(b?.currentPage ? String(b.currentPage) : ''); setTotal(b?.totalPages ? String(b.totalPages) : '');
      sheet.current?.open();
    },
  }));
  const book = bookId ? state.books[bookId] : undefined;
  const save = () => {
    const n = parseInt(page, 10);
    const tot = parseInt(total, 10) || book?.totalPages;
    if (book) {
      const cur = Number.isFinite(n) && n >= 0 ? Math.min(n, tot || n) : book.currentPage;
      const delta = Math.max(0, cur - book.currentPage);
      const finished = !!tot && cur >= tot;
      put('books', { ...book, currentPage: cur, totalPages: tot || undefined, status: finished ? book.status : 'reading', startedAt: book.startedAt ?? today });
      const g = state.growthDays[today];
      const pages = (g?.pages ?? 0) + delta;
      updateGrowthDay(today, { read: true, bookId: book.id, pages: pages || undefined });
      haptic.success();
      sheet.current?.close();
      if (finished) onFinished?.({ ...book, currentPage: cur, totalPages: tot });
    } else {
      updateGrowthDay(today, { read: true });
      sheet.current?.close();
    }
  };
  return (
    <Sheet ref={sheet}>
      <Kicker>Reading</Kicker>
      <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.text }}>What are you reading?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {books.map((b) => (
          <Press key={b.id} haptics="select" onPress={() => { setBookId(b.id); setPage(b.currentPage ? String(b.currentPage) : ''); setTotal(b.totalPages ? String(b.totalPages) : ''); }}
            style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: bookId === b.id ? t.accent : t.line, backgroundColor: bookId === b.id ? t.accentSoft : 'transparent' }}>
            <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: t.text }}>{b.title}</Text>
          </Press>
        ))}
      </View>
      {book ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Muted style={{ fontSize: 12.5 }}>Page I'm on</Muted>
            <Field value={page} onChangeText={setPage} keyboardType="number-pad" placeholder={String(book.currentPage || 0)} accessibilityLabel="Page I'm on" />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Muted style={{ fontSize: 12.5 }}>Pages in my copy</Muted>
            <Field value={total} onChangeText={setTotal} keyboardType="number-pad" placeholder="e.g. 320" accessibilityLabel="Total pages" />
          </View>
        </View>
      ) : (
        <Muted>No books in progress. You can still check off today's reading.</Muted>
      )}
      <Button title="Save and check off reading" onPress={save} />
    </Sheet>
  );
});

export function newBook(title: string, author: string, url?: string, totalPages?: number): Book {
  return { id: newId(), title: title.trim(), author: author.trim(), url: url?.trim() || undefined, totalPages, currentPage: 0, status: 'not-started', addedAt: new Date().toISOString() };
}

export function Empty({ text }: { text: string }) {
  return <Muted style={{ paddingHorizontal: 4 }}>{text}</Muted>;
}

export { Strong };
