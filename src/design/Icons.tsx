import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { color: string; size?: number; filled?: boolean };
const s = (c: string, w = 1.6) => ({ stroke: c, strokeWidth: w, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
const I = ({ size = 22, children }: { size?: number; children: React.ReactNode }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">{children}</Svg>
);

/** App mark: a thin line of light rising over a horizon. */
export const Mark = ({ color, size = 28 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 48 48">
    <Path d="M6 32h36" {...s(color, 1.6)} />
    <Path d="M14 32a10 10 0 0 1 20 0" {...s(color, 1.6)} />
    <Path d="M24 10v8" {...s(color, 1.6)} />
  </Svg>
);

export const TodayIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M3 16h18" {...s(color)} /><Path d="M7 16a5 5 0 0 1 10 0" {...s(color)} /><Path d="M12 5v4M5.5 8.5l1.8 1.8M18.5 8.5l-1.8 1.8" {...s(color)} /></I>
);
export const JournalIcon = ({ color, size }: P) => (
  <I size={size}><Rect x={5} y={3.5} width={14} height={17} rx={2.5} {...s(color)} /><Path d="M9 8.5h6M9 12h6M9 15.5h3.5" {...s(color)} /></I>
);
export const InsightsIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M4 19V11M10 19V5M16 19v-6M20 19H3" {...s(color)} /></I>
);
export const GrowthIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M12 20v-8" {...s(color)} /><Path d="M12 12c0-3.5 2.5-6 6.5-6 0 3.8-2.6 6-6.5 6Z" {...s(color)} /><Path d="M12 14.5c0-2.8-2-4.8-5.5-4.8 0 3 2.1 4.8 5.5 4.8Z" {...s(color)} /></I>
);
export const FaithIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M12 3v18M7 8h10" {...s(color)} /></I>
);
export const YouIcon = ({ color, size }: P) => (
  <I size={size}><Circle cx={12} cy={8.5} r={3.6} {...s(color)} /><Path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2" {...s(color)} /></I>
);
export const HeartIcon = ({ color, size, filled }: P) => (
  <I size={size}><Path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4Z" {...s(color)} fill={filled ? color : 'none'} /></I>
);
export const ShareIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M12 15V4M8 8l4-4 4 4" {...s(color)} /><Path d="M6 12v6.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V12" {...s(color)} /></I>
);
export const SpeakerIcon = ({ color, size }: P) => (
  <I size={size}><Path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" {...s(color)} /><Path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" {...s(color)} /></I>
);
export const CheckIcon = ({ color, size = 20 }: P) => (
  <I size={size}><Path d="M5 12.5l4.5 4.5L19 7.5" {...s(color, 2.2)} /></I>
);
export const ChevronIcon = ({ color, size = 18, dir = 'right' }: P & { dir?: 'right' | 'left' | 'down' | 'up' }) => {
  const d = { right: 'M9 5l7 7-7 7', left: 'M15 5l-7 7 7 7', down: 'M5 9l7 7 7-7', up: 'M5 15l7-7 7 7' }[dir];
  return <I size={size}><Path d={d} {...s(color, 1.8)} /></I>;
};
export const PlusIcon = ({ color, size }: P) => (<I size={size}><Path d="M12 5v14M5 12h14" {...s(color, 1.8)} /></I>);
export const CloseIcon = ({ color, size }: P) => (<I size={size}><Path d="M6 6l12 12M18 6L6 18" {...s(color, 1.8)} /></I>);
export const SearchIcon = ({ color, size }: P) => (<I size={size}><Circle cx={11} cy={11} r={6} {...s(color)} /><Path d="M20 20l-4.5-4.5" {...s(color)} /></I>);
export const LockIcon = ({ color, size }: P) => (<I size={size}><Rect x={5} y={10.5} width={14} height={10} rx={2.5} {...s(color)} /><Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" {...s(color)} /></I>);
export const BreatheIcon = ({ color, size }: P) => (<I size={size}><Circle cx={12} cy={12} r={7.5} {...s(color)} /><Circle cx={12} cy={12} r={3.5} {...s(color)} /></I>);
export const LeafIcon = ({ color, size }: P) => (<I size={size}><Path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z" {...s(color)} /><Path d="M5 19l7-7" {...s(color)} /></I>);
export const PenIcon = ({ color, size }: P) => (<I size={size}><Path d="M15.5 5.5l3 3L8 19H5v-3z" {...s(color)} /></I>);
export const WaveIcon = ({ color, size }: P) => (<I size={size}><Path d="M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0" {...s(color)} /></I>);
export const BellIcon = ({ color, size }: P) => (<I size={size}><Path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" {...s(color)} /><Path d="M10 20.5a2.2 2.2 0 0 0 4 0" {...s(color)} /></I>);
export const PlayIcon = ({ color, size }: P) => (<I size={size}><Path d="M8 5.5v13l10.5-6.5z" {...s(color)} /></I>);
export const EnvelopeIcon = ({ color, size }: P) => (<I size={size}><Rect x={3.5} y={6} width={17} height={12} rx={2} {...s(color)} /><Path d="M4 7l8 6 8-6" {...s(color)} /></I>);
export const PuckIcon = ({ color, size }: P) => (<I size={size}><Path d="M4 10c0-1.7 3.6-3 8-3s8 1.3 8 3v4c0 1.7-3.6 3-8 3s-8-1.3-8-3z" {...s(color)} /><Path d="M4 10c0 1.7 3.6 3 8 3s8-1.3 8-3" {...s(color)} /></I>);
