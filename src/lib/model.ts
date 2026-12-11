import type { EmotionKey } from '../content/emotions';

export type ThemePref = 'system' | 'light' | 'dark';
export type FaithLevel = 'verse' | 'reflection' | 'deeper';
export type GoalPref = 'mix' | 'small' | 'big';

export type Settings = {
  name: string;
  onboarded: boolean;
  wakeHour: number; wakeMinute: number; // morning brief notification
  eveningEnabled: boolean; bedHour: number; bedMinute: number; // evening check-in
  noonNudge: boolean;
  weeklyReview: boolean;
  missYou: boolean;
  theme: ThemePref;
  faithLevel: FaithLevel;
  interests: string[];
  goalPref: GoalPref;
  appLock: boolean;
  gameDayChecklist: string[];
  // Daily Growth
  growthEnabled: boolean;
  conceptInMorning: boolean;
  readingReminder: boolean; readingHour: number; readingMinute: number;
  streakFreeze: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  onboarded: false,
  wakeHour: 6, wakeMinute: 0,
  eveningEnabled: true, bedHour: 21, bedMinute: 0,
  noonNudge: false,
  weeklyReview: true,
  missYou: true,
  theme: 'dark',
  faithLevel: 'verse',
  interests: ['hockey', 'golf', 'school', 'friends'],
  goalPref: 'mix',
  appLock: false,
  gameDayChecklist: ['Water bottle filled', 'Gear packed the night before', 'Ate a real meal 3 hours before', '3-breath reset done', 'One word for how I want to play'],
  growthEnabled: true,
  conceptInMorning: true,
  readingReminder: false, readingHour: 20, readingMinute: 0,
  streakFreeze: true,
};

export type Entry = {
  primary: EmotionKey;
  secondary?: EmotionKey;
  intensity: number; // 0 (a little) … 1 (a lot)
  energy?: 'low' | 'medium' | 'high';
  sleep?: number; // hours last night
  words: string[];
  factors: string[];
  gratitude: string;
  note: string;
  savedAt: string;
};

export type DayRecord = {
  date: string;
  verseId: number;
  goalId: number;
  shownGoalIds: number[];
  swapsUsed: number;
  goalDone: boolean;
  noonReminder: boolean;
  morningMood?: number; // 1..5
  briefSeen: boolean;
  checkInAnswer: string;
  gameDay: boolean;
  checklistDone?: number[];
  entry?: Entry;
};

export type JournalEntry = { id: string; date: string; createdAt: string; updatedAt: string; body: string; mood?: EmotionKey; prompt?: string; tag?: 'growth' };
export type Gratitude = { id: string; date: string; createdAt: string; text: string };
export type Letter = { id: string; createdAt: string; unlockDate: string; body: string; openedAt?: string };
export type Prayer = { id: string; createdAt: string; text: string; status: 'waiting' | 'answered'; answeredAt?: string; answerNote?: string };
export type Milestone = { id: string; text: string; done: boolean };
export type PersonalGoal = {
  id: string; title: string; why: string; targetDate?: string; createdAt: string;
  milestones: Milestone[]; checkins: { date: string; note: string }[]; archived?: boolean;
};
export type ConfidenceItem = { id: string; date: string; kind: 'play' | 'compliment' | 'win'; text: string };
export type PostGame = { id: string; date: string; well: string; work: string; letGo: string };
export type SavedVerse = { id: string; verseId: number; savedAt: string };

// ── Daily Growth ──
export type ConceptStatus = 'seen' | 'got' | 'review';
/** Keyed by concept id. */
export type ConceptProgress = {
  id: string; firstSeen: string; status: ConceptStatus;
  stage: number; // review step: 0 → 3 days, 1 → 7 days, 2+ → 14 days
  due?: string; // next review date while status is 'review'
  gotAt?: string;
  explain?: string; // "in my own words"
};
/** One record per date. */
export type GrowthDay = {
  date: string;
  conceptId: string;
  read?: boolean; pages?: number; bookId?: string;
  wordGoal?: number; // goal in effect when words were written that day
  explained?: 'told' | 'wrote';
  learned?: string; // evening check-in answer
};
export type BookStatus = 'not-started' | 'reading' | 'finished';
export type Book = {
  id: string; title: string; author: string; url?: string; totalPages?: number; currentPage: number;
  status: BookStatus; addedAt: string; startedAt?: string; finishedAt?: string; rating?: number; learned?: string;
  topic?: string; why?: string; // set for books from the built-in reading list
};
export type VideoLink = { id: string; name: string; url: string; addedAt: string };
export type PersonLog = { id: string; date: string; who: string; what: string };

/** Collections stored as their own SQLite tables. */
export type Collections = {
  days: Record<string, DayRecord>;
  journal: Record<string, JournalEntry>;
  gratitude: Record<string, Gratitude>;
  letters: Record<string, Letter>;
  prayers: Record<string, Prayer>;
  goals: Record<string, PersonalGoal>;
  confidence: Record<string, ConfidenceItem>;
  postgame: Record<string, PostGame>;
  saved: Record<string, SavedVerse>;
  concepts: Record<string, ConceptProgress>;
  growthDays: Record<string, GrowthDay>;
  books: Record<string, Book>;
  videos: Record<string, VideoLink>;
  people: Record<string, PersonLog>;
};
export type CollectionName = keyof Collections;
export const COLLECTIONS: CollectionName[] = ['days', 'journal', 'gratitude', 'letters', 'prayers', 'goals', 'confidence', 'postgame', 'saved', 'concepts', 'growthDays', 'books', 'videos', 'people'];

/** Small key/value extras. */
export type Extras = {
  customWords: string[];
  careDismissedOn?: string;
  plans: Record<string, { startedAt: string; done: number[] }>;
  challenges: Record<string, { challengeId: number; doneDays: string[]; skipped?: boolean }>;
  earned: Record<string, string>; // milestone badge id -> date earned
  lastOpen?: string;
  breatheCount?: number;
  weeklySeen?: string;
  monthlySeen?: string;
  growth?: GrowthExtras;
};

export type GrowthExtras = {
  wordGoal: number;
  goalSince: string; // date the current word goal started (level-up counts from here)
  levelDismissed?: number; // goal level whose level-up offer was declined
  math: { date: string; conceptId: string; score: number }[];
  bookGoal: number; // books per year
  booksSeeded?: boolean;
  booksVersion?: number; // built-in reading list version already added (see src/content/books.ts)
};
export const DEFAULT_GROWTH: GrowthExtras = { wordGoal: 200, goalSince: '2000-01-01', math: [], bookGoal: 12 };

export const DEFAULT_EXTRAS: Extras = { customWords: [], plans: {}, challenges: {}, earned: {} };

export type AppState = Collections & { settings: Settings; extras: Extras };

export const emptyCollections = (): Collections => ({
  days: {}, journal: {}, gratitude: {}, letters: {}, prayers: {}, goals: {}, confidence: {}, postgame: {}, saved: {},
  concepts: {}, growthDays: {}, books: {}, videos: {}, people: {},
});

export const emptyState = (): AppState => ({ ...emptyCollections(), settings: { ...DEFAULT_SETTINGS }, extras: { ...DEFAULT_EXTRAS } });

export const MAX_SWAPS = 2;

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
