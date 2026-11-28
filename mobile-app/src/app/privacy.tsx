// The Privacy Policy page (Menu → Account → Privacy Policy).
// Built into the app so it works offline; words from src/content/privacy.ts.

import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContentBlocks } from '@/components/content-blocks';
import { SiteHeader } from '@/components/site-header';
import { PRIVACY_BLOCKS } from '@/content/privacy';
import { useTheme } from '@/context/theme';

export default function PrivacyScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <SiteHeader />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 48 }]}>
        <View style={styles.column}>
          <ContentBlocks blocks={PRIVACY_BLOCKS} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: 780, // same as the website, so lines don't get too long on tablets
  },
});
