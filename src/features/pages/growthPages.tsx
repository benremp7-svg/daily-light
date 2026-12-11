import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { useStore } from '../../lib/store';
import { conceptById, TOPIC_ORDER, TOPICS, type TopicKey } from '../../content/concepts';
import { CRASH_COURSE, PEOPLE_IDEAS } from '../../content/growthExtras';
import { bestMath, booksThisYear, DRILL_CONCEPTS, finishedBooks, weekIndex } from '../../lib/growth';
import { newId, type Book, type BookStatus, type ConceptStatus } from '../../lib/model';
import { fromKey, prettyDate } from '../../lib/date';
import { Button, Card, Chip, Kicker, Muted, Press, SectionHeader, Segmented, Strong, useTheme } from '../../design/ui';
import { ChevronIcon, CloseIcon, PlayIcon, SearchIcon } from '../../design/Icons';
import { Sheet, SheetHandle } from '../../design/Sheet';
import { fonts } from '../../design/tokens';
import { haptic } from '../../design/haptics';
import { PageShell } from '../PageShell';
import { Field } from '../common';
import { Empty, newBook, openLink } from '../growth/GrowthUI';

// ── Concept Library ───────────────────────────────────────────────

const STATUS_LABEL: Record<ConceptStatus, string> = { got: 'Got it', review: 'Review', seen: 'Seen' };

