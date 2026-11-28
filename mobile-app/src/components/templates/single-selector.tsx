// The "Single PEC Selector" screen: one big box. Choose a card, hear it
// spoken, and Clear to start again. Same layout and words as the website.

import { useState } from 'react';
import { View } from 'react-native';

import { PecSlot } from '@/components/pec-slot';
import { OutlineButton, SentenceBar, TemplateCard } from '@/components/templates/shared';
import { Category } from '@/constants/categories';
import { PictureCard } from '@/lib/picture-cards';

export function SingleSelectorTemplate({ category }: { category: Category }) {
  const [selected, setSelected] = useState<PictureCard | null>(null);

  return (
    <TemplateCard title={category.name} maxWidth={420}>
      <View style={{ alignItems: 'center' }}>
        <PecSlot label={category.name} value={selected} onChange={setSelected} />
      </View>
      {selected && <SentenceBar sentence={selected.name} />}
      <OutlineButton label="Clear" onPress={() => setSelected(null)} />
    </TemplateCard>
  );
}
