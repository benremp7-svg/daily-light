import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambience } from '../src/design/Ambience';
import { Card, Grain, Kicker, Muted, Press, Rise, Strong, useTheme } from '../src/design/ui';
import { BreatheIcon, CloseIcon, LeafIcon, PenIcon } from '../src/design/Icons';
import { fonts } from '../src/design/tokens';
import { HelpButtons } from '../src/features/common';

function Opt({ icon, title, sub, to }: { icon: React.ReactNode; title: string; sub: string; to: () => void }) {
  return (
    <Press onPress={to} scaleTo={0.985} accessibilityRole="button" accessibilityLabel={title}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {icon}
        <View style={{ flex: 1 }}><Strong>{title}</Strong><Muted style={{ marginTop: 2 }}>{sub}</Muted></View>
      </Card>
    </Press>
  );
}

/** "I need a moment": calm, short, no pressure. Options, not instructions. */
export default function Moment() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Ambience />
      <Grain />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingHorizontal: 18, paddingBottom: insets.bottom + 30, gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Kicker>A moment</Kicker>
          <Press onPress={() => router.back()} accessibilityLabel="Close"><CloseIcon color={t.text} /></Press>
        </View>
        <Rise i={0}>
          <Text style={{ fontFamily: fonts.serif, fontSize: 36, lineHeight: 42, color: t.text, marginTop: 20 }}>Okay. Let's slow down.</Text>
          <Muted style={{ fontSize: 16, lineHeight: 24, marginTop: 12 }}>
            Whatever you're feeling right now is allowed. It won't feel like this forever. You don't have to fix anything this second.
          </Muted>
        </Rise>
        <Rise i={1}><Opt icon={<BreatheIcon color={t.accent} />} title="Breathe for a minute" sub="Follow the circle" to={() => router.replace('/breathe')} /></Rise>
        <Rise i={2}><Opt icon={<LeafIcon color={t.accent} />} title="Ground yourself" sub="5 things you see, 4 you feel…" to={() => router.replace('/grounding')} /></Rise>
        <Rise i={3}><Opt icon={<PenIcon color={t.accent} />} title="Get it out of your head" sub="Write it down. Nobody else sees it." to={() => router.replace({ pathname: '/write', params: { prompt: "What's going on right now?" } })} /></Rise>
        <Rise i={4}>
          <Card>
            <Strong>Talk to someone</Strong>
            <Muted style={{ marginTop: 6, marginBottom: 12 }}>A parent, a friend, a coach, a counselor. Or, if it feels like too much, these people are there right now:</Muted>
            <HelpButtons />
          </Card>
        </Rise>
        <Rise i={5}>
          <Muted style={{ textAlign: 'center', marginTop: 8, fontFamily: fonts.serifItalic, fontSize: 15 }}>"…casting all your worries on him, because he cares for you." 1 Peter 5:7</Muted>
        </Rise>
      </ScrollView>
    </View>
  );
}