export function LibraryPage() {
  const t = useTheme();
  const router = useRouter();
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState<TopicKey | 'all'>('all');
  const [status, setStatus] = useState<ConceptStatus | 'all'>('all');
  const list = useMemo(() => Object.values(state.concepts)
    .map((p) => ({ p, c: conceptById(p.id) }))
    .filter((x): x is { p: typeof x.p; c: NonNullable<typeof x.c> } => !!x.c)
    .filter(({ p, c }) => (topic === 'all' || c.topic === topic) && (status === 'all' || p.status === status))
    .filter(({ c }) => !q.trim() || `${c.name} ${c.idea} ${c.related}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.p.firstSeen.localeCompare(a.p.firstSeen)), [state.concepts, q, topic, status]);

  return (
    <PageShell kicker="Growth" title="Concept Library" sub="Every concept you've seen. Tap one to open its card.">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ position: 'absolute', left: 14, zIndex: 1 }}><SearchIcon color={t.faint} size={18} /></View>
        <Field value={q} onChangeText={setQ} placeholder="Search concepts" accessibilityLabel="Search concepts" style={{ flex: 1, paddingLeft: 40 }} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="All topics" on={topic === 'all'} onPress={() => setTopic('all')} />
        {TOPIC_ORDER.map((k) => <Chip key={k} label={TOPICS[k].label} on={topic === k} onPress={() => setTopic(topic === k ? 'all' : k)} />)}
      </ScrollView>
      <Segmented value={status} onChange={setStatus} options={[['all', 'All'], ['got', 'Got it'], ['review', 'Review'], ['seen', 'Seen']]} />
      {list.length ? (
        <View style={{ gap: 8 }}>
          {list.map(({ p, c }) => (
            <Press key={c.id} onPress={() => router.push({ pathname: '/concept/[id]', params: { id: c.id } })} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={`${c.name}, ${STATUS_LABEL[p.status]}`}>
              <Card style={{ paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Muted style={{ fontSize: 11.5 }}>{TOPICS[c.topic].label} · {fromKey(p.firstSeen).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Muted>
                  <Text style={{ fontFamily: fonts.serifMedium, fontSize: 17, color: t.text, marginTop: 2 }}>{c.name}</Text>
                </View>
                <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: p.status === 'got' ? t.accent : t.muted }}>{STATUS_LABEL[p.status]}</Text>
              </Card>
            </Press>
          ))}
        </View>
      ) : (
        <Empty text={Object.keys(state.concepts).length ? 'Nothing matches. Try another filter.' : 'Open today\'s concept and it will show up here.'} />
      )}

      <SectionHeader kicker="Practice anytime" title="Mental math drills" />
      <View style={{ gap: 8 }}>
        {DRILL_CONCEPTS.map((c) => {
          const best = bestMath(state, c.id);
          return (
            <Press key={c.id} onPress={() => router.push({ pathname: '/practice', params: { id: c.id } })} scaleTo={0.99} accessibilityRole="button">
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: t.line }}>
                <Text style={{ flex: 1, fontFamily: fonts.medium, fontSize: 15, color: t.text }}>{c.name}</Text>
                <Muted style={{ fontSize: 12.5, marginRight: 8 }}>{best ? `best ${best}` : ''}</Muted>
                <ChevronIcon color={t.faint} size={14} />
              </View>
            </Press>
          );
        })}
      </View>
    </PageShell>
  );
}

// ── Reading list ──────────────────────────────────────────────────

const STATUS: [BookStatus, string][] = [['not-started', 'Not started'], ['reading', 'Reading'], ['finished', 'Finished']];
const SPINES = ['#2A2A2A', '#1F1F1F', '#333333', '#262626', '#2E2E2E'];

export function BooksPage({ finish }: { finish?: string }) {
  const t = useTheme();
  const { state, today, put, remove, setGrowth } = useStore();
  const addSheet = useRef<SheetHandle>(null);
  const editSheet = useRef<SheetHandle>(null);
  const finishSheet = useRef<SheetHandle>(null);
  const [editId, setEditId] = useState<string | undefined>();
  const [form, setForm] = useState({ title: '', author: '', url: '', pages: '' });
  const [finishing, setFinishing] = useState<Book | undefined>();
  const [rating, setRating] = useState(0);
  const [learned, setLearned] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const books = Object.values(state.books);
  const [topic, setTopic] = useState<TopicKey | 'all'>('all');
  const topicsHere = TOPIC_ORDER.filter((k) => books.some((b) => b.topic === k && b.status !== 'finished'));
  const active = books.filter((b) => b.status !== 'finished' && (topic === 'all' || b.topic === topic || b.status === 'reading')).sort((a, b) => (a.status === b.status ? a.addedAt.localeCompare(b.addedAt) : a.status === 'reading' ? -1 : 1));
  const done = finishedBooks(state);
  const goal = state.extras.growth?.bookGoal ?? 12;
  const year = booksThisYear(state, today);
  const edit = editId ? state.books[editId] : undefined;

  const startFinish = (b: Book) => { setFinishing(b); setRating(0); setLearned(''); setCelebrate(false); requestAnimationFrame(() => finishSheet.current?.open()); };
  useEffect(() => { if (finish && state.books[finish] && state.books[finish].status !== 'finished') startFinish(state.books[finish]); }, [finish]);

  const saveFinish = () => {
    if (!finishing) return;
    put('books', { ...finishing, status: 'finished', finishedAt: today, currentPage: finishing.totalPages ?? finishing.currentPage, rating: rating || undefined, learned: learned.trim() || undefined });
    haptic.success();
    setCelebrate(true);
  };

  return (
    <PageShell kicker="Growth" title="Reading list" sub={`${year} of ${goal} books this year.`}
      right={<Press onPress={() => { setForm({ title: '', author: '', url: '', pages: '' }); addSheet.current?.open(); }} accessibilityLabel="Add a book"><Text style={{ fontFamily: fonts.semibold, color: t.accent }}>+ Add</Text></Press>}>
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Kicker>Yearly goal</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 22, color: t.text, marginTop: 4 }}>{goal} books</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Press onPress={() => setGrowth({ bookGoal: Math.max(1, goal - 1) })} accessibilityLabel="Lower book goal" style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.text, fontSize: 18 }}>−</Text></Press>
            <Press onPress={() => setGrowth({ bookGoal: Math.min(100, goal + 1) })} accessibilityLabel="Raise book goal" style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.text, fontSize: 18 }}>+</Text></Press>
          </View>
        </View>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: t.line, overflow: 'hidden', marginTop: 12 }}>
          <View style={{ width: `${Math.min(100, (year / goal) * 100)}%`, height: 4, backgroundColor: t.accent }} />
        </View>
      </Card>

      {topicsHere.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Chip label="All" on={topic === 'all'} onPress={() => setTopic('all')} />
          {topicsHere.map((k) => <Chip key={k} label={TOPICS[k].label} on={topic === k} onPress={() => setTopic(k)} />)}
        </ScrollView>
      )}

      <View style={{ gap: 10 }}>
        {active.map((b) => {
          const pct = b.totalPages ? b.currentPage / b.totalPages : 0;
          return (
            <Press key={b.id} onPress={() => { setEditId(b.id); setForm({ title: b.title, author: b.author, url: b.url ?? '', pages: String(b.currentPage || ''), }); editSheet.current?.open(); }} scaleTo={0.99} accessibilityRole="button" accessibilityLabel={`${b.title} by ${b.author}, ${STATUS.find((s) => s[0] === b.status)![1]}`}>
              <Card style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.serifMedium, fontSize: 18, color: t.text }}>{b.title}</Text>
                    <Muted style={{ marginTop: 2 }}>{b.author}{b.topic && TOPICS[b.topic as TopicKey] ? ` · ${TOPICS[b.topic as TopicKey].label}` : ''}</Muted>
                  </View>
                  <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: b.status === 'reading' ? t.accent : t.muted }}>{b.status === 'reading' ? 'Reading' : 'Not started'}</Text>
                </View>
                {b.status === 'reading' && (
                  <>
                    <View style={{ height: 4, borderRadius: 2, backgroundColor: t.line, overflow: 'hidden' }}>
                      <View style={{ width: `${Math.round(pct * 100)}%`, height: 4, backgroundColor: t.accent }} />
                    </View>
                    <Muted style={{ fontSize: 12.5 }}>{b.totalPages ? `Page ${b.currentPage} of ${b.totalPages}` : `Page ${b.currentPage} · add page count for a progress bar`}</Muted>
                  </>
                )}
                {!!b.why && <Text style={{ fontFamily: fonts.body, fontSize: 14.5, lineHeight: 21, color: t.text }}>{b.why}</Text>}
                {!!b.url && (
                  <Press onPress={() => openLink(b.url!)} accessibilityRole="link" accessibilityLabel={`Open the page for ${b.title}`} style={{ alignSelf: 'flex-start' }}>
                    <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: t.accent, textDecorationLine: 'underline' }}>See the book ↗</Text>
                  </Press>
                )}
              </Card>
            </Press>
          );
        })}
        {!active.length && <Empty text={topic === 'all' ? 'Add a book to get started.' : 'Nothing left on the list for this subject.'} />}
      </View>

      <SectionHeader kicker="Finished shelf" title={done.length ? `${done.length} ${done.length === 1 ? 'book' : 'books'}` : 'Your first one goes here'} />
      {done.length ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, alignItems: 'flex-end', paddingVertical: 4 }}>
          {done.map((b, i) => (
            <Press key={b.id} onPress={() => { setEditId(b.id); setForm({ title: b.title, author: b.author, url: b.url ?? '', pages: String(b.currentPage || '') }); editSheet.current?.open(); }}
              accessibilityRole="button" accessibilityLabel={`${b.title}, finished${b.rating ? `, rated ${b.rating} of 5` : ''}`}
              style={{ width: 44, height: 150 + ((b.title.length * 7) % 40), borderRadius: 6, backgroundColor: SPINES[i % SPINES.length], borderWidth: 0.5, borderColor: t.line, paddingVertical: 10, alignItems: 'center', justifyContent: 'space-between' }}>
              <Text numberOfLines={1} style={{ width: 130, transform: [{ rotate: '90deg' }], marginTop: 56, fontFamily: fonts.serifMedium, fontSize: 12.5, color: '#E8E8E8' }}>{b.title}</Text>
              <View style={{ width: 16, height: 2, backgroundColor: t.accent, borderRadius: 1 }} />
            </Press>
          ))}
        </ScrollView>
      ) : <Empty text="When you finish a book, it lands on this shelf." />}

      {/* Add */}
      <Sheet ref={addSheet}>
        <Kicker>Add a book</Kicker>
        <Field value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="Title" accessibilityLabel="Title" />
        <Field value={form.author} onChangeText={(v) => setForm({ ...form, author: v })} placeholder="Author" accessibilityLabel="Author" />
        <Field value={form.url} onChangeText={(v) => setForm({ ...form, url: v })} placeholder="Link (optional)" autoCapitalize="none" keyboardType="url" accessibilityLabel="Link" />
        <Field value={form.pages} onChangeText={(v) => setForm({ ...form, pages: v })} placeholder="Total pages (optional)" keyboardType="number-pad" accessibilityLabel="Total pages" />
        <Button title="Add to my list" disabled={!form.title.trim()} onPress={() => {
          put('books', newBook(form.title, form.author, /^https?:\/\//.test(form.url.trim()) ? form.url : form.url.trim() ? `https://${form.url.trim()}` : undefined, parseInt(form.pages, 10) || undefined));
          haptic.success(); addSheet.current?.close();
        }} />
      </Sheet>

      {/* Edit / progress */}
      <Sheet ref={editSheet}>
        {edit && (
          <>
            <Kicker>{edit.author}</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.text }}>{edit.title}</Text>
            {!!edit.why && <Muted>{edit.why}</Muted>}
            {edit.status === 'finished' ? (
              <>
                <Muted>Finished {edit.finishedAt ? prettyDate(edit.finishedAt) : ''}{edit.rating ? ` · ${'★'.repeat(edit.rating)}${'☆'.repeat(5 - edit.rating)}` : ''}</Muted>
                {!!edit.learned && <Text style={{ fontFamily: fonts.serifItalic, fontSize: 17, lineHeight: 24, color: t.text }}>"{edit.learned}"</Text>}
              </>
            ) : (
              <>
                <Segmented value={edit.status} onChange={(v) => { if (v === 'finished') { editSheet.current?.close(); startFinish(edit); } else put('books', { ...edit, status: v, startedAt: edit.startedAt ?? (v === 'reading' ? today : undefined) }); }} options={STATUS} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Muted style={{ fontSize: 12.5 }}>Page I'm on</Muted>
                    <Field value={form.pages} onChangeText={(v) => setForm({ ...form, pages: v })} keyboardType="number-pad" accessibilityLabel="Current page" />
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Muted style={{ fontSize: 12.5 }}>Total pages</Muted>
                    <Field defaultValue={edit.totalPages ? String(edit.totalPages) : ''} onEndEditing={(e) => put('books', { ...state.books[edit.id], totalPages: parseInt(e.nativeEvent.text, 10) || undefined })} keyboardType="number-pad" placeholder="e.g. 320" accessibilityLabel="Total pages" />
                  </View>
                </View>
                <Button title="Save page" onPress={() => {
                  const n = parseInt(form.pages, 10);
                  if (Number.isFinite(n)) put('books', { ...state.books[edit.id], currentPage: n, status: 'reading', startedAt: edit.startedAt ?? today });
                  haptic.tap(); editSheet.current?.close();
                }} />
              </>
            )}
            {!!edit.url && <Button kind="secondary" title="Open link" onPress={() => openLink(edit.url!)} />}
            <Press onPress={() => { remove('books', edit.id); editSheet.current?.close(); }} style={{ alignSelf: 'flex-start' }} accessibilityLabel="Remove book">
              <Text style={{ fontFamily: fonts.medium, color: t.text, fontSize: 14, textDecorationLine: 'underline' }}>Remove from list</Text>
            </Press>
          </>
        )}
      </Sheet>

      {/* Finish + celebrate */}
      <Sheet ref={finishSheet}>
        {finishing && !celebrate && (
          <>
            <Kicker>Finished</Kicker>
            <Text style={{ fontFamily: fonts.serif, fontSize: 24, color: t.text }}>{finishing.title}</Text>
            <Muted>How was it?</Muted>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Press key={n} haptics="select" onPress={() => setRating(n)} accessibilityLabel={`${n} of 5`} accessibilityState={{ selected: rating === n }}>
                  <Text style={{ fontSize: 32, color: n <= rating ? t.accent : t.line }}>★</Text>
                </Press>
              ))}
            </View>
            <Field value={learned} onChangeText={setLearned} placeholder="One thing I learned…" multiline accessibilityLabel="One thing I learned" />
            <Button title="Put it on the shelf" onPress={saveFinish} />
          </>
        )}
        {finishing && celebrate && (
          <Animated.View entering={ZoomIn.springify().damping(12).reduceMotion(ReduceMotion.System)} style={{ alignItems: 'center', gap: 10, paddingVertical: 20 }}>
            <Text style={{ fontSize: 52 }}>📚</Text>
            <Text style={{ fontFamily: fonts.serif, fontSize: 28, color: t.text, textAlign: 'center' }}>You finished it.</Text>
            <Muted style={{ textAlign: 'center' }}>{finishing.title} is on your shelf. That's {booksThisYear(state, today)} this year.</Muted>
            <Button title="Nice" onPress={() => finishSheet.current?.close()} style={{ marginTop: 8, alignSelf: 'stretch' }} />
          </Animated.View>
        )}
      </Sheet>
    </PageShell>
  );
}

