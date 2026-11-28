// One picture-card box. Empty, it shows a "+"; tap it to choose a card.
// Once a card is chosen, it shows the picture, its name, and a Speak button.
// Tapping a filled box lets you change the card. (Same as the website's PecSlot.)

import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { CardPicker } from '@/components/card-picker';
import { SpeakButton } from '@/components/speak-button';
import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';
import { PictureCard } from '@/lib/picture-cards';

type Props = {
  label: string;
  value: PictureCard | null;
  onChange: (card: PictureCard) => void;
  style?: StyleProp<ViewStyle>; // lets a screen change the box's size
  // Small boxes (schedules, chore lists, emergency phrases): no name or
  // Speak button underneath, because the row shows its own text.
  size?: 'large' | 'small';
  // A child viewing a parent's saved schedule can't change the pictures.
  readOnly?: boolean;
};

export function PecSlot({ label, value, onChange, style, size = 'large', readOnly = false }: Props) {
  const { colors } = useTheme();
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <View style={[styles.slot, size === 'small' && styles.small, style]}>
      <Pressable
        onPress={() => setPickerOpen(true)}
        disabled={readOnly}
        accessibilityRole={readOnly ? 'image' : 'button'}
        accessibilityLabel={
          readOnly
            ? value
              ? `${label}: ${value.name}`
              : `${label}: no picture`
            : value
              ? `${label}: ${value.name}. Tap to change.`
              : `${label}: empty. Tap to choose a picture card.`
        }
        style={({ pressed }) => [
          styles.box,
          {
            borderColor: pressed ? colors.focus : colors.border,
            backgroundColor: value ? '#fff' : pressed ? colors.bgAccent : colors.bg,
          },
        ]}>
        {value ? (
          <Image source={{ uri: value.imageUrl }} style={styles.image} contentFit="contain" />
        ) : (
          <Text
            style={[styles.plus, size === 'small' && styles.plusSmall, { color: colors.textMuted }]}
            importantForAccessibility="no">
            +
          </Text>
        )}
      </Pressable>

      {size === 'large' && (
        <View style={styles.footer}>
          <Text style={[styles.name, { color: colors.text }]}>{value ? value.name : label}</Text>
          {value && <SpeakButton text={value.name} />}
        </View>
      )}

      <CardPicker
        visible={pickerOpen && !readOnly}
        onClose={() => setPickerOpen(false)}
        onSelect={(card) => {
          onChange(card);
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: 8,
  },
  small: {
    width: 76,
    maxWidth: 76,
    gap: 0,
  },
  box: {
    width: '100%',
    aspectRatio: 1,
    borderWidth: 3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  plus: {
    fontFamily: Fonts.regular,
    fontSize: 56,
    lineHeight: 64,
  },
  plusSmall: {
    fontSize: 32,
    lineHeight: 38,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    textAlign: 'center',
    flexShrink: 1,
  },
});
