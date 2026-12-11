import React, { useEffect, useMemo, useRef } from 'react';
import { AppState as RNAppState, Platform } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import {
  useFonts, Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_500Medium, Fraunces_600SemiBold,
} from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { StoreProvider, useStore } from '../src/lib/store';
import { rescheduleAll, setupNotifications } from '../src/lib/notifications';
import { earnedBadges } from '../src/lib/stats';
import { useTheme } from '../src/design/ui';
import { LockGate } from '../src/features/Lock';
import { CloudProvider, useCloud } from '../src/lib/cloud';
import { CloudBanner, CloudLoading, SignIn } from '../src/features/SignIn';
import { hasRealData } from '../src/lib/syncCore';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Keeps scheduled notifications in sync with settings, check-ins, goals and letters. */
function NotificationSync() {
  const { ready, state } = useStore();
  const allowed = useRef<boolean | null>(null);
  const ref = useRef(state);
  ref.current = state;
  const s = state.settings;
  const planKey = useMemo(
    () =>
      JSON.stringify([
        s.onboarded, s.wakeHour, s.wakeMinute, s.eveningEnabled, s.bedHour, s.bedMinute, s.noonNudge, s.weeklyReview, s.missYou,
        s.goalPref, s.interests, s.faithLevel,
        Object.values(state.days).map((d) => `${d.date}${d.entry ? 'e' : ''}${d.goalDone ? 'g' : ''}${d.noonReminder ? 'n' : ''}${d.goalId}`),
        Object.values(state.letters).map((l) => `${l.id}${l.unlockDate}${l.openedAt ?? ''}`),
      ]),
    [s, state.days, state.letters]
  );
  useEffect(() => {
    if (!ready || !s.onboarded || Platform.OS === 'web') return;
    const id = setTimeout(async () => {
      if (allowed.current === null) allowed.current = await setupNotifications().catch(() => false);
      if (allowed.current) rescheduleAll(ref.current).catch(() => {});
    }, 700);
    return () => clearTimeout(id);
  }, [ready, planKey]);
  useEffect(() => {
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active' && allowed.current) rescheduleAll(ref.current).catch(() => {});
    });
    return () => sub.remove();
  }, []);
  return null;
}

function NotificationRouting() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const screen = response?.notification.request.content.data?.screen as string | undefined;
    if (screen) router.push(screen as any);
  }, [response]);
  return null;
}

/** Quietly records milestones as they're reached. */
function MilestoneWatcher() {
  const { ready, state, today, setExtras } = useStore();
  useEffect(() => {
    if (!ready) return;
    const ids = earnedBadges(state, today).filter((id) => !state.extras.earned[id]);
    if (ids.length) setExtras((e) => ({ ...e, earned: { ...e.earned, ...Object.fromEntries(ids.map((id) => [id, today])) } }));
  }, [ready, state.days, state.journal, state.gratitude, state.letters, state.prayers, state.confidence, state.goals, state.extras.breatheCount]);
  return null;
}

/**
 * Setup screens only for an account that has never finished setup.
 * If there's already real data (check-ins, journal, anything), setup is treated as done and fixed in place,
 * so you can never be sent back to the setup screens once you've used the app.
 */
function OnboardingRedirect() {
  const { ready, state, setSettings } = useStore();
  const segments = useSegments();
  const router = useRouter();
  useEffect(() => {
    if (!ready || state.settings.onboarded) return;
    if (hasRealData(state)) { setSettings({ onboarded: true }); return; }
    if (segments[0] !== 'onboarding') router.replace('/onboarding');
  }, [ready, state.settings.onboarded, segments[0]]);
  return null;
}

function Root() {
  const t = useTheme();
  const { ready, state } = useStore();
  const cloud = useCloud();
  const waiting = !ready || cloud.phase === 'checking';
  useEffect(() => { if (!waiting) SplashScreen.hideAsync().catch(() => {}); }, [waiting]);
  if (waiting) return null;
  // Cloud sign-in is on (the three EXPO_PUBLIC_ values are set): nothing opens until you're signed in
  // and, on a new device, until your data has downloaded.
  if (cloud.phase === 'signedOut') return <SignIn />;
  if (cloud.phase === 'loading' || cloud.phase === 'loadError') return <CloudLoading />;
  const full = { presentation: 'fullScreenModal' as const, animation: 'fade' as const };
  return (
    <LockGate enabled={state.settings.appLock && Platform.OS !== 'web'}>
      <CloudBanner />
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <NotificationSync />
      {Platform.OS !== 'web' && <NotificationRouting />}
      <MilestoneWatcher />
      <OnboardingRedirect />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ ...full, gestureEnabled: false }} />
        <Stack.Screen name="brief" options={full} />
        <Stack.Screen name="checkin" options={full} />
        <Stack.Screen name="breathe" options={full} />
        <Stack.Screen name="grounding" options={full} />
        <Stack.Screen name="moment" options={full} />
        <Stack.Screen name="story/[kind]" options={full} />
        <Stack.Screen name="write" options={{ presentation: 'modal' }} />
        <Stack.Screen name="memorize" options={{ presentation: 'modal' }} />
        <Stack.Screen name="read/[kind]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="page/[name]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="faith" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="concept/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="growth-write" options={{ presentation: 'modal' }} />
        <Stack.Screen name="practice" options={full} />
      </Stack>
    </LockGate>
  );
}

export default function Layout() {
  const [loaded] = useFonts({
    Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_500Medium, Fraunces_600SemiBold,
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
  });
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#0B0B0B' }}>
      <StoreProvider>
        <CloudProvider>
          <BottomSheetModalProvider>
            <Root />
          </BottomSheetModalProvider>
        </CloudProvider>
      </StoreProvider>
    </GestureHandlerRootView>
  );
}
