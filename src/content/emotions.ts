export type EmotionKey =
  | 'happy' | 'excited' | 'proud' | 'grateful' | 'calm' | 'okay' | 'tired'
  | 'bored' | 'sad' | 'lonely' | 'anxious' | 'stressed' | 'angry';

export type Emotion = {
  key: EmotionKey;
  label: string;
  color: string;
  /** Rough pleasantness, used only for charts and patterns (-2 … 2). Never shown as a score. */
  valence: number;
  closing: string;
};

export const EMOTIONS: Emotion[] = [
  { key: 'happy', label: 'Happy', color: '#E9C46A', valence: 2, closing: 'Love that. Hold on to it.' },
  { key: 'excited', label: 'Excited', color: '#E07A5F', valence: 2, closing: 'That energy is a gift. Enjoy it.' },
  { key: 'proud', label: 'Proud', color: '#D4A373', valence: 2, closing: 'You earned that. Let yourself feel it.' },
  { key: 'grateful', label: 'Grateful', color: '#52B788', valence: 2, closing: 'Noticing the good is a superpower.' },
  { key: 'calm', label: 'Calm', color: '#4FB0AE', valence: 1.5, closing: 'A calm day is a good day. Rest easy.' },
  { key: 'okay', label: 'Okay', color: '#9A9A9A', valence: 0, closing: 'Okay is allowed. Not every day has to be big.' },
  { key: 'tired', label: 'Tired', color: '#9D8DF1', valence: -0.5, closing: 'You gave today what you had. Get some sleep.' },
  { key: 'bored', label: 'Bored', color: '#7D8597', valence: -0.5, closing: 'Slow days count too. Tomorrow might surprise you.' },
  { key: 'sad', label: 'Sad', color: '#4A7FC1', valence: -1.5, closing: "Rough days count too. Tomorrow's a new page." },
  { key: 'lonely', label: 'Lonely', color: '#5E60CE', valence: -1.5, closing: "Feeling alone doesn't mean you are. Reach out to one person tomorrow." },
  { key: 'anxious', label: 'Anxious', color: '#9B5DE5', valence: -1.5, closing: 'Breathe slow. You got through today, and that counts.' },
  { key: 'stressed', label: 'Stressed', color: '#D65780', valence: -1.5, closing: "That's a lot to carry. Set some of it down tonight." },
  { key: 'angry', label: 'Angry', color: '#C9363E', valence: -2, closing: "It's okay to be mad. You made it through." },
];

export const EMOTION_MAP = Object.fromEntries(EMOTIONS.map((e) => [e.key, e])) as Record<EmotionKey, Emotion>;
export const HEAVY: EmotionKey[] = ['sad', 'lonely', 'anxious', 'stressed', 'angry'];

/** Morning mood: one tap, five faces. */
export const MORNING_MOODS = [
  { value: 1, label: 'Rough', emotion: 'sad' as EmotionKey, valence: -1.5 },
  { value: 2, label: 'Slow', emotion: 'tired' as EmotionKey, valence: -0.5 },
  { value: 3, label: 'Okay', emotion: 'okay' as EmotionKey, valence: 0 },
  { value: 4, label: 'Good', emotion: 'calm' as EmotionKey, valence: 1.5 },
  { value: 5, label: 'Great', emotion: 'happy' as EmotionKey, valence: 2 },
];

export const FACTORS = ['school', 'friends', 'family', 'sports', 'sleep', 'health', 'social media', 'faith', 'alone time', 'weather', 'other'];

export const WORD_GROUPS: { label: string; words: string[] }[] = [
  { label: 'Good', words: ['fun', 'peaceful', 'productive', 'loved', 'confident', 'hopeful', 'energized', 'funny', 'chill', 'brave', 'focused', 'thankful', 'proud', 'free'] },
  { label: 'Hard', words: ['overwhelmed', 'frustrated', 'left out', 'nervous', 'drained', 'annoyed', 'embarrassed', 'hurt', 'worried', 'unmotivated', 'jealous', 'confused', 'pressured', 'sore'] },
  { label: 'In between', words: ['busy', 'quiet', 'normal', 'long', 'weird', 'slow', 'random', 'different', 'restless', 'okay-ish', 'distracted'] },
  { label: 'People & places', words: ['friends', 'family', 'school', 'hockey', 'game day', 'practice', 'golf', 'team', 'alone time', 'outside', 'phone', 'church', 'food', 'music', 'rink'] },
];
