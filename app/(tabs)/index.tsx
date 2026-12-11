import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming, ZoomIn,
} from 'react-native-reanimated';
import { useStore } from '../../src/lib/store';
import { goalById, mondayLine, noteForDate, verseForDate } from '../../src/content/pick';
import { MORNING_MOODS } from '../../src/content/emotions';
import { greeting, prettyDate } from '../../src/lib/date';
import { MAX_SWAPS, newId } from '../../src/lib/model';
import { needsCare, streakInfo } from '../../src/lib/stats';
import { Body, Button, Card, Display, Kicker, Muted, Press, Rise, Screen, Strong, useTheme } from '../../src/design/ui';
import { Ambience } from '../../src/design/Ambience';
import { EmotionFace } from '../../src/design/EmotionFace';
import {
  BellIcon, BreatheIcon, CheckIcon, HeartIcon, LeafIcon, PenIcon, PlayIcon, ShareIcon, SpeakerIcon, WaveIcon,
} from '../../src/design/Icons';
import { fonts } from '../../src/design/tokens';
import { haptic } from '../../src/design/haptics';
import { Sheet, SheetHandle } from '../../src/design/Sheet';
import { CareCard, Field } from '../../src/features/common';
import { useSaved, VerseSheet } from '../../src/features/VerseSheet';
import { GameDayCard } from '../../src/features/GameDay';
import { speak, stopSpeaking } from '../../src/lib/speech';
import { OffscreenShare, shareView, VerseShareCard } from '../../src/features/share';
import { MoodRow } from '../../src/features/MoodRow';
import { TodayGrowth } from '../../src/features/growth/TodayGrowth';

const SIZE = { small: 'Small', medium: 'Medium', big: 'Big' };

