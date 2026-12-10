import React, { forwardRef } from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../design/tokens';
import type { Verse } from '../content/pick';

export const SHARE_W = 360;
export const SHARE_H = 640;

/** Captures any view at story size (1080×1920) and opens the share sheet. */
export async function shareView(ref: React.RefObject<any>, title = 'Share', storySize = true) {
  try {
    if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing works on your phone', 'Open Daily Light in Expo Go to save or share images.');
      return;
    }
    const uri = await captureRef(ref, storySize ? { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile' } : { format: 'png', quality: 1, result: 'tmpfile' });
    await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: title, UTI: 'public.png' });
  } catch {
    Alert.alert("Couldn't make the image", 'Please try again.');
  }
}

/** A black, editorial 9:16 verse card in the current accent. */
export const VerseShareCard = forwardRef<any, { verse: Verse; accent: string; dateLabel: string }>(({ verse, accent, dateLabel }, ref) => {
  const long = verse.text.length > 200;
  return (
    <View ref={ref} collapsable={false} style={{ width: SHARE_W, height: SHARE_H, backgroundColor: '#0B0B0C', padding: 36, justifyContent: 'space-between' }}>
      <Svg width={34} height={34} viewBox="0 0 48 48">
        <Path d="M6 32h36M14 32a10 10 0 0 1 20 0M24 10v8" stroke={accent} strokeWidth={1.6} fill="none" strokeLinecap="round" />
      </Svg>
      <View>
        <Text style={{ color: '#F2F0EC', fontFamily: fonts.serif, fontSize: long ? 22 : 27, lineHeight: long ? 31 : 37, letterSpacing: -0.3 }}>
          {verse.text}
        </Text>
        <Text style={{ color: accent, fontFamily: fonts.semibold, fontSize: 11.5, letterSpacing: 2, marginTop: 24, textTransform: 'uppercase' }}>
          {verse.reference}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: '#8E8C88', fontFamily: fonts.semibold, fontSize: 10.5, letterSpacing: 1.6, textTransform: 'uppercase' }}>{dateLabel}</Text>
        <Text style={{ color: '#5C5B58', fontFamily: fonts.body, fontSize: 10 }}>World English Bible</Text>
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
