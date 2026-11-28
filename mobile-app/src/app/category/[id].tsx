// One category's screen, opened by tapping a tile on Home
// (same address as the website: /category/single-pec-selector, etc.).
// All nine categories are built. Anything unknown shows "still being built",
// with the website's wording.

import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SiteHeader } from '@/components/site-header';
import { DualBoxTemplate } from '@/components/templates/dual-box';
import { EmergencyTemplate } from '@/components/templates/emergency';
import { ScheduleTemplate } from '@/components/templates/schedule';
import { WeeklyChoreTemplate } from '@/components/templates/weekly-chore';
import { SentenceCreatorTemplate } from '@/components/templates/sentence-creator';
import { SingleSelectorTemplate } from '@/components/templates/single-selector';
import { Fonts } from '@/constants/colors';
import { getCategory } from '@/constants/categories';
import { useTheme } from '@/context/theme';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const category = getCategory(id);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <SiteHeader />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}>
        {!category ? (
          <Message title="Page not found" text="We couldn't find that category." />
        ) : category.template === 'single-select' ? (
          <SingleSelectorTemplate category={category} />
        ) : category.template === 'dual-box' ? (
          <DualBoxTemplate category={category} />
        ) : category.template === 'sentence-creator' ? (
          <SentenceCreatorTemplate category={category} />
        ) : category.template === 'schedule' ? (
          <ScheduleTemplate key={category.id} category={category} />
        ) : category.template === 'weekly-chore' ? (
          <WeeklyChoreTemplate category={category} />
        ) : category.template === 'emergency' ? (
          <EmergencyTemplate category={category} />
        ) : (
          <Message
            title={category.name}
            text="This category's page is still being built. Check back soon."
          />
        )}
      </ScrollView>
    </View>
  );
}

function Message({ title, text }: { title: string; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.message}>
      <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">
        {title}
      </Text>
      <Text style={[styles.text, { color: colors.textSecondary }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 32 },
  message: { maxWidth: 520, alignItems: 'center', gap: 12 },
  title: { fontFamily: Fonts.extraBold, fontSize: 28, textAlign: 'center' },
  text: { fontFamily: Fonts.regular, fontSize: 16, lineHeight: 24, textAlign: 'center' },
});
