// "Sentence Creator": build a sentence one picture card at a time.
//   + Add Word adds another box (up to 20, same as the website)
//   ← and → move a word earlier or later; × removes it
//   The finished sentence appears underneath and can be spoken
//   Clear starts over with one empty box

import { useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { PecSlot } from '@/components/pec-slot';
import { OutlineButton, SentenceBar, TemplateCard } from '@/components/templates/shared';
import { SmallButton } from '@/components/templates/small-button';
import { Category } from '@/constants/categories';
import { PictureCard } from '@/lib/picture-cards';

const DEFAULT_MAX_WORDS = 20;

type Word = { id: number; card: PictureCard | null };

export function SentenceCreatorTemplate({ category }: { category: Category }) {
  const maxWords = category.maxWords ?? DEFAULT_MAX_WORDS;
  const { width } = useWindowDimensions();
  const nextId = useRef(1);
  const blankWord = (): Word => ({ id: nextId.current++, card: null });
  const [words, setWords] = useState<Word[]>(() => [blankWord()]);

  function updateCard(id: number, card: PictureCard) {
    setWords((prev) => prev.map((w) => (w.id === id ? { ...w, card } : w)));
  }

  function addWord() {
    setWords((prev) => (prev.length >= maxWords ? prev : [...prev, blankWord()]));
  }

  function removeWord(id: number) {
    setWords((prev) => (prev.length <= 1 ? prev : prev.filter((w) => w.id !== id)));
  }

  function moveWord(index: number, direction: -1 | 1) {
    setWords((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  const sentence = words
    .filter((w) => w.card)
    .map((w) => w.card!.name)
    .join(' ');

  // Two words per row on phones, four on tablets.
  const perRow = width >= 700 ? 4 : 2;

  return (
    <TemplateCard title={category.name} maxWidth={900}>
      <View style={styles.words}>
        {words.map((word, index) => (
          <View key={word.id} style={[styles.word, { width: `${100 / perRow}%` }]}>
            {words.length > 1 && (
              <View style={styles.controls}>
                <SmallButton
                  label="←"
                  accessibilityLabel={`Move word ${index + 1} earlier in the sentence`}
                  disabled={index === 0}
                  onPress={() => moveWord(index, -1)}
                />
                <SmallButton
                  label="→"
                  accessibilityLabel={`Move word ${index + 1} later in the sentence`}
                  disabled={index === words.length - 1}
                  onPress={() => moveWord(index, 1)}
                />
                <SmallButton
                  label="×"
                  accessibilityLabel={`Remove word ${index + 1}`}
                  onPress={() => removeWord(word.id)}
                />
              </View>
            )}
            <PecSlot
              label={`Word ${index + 1}`}
              value={word.card}
              onChange={(card) => updateCard(word.id, card)}
            />
          </View>
        ))}
      </View>

      <OutlineButton
        label={words.length >= maxWords ? `Maximum ${maxWords} words` : '+ Add Word'}
        onPress={addWord}
        disabled={words.length >= maxWords}
      />

      {sentence.length > 0 && <SentenceBar sentence={sentence} />}

      <OutlineButton
        label="Clear"
        onPress={() => setWords([blankWord()])}
      />
    </TemplateCard>
  );
}

const styles = StyleSheet.create({
  words: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginHorizontal: -6,
  },
  word: {
    padding: 6,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  controls: {
    flexDirection: 'row',
    gap: 6,
  },
});
