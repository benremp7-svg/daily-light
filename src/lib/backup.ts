import { AppState, COLLECTIONS, DEFAULT_EXTRAS, DEFAULT_SETTINGS, emptyCollections } from './model';
import { EMOTION_MAP } from '../content/emotions';
import { goalById, verseById } from '../content/pick';
import { longDate } from './date';

export const BACKUP_KIND = 'daily-light-backup';

export function toBackup(s: AppState) {
  return JSON.stringify({ kind: BACKUP_KIND, version: 2, exportedAt: new Date().toISOString(), data: s }, null, 1);
}

/** Validates a backup file and returns a full AppState, or throws a friendly error. */
export function fromBackup(text: string): AppState {
  let j: any;
  try { j = JSON.parse(text); } catch { throw new Error("That file isn't a Daily Light backup."); }
  const d = j?.kind === BACKUP_KIND ? j.data : j?.days && j?.settings ? j : null;
  if (!d || typeof d !== 'object' || typeof d.days !== 'object') throw new Error("That file isn't a Daily Light backup.");
  const out: AppState = { ...emptyCollections(), settings: { ...DEFAULT_SETTINGS, ...(d.settings ?? {}) }, extras: { ...DEFAULT_EXTRAS, ...(d.extras ?? {}) } };
  for (const c of COLLECTIONS) {
    const v = d[c];
    if (v && typeof v === 'object' && !Array.isArray(v)) (out as any)[c] = v;
  }
  for (const [k, day] of Object.entries(out.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || typeof (day as any).goalId !== 'number') delete out.days[k];
    else if ((day as any).entry && !(EMOTION_MAP as any)[(day as any).entry.primary]) delete (day as any).entry;
  }
  out.settings.onboarded = true;
  return out;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** A readable, printable journal. */
export function toHtml(s: AppState) {
  const days = Object.values(s.days).sort((a, b) => b.date.localeCompare(a.date));
  const rows = days.map((d) => {
    const e = d.entry;
    const pages = Object.values(s.journal).filter((j) => j.date === d.date);
    return `<section>
      <h2>${esc(longDate(d.date))}${e ? ` <span style="color:${EMOTION_MAP[e.primary].color}">● ${EMOTION_MAP[e.primary].label}</span>` : ''}</h2>
      <p class="m">Goal: ${esc(goalById(d.goalId).text)} ${d.goalDone ? '✓' : ''}</p>
      ${e?.words.length ? `<p class="m">${esc(e.words.join(' · '))}</p>` : ''}
      ${e?.gratitude ? `<p><i>Good thing:</i> ${esc(e.gratitude)}</p>` : ''}
      ${e?.note ? `<p>${esc(e.note)}</p>` : ''}
      ${d.checkInAnswer ? `<p><i>${esc(verseById(d.verseId).checkInQuestion)}</i> ${esc(d.checkInAnswer)}</p>` : ''}
      ${pages.map((j) => `<p class="j">${esc(j.body).replace(/\n/g, '<br>')}</p>`).join('')}
    </section>`;
  }).join('');
  const grat = Object.values(s.gratitude).map((g) => `<li>${esc(g.text)} <span class="m">${g.date}</span></li>`).join('');
  return `<html><head><meta charset="utf-8"><style>
    body{font-family:Georgia,serif;color:#121212;padding:36px;max-width:720px;margin:auto}
    h1{font-weight:400;font-size:32px;margin:0 0 4px} h2{font-weight:400;font-size:19px;margin:26px 0 6px;border-top:1px solid #E2DED7;padding-top:16px}
    .m{color:#6E6B66;font-family:-apple-system,Helvetica,sans-serif;font-size:12px} p{line-height:1.5;margin:6px 0} .j{border-left:2px solid #A88A5E;padding-left:10px}
  </style></head><body>
  <h1>Daily Light</h1><p class="m">${s.settings.name ? esc(s.settings.name) + ' · ' : ''}Exported ${new Date().toLocaleDateString()}</p>
  ${rows}${grat ? `<h2>Gratitude wall</h2><ul>${grat}</ul>` : ''}
  </body></html>`;
}