export default function Today() {
  const t = useTheme();
  const router = useRouter();
  const { state, today, getDay, updateDay, swapGoal, put } = useStore();
  const day = getDay(today);
  const s = state.settings;
  const goal = goalById(day.goalId);
  const verse = verseForDate(today);
  const note = noteForDate(today, s);
  const monday = mondayLine(today);
  const streak = streakInfo(state.days, today);
  const verseSheet = useRef<SheetHandle>(null);
  const gratSheet = useRef<SheetHandle>(null);
  const shareRef = useRef<any>(null);
  const [speaking, setSpeaking] = useState(false);
  const [answer, setAnswer] = useState(day.checkInAnswer);
  const [grat, setGrat] = useState('');
  const { saved, toggle } = useSaved(verse.id);

  // Open the morning brief automatically the first time the app opens each morning.
  useEffect(() => {
    if (s.onboarded && !day.briefSeen && new Date().getHours() < 14) router.push('/brief');
  }, [today, s.onboarded]);

  useEffect(() => setAnswer(getDay(today).checkInAnswer), [today]);
  useEffect(() => {
    if (answer === day.checkInAnswer) return;
    const id = setTimeout(() => updateDay(today, { checkInAnswer: answer }), 500);
    return () => clearTimeout(id);
  }, [answer]);
  useEffect(() => () => { stopSpeaking(); }, []);

  const readAloud = () => {
    if (speaking) { stopSpeaking(); setSpeaking(false); return; }
    setSpeaking(true);
    speak(`${note.text} ... Today's verse. ${verse.text}. ${verse.reference}.`, () => setSpeaking(false));
  };

  const name = s.name ? `, ${s.name}` : '';
  const swapsLeft = MAX_SWAPS - day.swapsUsed;

  return (
    <Screen backdrop={<Ambience />}>
      {/* Header */}
      <Rise i={0}>
        <View style={{ paddingHorizontal: 4, paddingTop: 6, paddingBottom: 6 }}>
          <Kicker>{prettyDate(today)}</Kicker>
          <Display style={{ marginTop: 8, fontSize: 36, lineHeight: 42 }}>{greeting()}{name}.</Display>
          <Press onPress={() => router.push('/brief')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, alignSelf: 'flex-start' }} accessibilityRole="button">
            <PlayIcon color={t.accent} size={15} />
            <Text style={{ fontFamily: fonts.medium, color: t.accent, fontSize: 13.5 }}>Morning brief</Text>
          </Press>
        </View>
      </Rise>

      {needsCare(state, today) && <Rise i={1}><CareCard /></Rise>}
      {day.gameDay && <Rise i={1}><GameDayCard /></Rise>}

      {/* 1. Goal — the biggest card */}
      <Rise i={1}>
        <GoalCard
          text={goal.text}
          size={SIZE[goal.size]}
          done={day.goalDone}
          swapsLeft={swapsLeft}
          noon={day.noonReminder}
          onDone={() => updateDay(today, { goalDone: !day.goalDone })}
          onSwap={() => swapGoal(today)}
          onNoon={() => { haptic.select(); updateDay(today, { noonReminder: !day.noonReminder }); }}
        />
      </Rise>

      {/* 2. Morning mood + evening prompt */}
      {s.growthEnabled && <TodayGrowth />}

      <Rise i={2}>
        <Card>
          {day.morningMood ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <EmotionFace emotion={MORNING_MOODS[day.morningMood - 1].emotion} size={40} />
              <View style={{ flex: 1 }}>
                <Kicker>This morning</Kicker>
                <Strong style={{ marginTop: 2 }}>Woke up feeling {MORNING_MOODS[day.morningMood - 1].label.toLowerCase()}</Strong>
              </View>
              <Press onPress={() => updateDay(today, { morningMood: undefined })} accessibilityLabel="Change morning mood">
                <Muted>Change</Muted>
              </Press>
            </View>
          ) : (
            <>
              <Kicker style={{ marginBottom: 12 }}>How are you waking up?</Kicker>
              <MoodRow onPick={(v) => updateDay(today, { morningMood: v })} />
            </>
          )}
          <View style={{ height: 1, backgroundColor: t.line, marginVertical: 14 }} />
          {day.entry ? (
            <Muted>Tonight's check-in: done ✓</Muted>
          ) : (
            <Press onPress={() => router.push('/checkin')} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} accessibilityRole="button">
              <Muted>Check in tonight. It takes about a minute.</Muted>
              <Text style={{ fontFamily: fonts.medium, color: t.accent }}>Open</Text>
            </Press>
          )}
        </Card>
      </Rise>

      {/* 3. Note */}
      <Rise i={3}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Kicker>A note for today</Kicker>
            <Press onPress={readAloud} accessibilityLabel={speaking ? 'Stop reading' : 'Read aloud'} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <SpeakerIcon color={speaking ? t.accent : t.muted} size={18} />
              <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: speaking ? t.accent : t.muted }}>{speaking ? 'Stop' : 'Read aloud'}</Text>
            </Press>
          </View>
          {monday && <Strong style={{ marginBottom: 8 }}>{monday}</Strong>}
          <Text style={{ fontFamily: fonts.serif, fontSize: 19, lineHeight: 29, color: t.text }}>{note.text}</Text>
        </Card>
      </Rise>

      {/* 4. Question */}
      <Rise i={4}>
        <Card>
          <Kicker style={{ marginBottom: 10 }}>Today's question</Kicker>
          <Text style={{ fontFamily: fonts.serifMedium, fontSize: 19, lineHeight: 26, color: t.text }}>{verse.checkInQuestion}</Text>
          <Field value={answer} onChangeText={setAnswer} placeholder="Jot a thought (optional)…" multiline style={{ marginTop: 14, minHeight: 72 }} accessibilityLabel="Your answer" />
          <Muted style={{ fontSize: 12, marginTop: 6 }}>{answer ? 'Saved.' : 'Saves automatically.'}</Muted>
        </Card>
      </Rise>

      {/* 5. Quick actions */}
      <Rise i={5}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Quick label="Breathe" icon={<BreatheIcon color={t.text} />} onPress={() => router.push('/breathe')} />
          <Quick label="Gratitude" icon={<LeafIcon color={t.text} />} onPress={() => gratSheet.current?.open()} />
          <Quick label="Journal" icon={<PenIcon color={t.text} />} onPress={() => router.push('/write')} />
          <Quick label="A moment" icon={<WaveIcon color={t.text} />} onPress={() => router.push('/moment')} />
        </View>
      </Rise>

      {/* 6. Verse — compact */}
      <Rise i={6}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Kicker>{verse.reference}</Kicker>
            <View style={{ flexDirection: 'row', gap: 14 }}>
              <Press onPress={toggle} accessibilityLabel={saved ? 'Remove from saved' : 'Save verse'} hitSlop={10}>
                <HeartIcon color={saved ? t.accent : t.muted} size={19} filled={saved} />
              </Press>
              <Press onPress={() => shareView(shareRef, 'Share this verse', true, `${verse.text}\n— ${verse.reference}`)} accessibilityLabel="Share verse" hitSlop={10}>
                <ShareIcon color={t.muted} size={19} />
              </Press>
            </View>
          </View>
          <Press onPress={() => verseSheet.current?.open()} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={`${verse.reference}. ${verse.text}`} accessibilityHint="Opens the full verse">
            <Text numberOfLines={3} style={{ fontFamily: fonts.serif, fontSize: 18, lineHeight: 27, color: t.text, marginTop: 10 }}>{verse.text}</Text>
            <Muted style={{ marginTop: 8, fontSize: 13 }}>Tap to read more</Muted>
          </Press>
        </Card>
      </Rise>

      {/* 7. Streak */}
      <Rise i={7}>
        <Muted style={{ textAlign: 'center', marginTop: 6 }}>
          {streak.welcomeBack ? 'Welcome back. Glad you’re here.' : streak.shown > 0 ? `${streak.shown} ${streak.shown === 1 ? 'day' : 'days'} showing up` : 'Day one. Glad you’re here.'}
        </Muted>
      </Rise>

      <VerseSheet ref={verseSheet} verse={verse} />
      <Sheet ref={gratSheet}>
        <Kicker>Gratitude</Kicker>
        <Display style={{ fontSize: 26 }}>One good thing.</Display>
        <Field value={grat} onChangeText={setGrat} placeholder="Something small counts…" autoFocus={false} multiline />
        <Button
          title="Add to my wall"
          disabled={!grat.trim()}
          onPress={() => {
            const id = newId();
            put('gratitude', { id, date: today, createdAt: new Date().toISOString(), text: grat.trim() });
            haptic.success();
            setGrat('');
            gratSheet.current?.close();
          }}
        />
      </Sheet>
      <OffscreenShare><VerseShareCard ref={shareRef} verse={verse} accent={t.accent} dateLabel={prettyDate(today)} /></OffscreenShare>
    </Screen>
  );
}

