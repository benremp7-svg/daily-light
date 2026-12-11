// The deeper learning section and the built-in reading list.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONCEPTS, TOPIC_ORDER } from '../src/content/concepts';
import { DEEP } from '../src/content/concepts/deep';
import { VIDEOS } from '../src/content/concepts/videos';
import { resourcesFor, wikiUrl } from '../src/content/concepts/resources';
import { BOOKS, BOOKS_VERSION, STARTER_TO_KEY, bookByKey } from '../src/content/books';

test('every concept has the full deeper layer', () => {
  for (const c of CONCEPTS) {
    const d = DEEP[c.id];
    assert.ok(d, `${c.id} has no deep content`);
    assert.ok(d.explain.length >= 200, `${c.id} explanation is too short`);
    assert.ok(c.example.length > 20, `${c.id} needs a real-world example`);
    assert.ok(d.mistake.length >= 30, `${c.id} needs a common mistake`);
    assert.ok(d.practice.q.length > 10 && d.practice.a.length > 0, `${c.id} needs a practice question and answer`);
    assert.notEqual(d.connects.id, c.id, `${c.id} connects to itself`);
    assert.ok(CONCEPTS.some((x) => x.id === d.connects.id), `${c.id} connects to unknown ${d.connects.id}`);
    assert.ok(d.connects.why.length > 10);
  }
  assert.deepEqual(Object.keys(DEEP).sort(), CONCEPTS.map((c) => c.id).sort(), 'no deep content for concepts that do not exist');
});

test('practice answers with math are actually right', () => {
  let n = 0;
  for (const [id, d] of Object.entries(DEEP)) {
    if (!d.practice.check) continue;
    const [expr, want] = d.practice.check;
    const got = Function(`return (${expr})`)() as number;
    assert.ok(Math.abs(got - want) < 1e-9, `${id}: ${expr} = ${got}, not ${want}`);
    assert.ok(d.practice.a.includes(String(want).replace(/^0\./, '.')) || d.practice.a.replace(/,/g, '').includes(String(want)), `${id}: the written answer doesn't show ${want}`);
    n++;
  }
  assert.ok(n >= 31, `${n} checked`);
  for (const c of CONCEPTS.filter((x) => x.topic === 'math')) assert.ok(DEEP[c.id].practice.check, `${c.id} practice is not verified`);
});

test('every concept gets 2–3 real links plus a book', () => {
  for (const c of CONCEPTS) {
    const r = resourcesFor(c.id);
    const links = r.filter((x) => x.kind !== 'book');
    assert.ok(links.length >= 2 && links.length <= 3, `${c.id} has ${links.length} links`);
    assert.equal(r.filter((x) => x.kind === 'book').length, 1, `${c.id} needs a book`);
    for (const x of r) {
      assert.match(x.url, /^https:\/\/(en\.wikipedia\.org\/wiki\/|www\.youtube\.com\/watch\?v=[\w-]{11}$|www\.goodreads\.com\/book\/show\/\d+$)/, `${c.id}: ${x.url}`);
      assert.doesNotMatch(x.url, /\/search[/?]|Special:Search|[?&](q|query|search)=/i, `${c.id}: ${x.url} is a search page`);
    }
    const d = DEEP[c.id];
    if (d.video) assert.ok(VIDEOS[d.video], `${c.id}: unknown video ${d.video}`);
  }
  assert.equal(wikiUrl("Occam's razor"), 'https://en.wikipedia.org/wiki/Occam\'s_razor');
});

test('reading list: 3+ books per subject, each with author, reason and its own page', () => {
  for (const topic of TOPIC_ORDER) assert.ok(BOOKS.filter((b) => b.topic === topic).length >= 3, `${topic} has fewer than 3 books`);
  const keys = new Set<string>();
  for (const b of BOOKS) {
    assert.ok(!keys.has(b.key), `duplicate ${b.key}`); keys.add(b.key);
    assert.ok(b.title && b.author && b.why.length > 20, `${b.key} is incomplete`);
    assert.match(b.url, /^https:\/\/www\.goodreads\.com\/book\/show\/\d+$/, `${b.key} is not a direct book page`);
  }
  for (const d of Object.values(DEEP)) assert.ok(bookByKey(d.book), `unknown book ${d.book}`);
  for (const key of Object.values(STARTER_TO_KEY)) assert.ok(bookByKey(key));
  assert.ok(BOOKS_VERSION >= 1);
});
