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

export type DrillKind =
  | 'x11' | 'sq5' | 'pct10' | 'tip' | 'split' | 'doublehalf' | 'x5' | 'x9' | 'x25' | 'sub100' | 'addleft' | 'x4'
  | 'div5' | 'near50' | 'x12' | 'x15' | 'pctswap' | 'round' | 'sq' | 'diffsq' | 'x99' | 'casting9' | 'x101'
  | 'pct' | 'x50' | 'div25' | 'teen';

export const TOPICS: Record<TopicKey, { label: string; day: string; crashCourse?: string }> = {
  math: { label: 'Mental Math', day: 'Monday' },
  philosophy: { label: 'Philosophy', day: 'Tuesday', crashCourse: 'philosophy' },
  persuasion: { label: 'Persuasion', day: 'Wednesday', crashCourse: 'psychology' },
  neuro: { label: 'Neuroscience', day: 'Thursday', crashCourse: 'psychology' },
  civics: { label: 'Government & Economics', day: 'Friday', crashCourse: 'government' },
  tech: { label: 'Tech & AI', day: 'Saturday' },
  fun: { label: 'Fun Skill', day: 'Saturday' },
  logic: { label: 'Arguing & Logic', day: 'Sunday' },
};

export const TOPIC_ORDER: TopicKey[] = ['math', 'philosophy', 'persuasion', 'neuro', 'civics', 'tech', 'fun', 'logic'];
