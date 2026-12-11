export type TopicKey = 'math' | 'philosophy' | 'persuasion' | 'neuro' | 'civics' | 'tech' | 'fun' | 'logic';

export type Concept = {
  id: string;
  topic: TopicKey;
  name: string;
  idea: string; // 2–3 plain-English sentences
  example: string; // everyday life
  tryIt: string; // one small challenge
  deeper: string; // one more paragraph
  related: string; // something to look up next
  steps?: string[]; // magic tricks, memory tricks, worked methods
  drill?: DrillKind; // mental-math practice generator
  checks?: [string, number][]; // math examples, verified by the tests: [expression, answer]
};

/** The "go deeper" layer for every concept. Lives in ./deep/<topic>.ts. */
export type Deep = {
  explain: string; // a longer, plain-language explanation
  mistake: string; // the most common mistake
  practice: { q: string; a: string; check?: [string, number] }; // math answers are verified by the tests
  connects: { id: string; why: string }; // how it links to another concept (id must exist)
  wiki: string[]; // Wikipedia article titles, checked by scripts/check-links.mjs
  video?: string; // Crash Course episode, "series:number" (see scripts/check-links.mjs)
  book: string; // a key in src/content/books.ts
};

export type ResourceLink = { kind: 'video' | 'article' | 'book'; label: string; source: string; url: string };

export type DrillKind =
  | 'x11' | 'sq5' | 'pct10' | 'tip' | 'split' | 'doublehalf' | 'x5' | 'x9' | 'x25' | 'sub100' | 'addleft' | 'x4'
  | 'div5' | 'near50' | 'x12' | 'x15' | 'pctswap' | 'round' | 'sq' | 'diffsq' | 'x99' | 'casting9' | 'x101'
  | 'pct' | 'x50' | 'div25' | 'teen';

export const TOPICS: Record<TopicKey, { label: string; day: string }> = {
  math: { label: 'Mental Math', day: 'Monday' },
  philosophy: { label: 'Philosophy', day: 'Tuesday' },
  persuasion: { label: 'Persuasion', day: 'Wednesday' },
  neuro: { label: 'Neuroscience', day: 'Thursday' },
  civics: { label: 'Government & Economics', day: 'Friday' },
  tech: { label: 'Tech & AI', day: 'Saturday' },
  fun: { label: 'Fun Skill', day: 'Saturday' },
  logic: { label: 'Arguing & Logic', day: 'Sunday' },
};

export const TOPIC_ORDER: TopicKey[] = ['math', 'philosophy', 'persuasion', 'neuro', 'civics', 'tech', 'fun', 'logic'];
