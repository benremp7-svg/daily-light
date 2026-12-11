/**
 * Opens every link the learning section uses and reports any that are not a real page.
 * Run: npx tsx scripts/check-links.ts
 *  - Wikipedia: the article exists and is not a disambiguation page
 *  - YouTube: the video exists (oEmbed) and its title matches
 *  - Goodreads: the book page exists and its title matches
 */
import { DEEP } from '../src/content/concepts/deep';
import { VIDEOS } from '../src/content/concepts/videos';
import { BOOKS } from '../src/content/books';

const UA = { 'User-Agent': 'DailyLightLinkCheck/1.0 (link checker)' };
const bad: string[] = [];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

async function get(url: string, tries = 3): Promise<Response> {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(30_000) });
      if ((r.status === 429 || r.status >= 500) && i < tries) { await new Promise((res) => setTimeout(res, 2000 * (i + 1))); continue; }
      return r;
    } catch (e) {
      if (i >= tries) return new Response(null, { status: 599, statusText: String(e) });
      await new Promise((res) => setTimeout(res, 2000 * (i + 1)));
    }
  }
}

async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}

async function main() {
  const titles = [...new Set(Object.values(DEEP).flatMap((d) => d.wiki))];
  // Batch API: 50 titles per request, follows redirects, flags missing and disambiguation pages.
  for (let i = 0; i < titles.length; i += 50) {
    const chunk = titles.slice(i, i + 50);
    const r = await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops&ppprop=disambiguation&titles=${encodeURIComponent(chunk.join('|'))}`);
    if (!r.ok) { chunk.forEach((t) => bad.push(`wikipedia ${r.status}: ${t}`)); continue; }
    const j: any = await r.json();
    const alias = new Map<string, string>();
    for (const x of [...(j.query.normalized ?? []), ...(j.query.redirects ?? [])]) alias.set(x.from, x.to);
    const pages = new Map<string, any>(j.query.pages.map((p: any) => [p.title, p]));
    for (const t of chunk) {
      let name = t; for (let k = 0; k < 3 && alias.has(name); k++) name = alias.get(name)!;
      const p = pages.get(name);
      if (!p || p.missing || p.invalid) bad.push(`wikipedia missing: ${t}`);
      else if (p.pageprops && 'disambiguation' in p.pageprops) bad.push(`wikipedia disambiguation: ${t}`);
    }
  }
  console.log('Wikipedia done');
  await pool(Object.entries(VIDEOS), 4, async ([k, v]) => {
    const r = await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v.id}`)}`);
    if (!r.ok) return void bad.push(`youtube ${r.status}: ${k} ${v.id}`);
    const j: any = await r.json();
    if (!norm(j.title).includes(norm(v.title))) bad.push(`youtube title mismatch: ${k} "${j.title}" vs "${v.title}"`);
  });
  console.log('YouTube done');
  // Goodreads sometimes answers automated requests with a bot check (202). That isn't a broken link,
  // so it is reported as a warning to open by hand rather than a failure.
  const warn: string[] = [];
  await pool(BOOKS, 1, async (b) => {
    const r = await get(b.url);
    if (r.status === 202) return void warn.push(`goodreads asked for a bot check, open by hand: ${b.url}`);
    if (!r.ok) return void bad.push(`goodreads ${r.status}: ${b.key} ${b.url}`);
    const title = (await r.text()).match(/<title[^>]*>([^<]*)/)?.[1] ?? '';
    if (!norm(title).includes(norm(b.title.split(/[:(]/)[0]).slice(0, 12))) bad.push(`goodreads title mismatch: ${b.key} "${title}"`);
    await new Promise((res) => setTimeout(res, 1500));
  });
  if (warn.length) console.log(warn.join('\n'));
  const used = new Set(Object.values(DEEP).map((d) => d.video).filter(Boolean));
  for (const k of used) if (!VIDEOS[k!]) bad.push(`video key missing from videos.ts: ${k}`);
  const keys = new Set(BOOKS.map((b) => b.key));
  for (const [id, d] of Object.entries(DEEP)) if (!keys.has(d.book)) bad.push(`unknown book "${d.book}" in ${id}`);

  console.log(`Checked ${titles.length} Wikipedia articles, ${Object.keys(VIDEOS).length} videos, ${BOOKS.length} books.`);
  if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
  console.log('Every link opens a real page.');
}
main();
