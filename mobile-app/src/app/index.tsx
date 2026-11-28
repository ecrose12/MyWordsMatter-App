// Home screen: the header, "Choose a Category", and the nine category tiles.
// All wording here is copied exactly from mywordsmatter.app.
// The header stays at the top; the tiles scroll underneath it.
// Tapping a tile opens that category (all nine are built).

import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CategoryIcon } from '@/components/category-icons';
import { SiteHeader } from '@/components/site-header';
import { CATEGORIES } from '@/constants/categories';
import { Fonts } from '@/constants/colors';
import { useTheme } from '@/context/theme';
import { TourTarget } from '@/context/tour';

const GAP = 16; // space between tiles, same as the website
const SIDE_PADDING = 24;
const MAX_GRID_WIDTH = 560; // keeps tiles from getting huge on tablets

export default function HomeScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  // Two tiles per row, sized to fit the screen.
  const gridWidth = Math.min(width - SIDE_PADDING * 2, MAX_GRID_WIDTH);
  const tileWidth = (gridWidth - GAP) / 2;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <SiteHeader />

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        <Text style={[styles.heading, { color: colors.text }]} accessibilityRole="header">
          Choose a Category
        </Text>

        <TourTarget id="category-grid">
          <View style={[styles.grid, { width: gridWidth }]}>
            {CATEGORIES.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => router.push({ pathname: '/category/[id]', params: { id: category.id } })}
                accessibilityRole="button"
                accessibilityLabel={category.name}
                style={({ pressed }) => [
                  styles.tile,
                  {
                    width: tileWidth,
                    borderColor: pressed ? colors.focus : colors.border,
                    backgroundColor: pressed ? colors.bgAccent : colors.bg,
                  },
                ]}>
                <CategoryIcon
                  name={category.id}
                  color={category.id === 'emergency-cards' ? colors.error : colors.text}
                />
                <Text style={[styles.tileLabel, { color: colors.text }]}>{category.name}</Text>
              </Pressable>
            ))}
          </View>
        </TourTarget>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 32,
  },
  heading: {
    fontFamily: Fonts.extraBold,
    fontSize: 30,
    textAlign: 'center',
    marginBottom: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  tile: {
    minHeight: 120,
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderWidth: 3,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  tileLabel: {
    fontFamily: Fonts.bold,
    fontSize: 17.6,
    lineHeight: 23,
    textAlign: 'center',
  },
});
