import React from 'react';
import { Text, View } from 'react-native';
import { fonts } from '../design/tokens';
import { useTheme } from '../design/ui';

// A tiny formatter for journal text: **bold**, _italic_, and "• " or "- " bullet lines.
function inline(line: string, color: string, size: number) {
  const parts = line.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).filter(Boolean);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <Text key={i} style={{ fontFamily: fonts.semibold, color }}>{p.slice(2, -2)}</Text>;
    if (p.startsWith('_') && p.endsWith('_')) return <Text key={i} style={{ fontFamily: fonts.serifItalic, color, fontSize: size + 1 }}>{p.slice(1, -1)}</Text>;
    return <Text key={i}>{p}</Text>;
  });
}

export function Markdown({ text, size = 16 }: { text: string; size?: number }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {text.split('\n').map((line, i) => {
        const bullet = /^\s*([•\-*])\s+/.exec(line);
        const body = bullet ? line.slice(bullet[0].length) : line;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
            {bullet && <Text style={{ color: t.accent, fontSize: size, lineHeight: size * 1.55 }}>•</Text>}
            <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: size, lineHeight: size * 1.55, color: t.text }}>
              {body ? inline(body, t.text, size) : ' '}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
export const plain = (s: string) => s.replace(/\*\*|_/g, '').replace(/^\s*[•\-*]\s+/gm, '');
