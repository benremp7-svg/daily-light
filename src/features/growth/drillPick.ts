import { conceptById as byId } from '../../content/concepts';
import { DRILL_CONCEPTS } from '../../lib/growth';

/** Only concepts that have a drill can be practiced. */
export const conceptById = (id: string) => { const c = byId(id); return c?.drill ? c : undefined; };
export const DRILL_CONCEPTS_FALLBACK = DRILL_CONCEPTS[0];
