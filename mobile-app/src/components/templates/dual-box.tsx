// "First / Then" and "Consequence / Reward": two boxes side by side with an
// arrow between them. Once both have a card, the full sentence appears and
// can be spoken, e.g. "First eat, Then play." Same as the website.

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PecSlot } from '@/components/pec-slot';
import { OutlineButton, SentenceBar, TemplateCard } from '@/components/templates/shared';
import { Category } from '@/constants/categories';
import { useTheme } from '@/context/theme';
import { PictureCard } from '@/lib/picture-cards';

export function DualBoxTemplate({ category }: { category: Category }) {
  const { colors } = useTheme();
  const [first, setFirst] = useState<PictureCard | null>(null);
  const [second, setSecond] = useState<PictureCard | null>(null);
  const [labelA, labelB] = category.labels ?? ['First', 'Then'];

  const sentence =
    first && second && category.sentence ? category.sentence(first.name, second.name) : null;

  return (
    <TemplateCard title={`${labelA} → ${labelB}`} maxWidth={720}>
      <View style={styles.row}>
        <PecSlot label={labelA} value={first} onChange={setFirst} style={styles.slot} />
        <Text style={[styles.arrow, { color: colors.text }]} importantForAccessibility="no">
          →
        </Text>
        <PecSlot label={labelB} value={second} onChange={setSecond} style={styles.slot} />
      </View>

      {sentence && <SentenceBar sentence={sentence} />}

      <OutlineButton
        label="Clear"
        onPress={() => {
          setFirst(null);
          setSecond(null);
        }}
      />
    </TemplateCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 8,
  },
  slot: {
    flex: 1,
    maxWidth: 220,
  },
  arrow: {
    fontSize: 28,
    marginTop: 48,
  },
});
