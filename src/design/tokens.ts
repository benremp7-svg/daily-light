// "Monochrome" design tokens: black, white and grays only. Change a value here and the whole app follows.
// There's no color anywhere in the app. Things that used to be told apart by color now use
// gray shades plus labels, faces or shapes.

const darkBase = {
  mode: 'dark' as 'dark' | 'light',
  bg: '#0B0B0B',
  surface: '#141414',
  raised: '#1C1C1C',
  line: '#2A2A2A',
  text: '#F2F2F2',
  muted: '#8E8E8E',
  faint: '#5E5E5E',
  accent: '#EDEDED', // emphasis: buttons, rings, progress bars
  onAccent: '#0B0B0B',
  scrim: 'rgba(0,0,0,0.55)',
  empty: '#1C1C1C',
};

const lightBase: typeof darkBase = {
  mode: 'light',
  bg: '#F5F5F5',
  surface: '#FFFFFF',
  raised: '#EDEDED',
  line: '#DEDEDE',
  text: '#121212',
  muted: '#6B6B6B',
  faint: '#A6A6A6',
  accent: '#1A1A1A',
  onAccent: '#FFFFFF',
  scrim: 'rgba(18,18,18,0.35)',
  empty: '#E8E8E8',
};

export type Theme = typeof darkBase & { accentSoft: string };

function hexToRgba(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function makeTheme(mode: 'dark' | 'light'): Theme {
  const base = mode === 'dark' ? darkBase : lightBase;
  return { ...base, accentSoft: hexToRgba(base.accent, mode === 'dark' ? 0.08 : 0.06) };
}

/** Gray for a feeling's pleasantness (-2 … 2): lighter = lighter mood. Always shown with a face or a label too. */
export function moodGray(valence: number) {
  const v = Math.max(-2, Math.min(2, valence));
  const level = Math.round(0x5A + ((v + 2) / 4) * (0xE6 - 0x5A));
  const h = level.toString(16).padStart(2, '0');
  return `#${h}${h}${h}`;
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
