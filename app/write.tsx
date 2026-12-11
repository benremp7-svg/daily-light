import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/lib/store';
import { EMOTIONS, EmotionKey } from '../src/content/emotions';
import { PROMPTS } from '../src/content/prompts';
import { dayNumber, longDate } from '../src/lib/date';
import { newId } from '../src/lib/model';
import { Grain, Kicker, Muted, Press, useTheme } from '../src/design/ui';
import { EmotionFace } from '../src/design/EmotionFace';
import { fonts } from '../src/design/tokens';
import { Markdown, wordCount } from '../src/features/Markdown';
import { haptic } from '../src/design/haptics';

/** Full writing space: rotating prompts, light formatting, word count, optional mood tag. Autosaves. */
export default function Write() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; prompt?: string }>();
  const { state, today, put, remove } = useStore();
  const existing = params.id ? state.journal[params.id] : undefined;
  const [id] = useState(existing?.id ?? newId());
  const [body, setBody] = useState(existing?.body ?? '');
  const [mood, setMood] = useState<EmotionKey | undefined>(existing?.mood);
  const [promptIdx, setPromptIdx] = useState(dayNumber(today) % PROMPTS.length);
  const [prompt, setPrompt] = useState<string | undefined>(existing?.prompt ?? params.prompt ?? (existing ? undefined : PROMPTS[dayNumber(today) % PROMPTS.length]));
  const [preview, setPreview] = useState(false);
  const [sel, setSel] = useState({ start: 0, end: 0 });
  const inputRef = useRef<any>(null);
  const created = useRef(existing?.createdAt ?? new Date().toISOString());

  useEffect(() => {
    if (!body.trim() && !existing) return;
    const h = setTimeout(() => {
      put('journal', { id, date: existing?.date ?? today, createdAt: created.current, updatedAt: new Date().toISOString(), body, mood, prompt });
    }, 400);
    return () => clearTimeout(h);
  }, [body, mood, prompt]);

  const wrap = (mark: string) => {
    haptic.select();
    const { start, end } = sel;
    const chosen = body.slice(start, end) || 'text';
    setBody(body.slice(0, start) + mark + chosen + mark + body.slice(end));
  };
  const bullet = () => {
    haptic.select();
    const lineStart = body.lastIndexOf('\n', sel.start - 1) + 1;
    setBody(body.slice(0, lineStart) + '• ' + body.slice(lineStart));
  };

  const close = () => {
    if (!body.trim() && !existing) router.back();
    else router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: t.bg }}>
      <Grain />
      <View style={{ paddingTop: Platform.OS === 'ios' ? 14 : insets.top + 10, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Kicker>{longDate(existing?.date ?? today)}</Kicker>
        <Press onPress={close} accessibilityLabel="Done"><Text style={{ fontFamily: fonts.semibold, color: t.accent, fontSize: 15 }}>Done</Text></Press>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {prompt ? (
          <View style={{ gap: 8 }}>
            <Text style={{ fontFamily: fonts.serifItalic, fontSize: 21, lineHeight: 28, color: t.text }}>{prompt}</Text>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Press onPress={() => { const n = (promptIdx + 1) % PROMPTS.length; setPromptIdx(n); setPrompt(PROMPTS[n]); }} accessibilityLabel="Another prompt">
                <Muted>Another prompt</Muted>
              </Press>
              <Press onPress={() => setPrompt(undefined)} accessibilityLabel="Write freely"><Muted>Write freely</Muted></Press>
            </View>
          </View>
        ) : (
          <Press onPress={() => setPrompt(PROMPTS[promptIdx])} accessibilityLabel="Show a prompt"><Muted>+ Use a prompt</Muted></Press>
        )}

        {preview ? (
          <Press onPress={() => setPreview(false)} scaleTo={1} haptics={false}><Markdown text={body || ' '} size={17} /></Press>
        ) : (
          <TextInput
            ref={inputRef}
            value={body}
            onChangeText={setBody}
            onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
            placeholder="Start writing…"
            placeholderTextColor={t.faint}
            multiline
            autoFocus={!existing}
            style={{ minHeight: 280, fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: t.text, textAlignVertical: 'top' }}
            accessibilityLabel="Journal entry"
          />
        )}

        <View>
          <Kicker style={{ marginBottom: 10 }}>Mood tag (optional)</Kicker>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {EMOTIONS.map((e) => (
              <Press key={e.key} haptics="select" onPress={() => setMood(mood === e.key ? undefined : e.key)} accessibilityLabel={e.label}
                style={{ opacity: mood && mood !== e.key ? 0.4 : 1 }}>
                <EmotionFace emotion={e.key} size={34} alive={mood === e.key} />
              </Press>
            ))}
          </ScrollView>
        </View>
        {existing && (
          <Press onPress={() => { remove('journal', id); router.back(); }} style={{ alignSelf: 'flex-start', marginTop: 10 }} accessibilityLabel="Delete entry">
            <Text style={{ fontFamily: fonts.medium, color: t.text, fontSize: 14, textDecorationLine: 'underline' }}>Delete this page</Text>
          </Press>
        )}
      </ScrollView>

      {/* Formatting bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, paddingBottom: insets.bottom + 8, borderTopWidth: 0.5, borderTopColor: t.line, backgroundColor: t.surface }}>
        <Fmt label="B" bold onPress={() => wrap('**')} a11y="Bold" />
        <Fmt label="I" italic onPress={() => wrap('_')} a11y="Italic" />
        <Fmt label="•" onPress={bullet} a11y="Bullet list" />
        <Fmt label={preview ? 'Edit' : 'Preview'} onPress={() => setPreview(!preview)} a11y="Toggle preview" />
        <View style={{ flex: 1 }} />
        <Muted style={{ fontSize: 12.5 }}>{wordCount(body)} words</Muted>
      </View>
    </KeyboardAvoidingView>
  );
}

function Fmt({ label, onPress, bold, italic, a11y }: { label: string; onPress: () => void; bold?: boolean; italic?: boolean; a11y: string }) {
  const t = useTheme();
  return (
    <Press haptics={false} onPress={onPress} accessibilityLabel={a11y} style={{ minWidth: 38, height: 36, paddingHorizontal: 10, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: t.raised }}>
      <Text style={{ color: t.text, fontFamily: bold ? fonts.bold : italic ? fonts.serifItalic : fonts.medium, fontSize: 15 }}>{label}</Text>
    </Press>
  );
}
