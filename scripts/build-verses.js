// Fetches World English Bible (public domain) text for each reference, plus 2–3 verses of context
// on either side, and writes src/content/verses.json.
// Usage: node scripts/build-verses.js   (re-run after editing content-src/verses*.js)
const fs = require('fs');
const path = require('path');
const files = fs.readdirSync(path.join(__dirname, '../content-src')).filter((f) => /^verses\d+\.js$/.test(f))
  .sort((a, b) => parseInt(a.slice(6)) - parseInt(b.slice(6)));
const src = files.flatMap((f) => require(`../content-src/${f}`));
const cachePath = path.join(__dirname, '../content-src/web-cache.json');
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CONTEXT = 3;

async function fetchChapter(book, ch) {
  const key = `chapter:${book} ${ch}`;
  if (cache[key]) return cache[key];
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(`https://bible-api.com/${encodeURIComponent(`${book} ${ch}`)}?translation=web`);
    if (res.status === 429) { await sleep(12000); continue; }
    const j = await res.json();
    if (!j.verses) throw new Error(`No chapter for ${book} ${ch}: ${JSON.stringify(j).slice(0, 200)}`);
    cache[key] = j.verses.map((v) => ({ v: v.verse, t: v.text.replace(/\s+/g, ' ').trim() }));
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 1));
    await sleep(2200);
    return cache[key];
  }
  throw new Error(`Rate limited on ${book} ${ch}`);
}

const norm = (t) => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
const join = (vs) => vs.map((v) => v.t).join(' ').replace(/\s+/g, ' ').trim();

(async () => {
  const out = [];
  const seen = new Set();
  for (const [i, v] of src.entries()) {
    const m = /^(.+?) (\d+):(\d+)(?:-(\d+))?$/.exec(v.r);
    if (!m) throw new Error(`Bad reference ${v.r}`);
    if (seen.has(v.r)) throw new Error(`Duplicate reference ${v.r}`);
    seen.add(v.r);
    const [, book, ch, a, b] = m;
    const v1 = +a, v2 = +(b ?? a);
    const chapter = await fetchChapter(book, ch);
    const main = chapter.filter((x) => x.v >= v1 && x.v <= v2);
    if (main.length !== v2 - v1 + 1) throw new Error(`Verses missing for ${v.r}`);
    let text = join(main);
    if (v.from) {
      const k = norm(text).indexOf(v.from);
      if (k < 0) throw new Error(`'from' not found in ${v.r}: ${text}`);
      text = text.slice(k);
    }
    if (v.to) {
      const k = norm(text).indexOf(v.to);
      if (k < 0) throw new Error(`'to' not found in ${v.r}: ${text}`);
      text = text.slice(0, k + v.to.length);
    }
    text = text[0].toUpperCase() + text.slice(1);
    text = text.replace(/[;,:]$/, '.');
    // Balance curly double quotes left open or dangling by trimming.
    const opens = (text.match(/“/g) || []).length;
    const closes = (text.match(/”/g) || []).length;
    if (opens > closes) text = text + '”';
    if (closes > opens) text = text.replace(/”/, '');
    const before = join(chapter.filter((x) => x.v >= v1 - CONTEXT && x.v < v1));
    const after = join(chapter.filter((x) => x.v > v2 && x.v <= v2 + CONTEXT));
    out.push({
      id: i, reference: v.r, text, before, after, plainMeaning: v.m, note: v.n,
      checkInQuestion: v.q, faithThought: v.f, theme: v.t, sports: !!v.s,
    });
    if (i % 25 === 0) console.log(`${i}/${src.length}`);
  }
  fs.writeFileSync(path.join(__dirname, '../src/content/verses.json'), JSON.stringify(out));
  console.log(`Wrote ${out.length} verses (${out.filter((v) => v.sports).length} sports).`);
})().catch((e) => { console.error(e); process.exit(1); });