// ── Videos ────────────────────────────────────────────────────────

export function VideosPage() {
  const t = useTheme();
  const { state, put, remove } = useStore();
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const mine = Object.values(state.videos).sort((a, b) => a.addedAt.localeCompare(b.addedAt));
  const add = () => {
    const u = url.trim();
    put('videos', { id: newId(), name: name.trim(), url: /^https?:\/\//.test(u) ? u : `https://${u}`, addedAt: new Date().toISOString() });
    setName(''); setUrl(''); haptic.success();
  };
  const row = (title: string, sub: string, link: string, onDelete?: () => void, key?: string) => (
    <Card key={key ?? link} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Press onPress={() => openLink(link)} style={{ flex: 1 }} accessibilityRole="link" accessibilityLabel={`Open ${title}`}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <PlayIcon color={t.text} />
          <View style={{ flex: 1 }}>
            <Strong>{title}</Strong>
            <Muted numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>{sub}</Muted>
          </View>
        </View>
      </Press>
      {onDelete && <Press onPress={onDelete} accessibilityLabel={`Remove ${title}`} style={{ padding: 6 }}><CloseIcon color={t.faint} size={16} /></Press>}
    </Card>
  );
  return (
    <PageShell kicker="Growth" title="Watch and learn" sub="Free videos that open right in the app.">
      {row(CRASH_COURSE.name, CRASH_COURSE.sub, CRASH_COURSE.url)}
      {mine.map((v) => row(v.name, v.url, v.url, () => remove('videos', v.id), v.id))}
      <Card style={{ gap: 10 }}>
        <Kicker>Add a channel or link</Kicker>
        <Field value={name} onChangeText={setName} placeholder="Name" accessibilityLabel="Channel name" />
        <Field value={url} onChangeText={setUrl} placeholder="Link" autoCapitalize="none" keyboardType="url" accessibilityLabel="Channel link" />
        <Button small title="Add" disabled={!name.trim() || !url.trim()} onPress={add} style={{ alignSelf: 'flex-start' }} />
      </Card>
    </PageShell>
  );
}

// ── Learn from people ─────────────────────────────────────────────

export function PeoplePage() {
  const t = useTheme();
  const { state, today, put, remove } = useStore();
  const [who, setWho] = useState('');
  const [what, setWhat] = useState('');
  const idea = PEOPLE_IDEAS[weekIndex(today) % PEOPLE_IDEAS.length];
  const logs = Object.values(state.people).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <PageShell kicker="Growth" title="Learn from people" sub="Spend time with people who know things you don't. It's one of the fastest ways to grow.">
      <Card>
        <Kicker style={{ color: t.accent }}>This week's idea</Kicker>
        <Text style={{ fontFamily: fonts.serif, fontSize: 20, lineHeight: 27, color: t.text, marginTop: 8 }}>{idea}</Text>
      </Card>
      <Card style={{ gap: 10 }}>
        <Kicker>Who did I learn from this week?</Kicker>
        <Field value={who} onChangeText={setWho} placeholder="Who" accessibilityLabel="Who" />
        <Field value={what} onChangeText={setWhat} placeholder="What did they teach me?" multiline accessibilityLabel="What they taught me" />
        <Button small title="Save" disabled={!who.trim() || !what.trim()} onPress={() => { put('people', { id: newId(), date: today, who: who.trim(), what: what.trim() }); setWho(''); setWhat(''); haptic.success(); }} style={{ alignSelf: 'flex-start' }} />
      </Card>
      {logs.map((l) => (
        <Card key={l.id} style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Strong>{l.who}</Strong>
            <Press onPress={() => remove('people', l.id)} accessibilityLabel="Delete"><CloseIcon color={t.faint} size={14} /></Press>
          </View>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: t.text }}>{l.what}</Text>
          <Muted style={{ fontSize: 12 }}>{prettyDate(l.date)}</Muted>
        </Card>
      ))}
    </PageShell>
  );
}
