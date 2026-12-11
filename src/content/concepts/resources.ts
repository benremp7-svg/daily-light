import type { ResourceLink } from './types';
import { DEEP } from './deep';
import { VIDEOS } from './videos';
import { bookByKey } from '../books';

const SERIES: Record<string, string> = {
  philosophy: 'Crash Course Philosophy', psychology: 'Crash Course Psychology', economics: 'Crash Course Economics',
  government: 'Crash Course Government', compsci: 'Crash Course Computer Science', ai: 'Crash Course AI',
  statistics: 'Crash Course Statistics', navdigital: 'Crash Course Navigating Digital Info', scithink: 'Crash Course Scientific Thinking',
};

export const wikiUrl = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_')).replace(/%2C/g, ',')}`;
export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** 2–3 links (a Crash Course episode when there is a good one, plus Wikipedia) and a book, for one concept. */
export function resourcesFor(conceptId: string): ResourceLink[] {
  const d = DEEP[conceptId];
  if (!d) return [];
  const out: ResourceLink[] = [];
  const v = d.video ? VIDEOS[d.video] : undefined;
  if (v) out.push({ kind: 'video', label: v.title, source: SERIES[d.video!.split(':')[0]] ?? 'Crash Course', url: videoUrl(v.id) });
  d.wiki.forEach((w) => out.push({ kind: 'article', label: w, source: 'Wikipedia', url: wikiUrl(w) }));
  const bk = bookByKey(d.book);
  if (bk) out.push({ kind: 'book', label: bk.title, source: bk.author, url: bk.url });
  return out;
}
