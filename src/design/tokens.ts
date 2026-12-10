// "Monochrome Luxe" design tokens. Change a value here and the whole app follows.

export type AccentKey = 'gold' | 'glacier' | 'sage' | 'rosewood' | 'platinum';

export const ACCENTS: Record<AccentKey, { name: string; dark: string; light: string }> = {
  gold: { name: 'Champagne Gold', dark: '#C8A97E', light: '#A88A5E' },
  glacier: { name: 'Glacier', dark: '#8FB3C9', light: '#5F8AA6' },
  sage: { name: 'Sage', dark: '#8FA88B', light: '#62805E' },
  rosewood: { name: 'Rosewood', dark: '#B9868A', light: '#94606A' },
  platinum: { name: 'Platinum', dark: '#BFC3C8', light: '#6F747B' },
};

const darkBase = {
  mode: 'dark' as 'dark' | 'light',
  bg: '#0B0B0C',
  surface: '#141416',
  raised: '#1C1C1F',
  line: '#2A2A2E',
  text: '#F2F0EC',
  muted: '#8E8C88',
  faint: '#5C5B58',
  onAccent: '#0B0B0C',
  scrim: 'rgba(0,0,0,0.55)',
  empty: '#1C1C1F',
};

const lightBase: typeof darkBase = {
  mode: 'light',
  bg: '#F7F5F2',
  surface: '#FFFFFF',
  raised: '#EFECE7',
  line: '#E2DED7',
  text: '#121212',
  muted: '#6E6B66',
  faint: '#A9A59E',
  onAccent: '#FFFFFF',
  scrim: 'rgba(18,18,18,0.35)',
  empty: '#EBE8E3',
};

export type Theme = typeof darkBase & { accent: string; accentSoft: string };

function hexToRgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function makeTheme(mode: 'dark' | 'light', accent: AccentKey): Theme {
  const base = mode === 'dark' ? darkBase : lightBase;
  const a = ACCENTS[accent][mode];
  return { ...base, accent: a, accentSoft: hexToRgba(a, mode === 'dark' ? 0.14 : 0.12) };
}

export const alpha = hexToRgba;

export const radius = { sm: 10, md: 16, lg: 22, xl: 28 };
export const space = (n: number) => n * 4;

export const fonts = {
  serif: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_400Regular_Italic',
  serifMedium: 'Fraunces_500Medium',
  serifSemi: 'Fraunces_600SemiBold',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};
