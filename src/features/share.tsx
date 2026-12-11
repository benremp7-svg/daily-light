import React, { forwardRef } from 'react';
import { Platform, Text, View } from 'react-native';
import { notify } from '../lib/dialog';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../design/tokens';
import type { Verse } from '../content/pick';

export const SHARE_W = 360;
const INK_SOFT = '#BDBDBD'; // the card is always black, so its highlight is always light gray
export const SHARE_H = 640;

/**
 * Captures any view at story size (1080×1920) and opens the share sheet.
 * The website can't capture images, so there it shares `webText` instead (or copies it if sharing isn't available).
 */
export async function shareView(ref: React.RefObject<any>, title = 'Share', storySize = true, webText?: string) {
  if (Platform.OS === 'web') return shareText(title, webText ?? '');
  try {
    if (!(await Sharing.isAvailableAsync())) { notify('Sharing isn\'t available on this device.'); return; }
    const uri = await captureRef(ref, storySize ? { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile' } : { format: 'png', quality: 1, result: 'tmpfile' });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: title, UTI: 'public.png' });
  } catch {
    notify("Couldn't make the image", 'Please try again.');
  }
}

/** Website: the browser's share menu if there is one, otherwise copy to the clipboard. */
export async function shareText(title: string, text: string) {
  if (!text) return;
  const nav: any = globalThis.navigator;
  try {
    if (nav?.share) { await nav.share({ title, text }); return; }
    await nav?.clipboard?.writeText(text);
    notify('Copied', 'Paste it wherever you like.');
  } catch (e: any) {
    if (e?.name !== 'AbortError') notify("Couldn't share", 'Please try again.');
  }
}

/** A black, editorial 9:16 verse card in black, white and gray. */
export const VerseShareCard = forwardRef<any, { verse: Verse; accent?: string; dateLabel: string }>(({ verse, dateLabel }, ref) => {
  const long = verse.text.length > 200;
  return (
    <View ref={ref} collapsable={false} style={{ width: SHARE_W, height: SHARE_H, backgroundColor: '#0B0B0B', padding: 36, justifyContent: 'space-between' }}>
      <Svg width={34} height={34} viewBox="0 0 48 48">
        <Path d="M6 32h36M14 32a10 10 0 0 1 20 0M24 10v8" stroke={INK_SOFT} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </Svg>
      <View>
        <Text style={{ color: '#F2F2F2', fontFamily: fonts.serif, fontSize: long ? 22 : 27, lineHeight: long ? 31 : 37, letterSpacing: -0.3 }}>
          {verse.text}
        </Text>
        <Text style={{ color: INK_SOFT, fontFamily: fonts.semibold, fontSize: 11.5, letterSpacing: 2, marginTop: 24, textTransform: 'uppercase' }}>
          {verse.reference}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: '#8E8E8E', fontFamily: fonts.semibold, fontSize: 10.5, letterSpacing: 1.6, textTransform: 'uppercase' }}>{dateLabel}</Text>
        <Text style={{ color: '#5C5C5C', fontFamily: fonts.body, fontSize: 10 }}>World English Bible</Text>
      </View>
    </View>
  );
});

/** Wraps a share card off-screen so it can be captured. */
export function OffscreenShare({ children }: { children: React.ReactNode }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: -SHARE_W * 4, top: 0, width: SHARE_W, height: SHARE_H }}>
      {children}
    </View>
  );
}
