import React from 'react';
import { ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Display, Grain, Kicker, Muted, Press, useTheme } from '../design/ui';
import { ChevronIcon } from '../design/Icons';

export function PageShell({ kicker, title, sub, children, right }: { kicker?: string; title: string; sub?: string; children: React.ReactNode; right?: React.ReactNode }) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: insets.bottom + 48, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Press onPress={() => router.back()} accessibilityLabel="Back" style={{ padding: 6, marginLeft: -6 }}><ChevronIcon color={t.text} dir="left" size={22} /></Press>
          {right}
        </View>
        <View style={{ paddingHorizontal: 4, gap: 6, marginBottom: 4 }}>
          {kicker && <Kicker>{kicker}</Kicker>}
          <Display style={{ fontSize: 32, lineHeight: 38 }}>{title}</Display>
          {!!sub && <Muted style={{ fontSize: 15, lineHeight: 22 }}>{sub}</Muted>}
        </View>
        {children}
      </ScrollView>
    </View>
  );
}
