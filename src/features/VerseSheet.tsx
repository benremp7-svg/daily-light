import React, { forwardRef, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Sheet, SheetHandle } from '../design/Sheet';
import { Body, Button, Divider, Kicker, Muted, Press, useTheme } from '../design/ui';
import { HeartIcon, ShareIcon } from '../design/Icons';
import { fonts } from '../design/tokens';
import { useStore } from '../lib/store';
import { Verse, yahwehNote } from '../content/pick';
import { newId } from '../lib/model';
import { OffscreenShare, shareView, VerseShareCard } from './share';
import { prettyDate } from '../lib/date';
import { haptic } from '../design/haptics';

export function useSaved(verseId: number) {
  const { state, put, remove } = useStore();
  const entry = Object.values(state.saved).find((s) => s.verseId === verseId);
  const toggle = () => {
    haptic.soft();
    if (entry) remove('saved', entry.id);
    else { const id = newId(); put('saved', { id, verseId, savedAt: new Date().toISOString() }); }
  };
  return { saved: !!entry, toggle };
}

/** The full verse: text, plain meaning, surrounding context, save, share and memorize. */
export const VerseSheet = forwardRef<SheetHandle, { verse: Verse }>(({ verse }, ref) => {
  const t = useTheme();
  const router = useRouter();
  const { state, today } = useStore();
  const [context, setContext] = useState(false);
  const { saved, toggle } = useSaved(verse.id);
  const shareRef = useRef<any>(null);
  const showThought = state.settings.faithLevel !== 'verse';
  const yw = yahwehNote(verse.text + verse.before + verse.after);

  return (
    <Sheet ref={ref} snapPoints={['82%']} onClose={() => setContext(false)}>
      <Kicker style={{ color: t.accent }}>{verse.reference}</Kicker>
      {context && !!verse.before && <Body style={{ color: t.faint, fontFamily: fonts.serif, fontSize: 17, lineHeight: 27 }}>{verse.before}</Body>}
      <Text style={{ fontFamily: fonts.serif, fontSize: 25, lineHeight: 36, color: t.text, letterSpacing: -0.2 }}>{verse.text}</Text>
      {context && !!verse.after && <Body style={{ color: t.faint, fontFamily: fonts.serif, fontSize: 17, lineHeight: 27 }}>{verse.after}</Body>}
      {(verse.before || verse.after) && (
        <Press onPress={() => setContext(!context)} style={{ alignSelf: 'flex-start' }} accessibilityRole="button">
          <Text style={{ fontFamily: fonts.medium, color: t.accent, fontSize: 14 }}>{context ? 'Show less' : 'See more (verses around it)'}</Text>
        </Press>
      )}
      <Divider style={{ marginVertical: 4 }} />
      <Body><Text style={{ fontFamily: fonts.semibold }}>In other words: </Text>{verse.plainMeaning}</Body>
      {yw && <Muted style={{ fontSize: 12.5 }}>{yw}</Muted>}
      {showThought && (
        <View style={{ marginTop: 4 }}>
          <Kicker style={{ marginBottom: 6 }}>Something to wonder about</Kicker>
          <Body style={{ color: t.muted }}>{verse.faithThought}</Body>
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
        <Button small kind="secondary" title={saved ? 'Saved' : 'Save'} onPress={toggle} icon={<HeartIcon color={saved ? t.accent : t.text} size={17} filled={saved} />} />
        <Button small kind="secondary" title="Share" onPress={() => shareView(shareRef, 'Share this verse', true, `${verse.text}\n— ${verse.reference}`)} icon={<ShareIcon color={t.text} size={17} />} />
        <Button small kind="ghost" title="Memorize" onPress={() => { (ref as any)?.current?.close(); router.push({ pathname: '/memorize', params: { id: String(verse.id) } }); }} />
      </View>
      <Muted style={{ fontSize: 11.5, marginTop: 6 }}>World English Bible (public domain)</Muted>
      <OffscreenShare>
        <VerseShareCard ref={shareRef} verse={verse} accent={t.accent} dateLabel={prettyDate(today)} />
      </OffscreenShare>
    </Sheet>
  );
});
