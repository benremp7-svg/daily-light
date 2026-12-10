import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../src/design/ui';
import { alpha, fonts } from '../../src/design/tokens';
import { GrowthIcon, InsightsIcon, JournalIcon, TodayIcon, YouIcon } from '../../src/design/Icons';
import { useStore } from '../../src/lib/store';
import { haptic } from '../../src/design/haptics';

export default function TabsLayout() {
  const t = useTheme();
  const { state } = useStore();
  const icon = (C: typeof TodayIcon) => ({ color }: { color: string }) => <C color={color} size={23} />;
  return (
    <Tabs
      screenListeners={{ tabPress: () => { haptic.select(); } }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 0.2 },
        tabBarStyle: { position: 'absolute', borderTopColor: t.line, borderTopWidth: StyleSheet.hairlineWidth, backgroundColor: 'transparent', elevation: 0 },
        tabBarBackground: () => (
          <View style={StyleSheet.absoluteFill}>
            <BlurView intensity={50} tint={t.mode === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: alpha(t.bg, 0.72) }]} />
          </View>
        ),
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon(TodayIcon) as any }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal', tabBarIcon: icon(JournalIcon) as any }} />
      {/* Growth hides completely when it's turned off in Settings. */}
      <Tabs.Screen name="growth" options={{ title: 'Growth', tabBarIcon: icon(GrowthIcon) as any, href: state.settings.growthEnabled ? undefined : null }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: icon(InsightsIcon) as any }} />
      <Tabs.Screen name="you" options={{ title: 'You', tabBarIcon: icon(YouIcon) as any }} />
    </Tabs>
  );
}
