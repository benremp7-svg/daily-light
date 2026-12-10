import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Subtle, varied haptic patterns. All no-ops on web.
const ok = Platform.OS !== 'web';
const safe = (p: Promise<unknown>) => p.catch(() => {});

export const haptic = {
  tap: () => ok && safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  soft: () => ok && safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  select: () => ok && safe(Haptics.selectionAsync()),
  success: () => ok && safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warn: () => ok && safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
  /** Breathing phases: a rising double tap for inhale, a single soft tap for hold/exhale. */
  inhale: () => {
    if (!ok) return;
    safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft));
    setTimeout(() => safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)), 120);
  },
  hold: () => ok && safe(Haptics.selectionAsync()),
  exhale: () => ok && safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
};