function Quick({ label, icon, onPress }: { label: string; icon: React.ReactNode; onPress: () => void }) {
  const t = useTheme();
  return (
    <Press onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ flex: 1 }}>
      <View style={{ alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 18, backgroundColor: t.surface, borderWidth: 0.5, borderColor: t.line }}>
        {icon}
        <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: t.text }}>{label}</Text>
      </View>
    </Press>
  );
}

function GoalCard({
  text, size, done, swapsLeft, noon, onDone, onSwap, onNoon,
}: { text: string; size: string; done: boolean; swapsLeft: number; noon: boolean; onDone: () => void; onSwap: () => void; onNoon: () => void }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const ring = useSharedValue(0);
  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value > 0 && ring.value < 1 ? 1 - ring.value : 0,
    transform: [{ scale: 0.6 + ring.value * 1.8 }],
  }));
  const press = () => {
    if (!done) {
      haptic.success();
      if (!reduced) { ring.value = 0; ring.value = withSequence(withTiming(1, { duration: 700 }), withTiming(0, { duration: 0 })); }
    }
    onDone();
  };
  return (
    <Card style={{ padding: 24, borderColor: done ? t.accent : t.line }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker style={{ color: t.accent }}>Today's goal</Kicker>
        <View style={{ borderWidth: 1, borderColor: t.line, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
          <Text style={{ fontFamily: fonts.medium, fontSize: 11.5, color: t.muted }}>{size}</Text>
        </View>
      </View>
      <Text style={{ fontFamily: fonts.serif, fontSize: 28, lineHeight: 35, letterSpacing: -0.4, color: done ? t.muted : t.text, marginTop: 14 }}>
        {text}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 22 }}>
        <View>
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 6, top: -6, width: 60, height: 60, borderRadius: 30, borderWidth: 1.5, borderColor: t.accent }, ringStyle]} />
          <Press haptics={false} onPress={press} accessibilityRole="button" accessibilityLabel={done ? 'Goal done. Tap to undo.' : 'Mark goal done'}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 22, backgroundColor: done ? t.raised : t.accent }}>
            {done && <Animated.View entering={ZoomIn.springify()}><CheckIcon color={t.accent} size={18} /></Animated.View>}
            <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: done ? t.text : t.onAccent }}>{done ? 'Done' : 'Done'}</Text>
          </Press>
        </View>
        {!done && (
          <Button small kind="ghost" title={swapsLeft > 0 ? `Swap · ${swapsLeft}` : 'No swaps left'} disabled={swapsLeft <= 0} onPress={onSwap} />
        )}
      </View>
      {done ? (
        <Muted style={{ marginTop: 14 }}>Nice work. That counts.</Muted>
      ) : Platform.OS === 'web' ? null : (
        <Press onPress={onNoon} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, alignSelf: 'flex-start' }} accessibilityRole="switch" accessibilityState={{ checked: noon }}>
          <BellIcon color={noon ? t.accent : t.muted} size={16} />
          <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: noon ? t.accent : t.muted }}>{noon ? "We'll remind you at noon" : 'Remind me at noon'}</Text>
        </Press>
      )}
    </Card>
  );
}
