// Fetches WEB text for reading plans and writes src/content/plans.json.
// Usage: node scripts/build-plans.js
const fs = require('fs');
const path = require('path');
const plans = require('../content-src/plans.js');
const cachePath = path.join(__dirname, '../content-src/web-cache.json');
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchVerses(ref) {
  const key = `verses:${ref}`;
  if (cache[key]) return cache[key];
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(`https://bible-api.com/${encodeURIComponent(ref)}?translation=web`);
    if (res.status === 429) { await sleep(12000); continue; }
    const j = await res.json();
    if (!j.verses) throw new Error(`No verses for ${ref}: ${JSON.stringify(j).slice(0, 200)}`);
    cache[key] = j.verses.map((v) => ({ c: v.chapter, v: v.verse, t: v.text.replace(/\s+/g, ' ').trim() }));
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 1));
    await sleep(2200);
    return cache[key];
  }
  throw new Error(`Rate limited on ${ref}`);
}

(async () => {
  const out = [];
  for (const p of plans) {
    const readings = [];
    for (const r of p.readings) {
      const passages = [];
      for (const ref of r.r) passages.push({ ref, verses: await fetchVerses(ref) });
      readings.push({ title: r.t, refs: r.r, intro: r.i, question: r.q, passages });
    }
    if (readings.length !== p.days) throw new Error(`${p.id}: ${readings.length} readings, expected ${p.days}`);
    out.push({ id: p.id, title: p.title, blurb: p.blurb, readings });
    console.log(`${p.title}: ${readings.length}`);
  }
  fs.writeFileSync(path.join(__dirname, '../src/content/plans.json'), JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });
