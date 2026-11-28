// "Choose a picture card": the pop-up that opens when you tap an empty box.
// Works like the website's picker, with the same two ways to find a card:
//   Search  — type a word ("eat", "happy", "ball")
//   Browse  — pick a topic (People, Food, Animals...), then a card
// It opens in whichever style is chosen on the Settings page.
// App-only change: two buttons at the top let you switch styles right here,
// so you don't have to leave for Settings.

import { Image } from 'expo-image';
import { Children, ReactNode, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, ThemeColors } from '@/constants/colors';
import { useTheme } from '@/context/theme';
import { browseTopic, CardTopic, loadTopics, PictureCard, searchCards } from '@/lib/picture-cards';
import { loadSearchMode, SearchMode } from '@/lib/settings';

type Status = 'idle' | 'loading' | 'error' | 'done';

type Props = {
  visible: boolean;
  onSelect: (card: PictureCard) => void;
  onClose: () => void;
};

const SEARCH_DELAY_MS = 400; // wait for typing to pause, same as the website

export function CardPicker({ visible, onSelect, onClose }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [mode, setMode] = useState<SearchMode>('type');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PictureCard[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [topics, setTopics] = useState<CardTopic[]>([]);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState<CardTopic | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRequest = useRef(0);

  // Each time the picker opens: start fresh, in the style chosen on Settings.
  useEffect(() => {
    if (!visible) return;
    setQuery('');
    setResults([]);
    setStatus('idle');
    setActiveTopic(null);
    loadSearchMode().then(setMode);
  }, [visible]);

  // Load the topic list the first time Browse is shown.
  useEffect(() => {
    if (!visible || mode !== 'category' || topics.length > 0) return;
    setTopicsLoading(true);
    loadTopics()
      .then(setTopics)
      .catch(() => setTopics([]))
      .finally(() => setTopicsLoading(false));
  }, [visible, mode, topics.length]);

  useEffect(() => () => clearTimer(), []);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
  }

  // Only show the answer to the most recent request, so a slow early
  // search can't replace newer results.
  async function load(request: () => Promise<PictureCard[]>) {
    const requestNumber = ++latestRequest.current;
    setStatus('loading');
    try {
      const cards = await request();
      if (requestNumber !== latestRequest.current) return;
      setResults(cards);
      setStatus('done');
    } catch {
      if (requestNumber !== latestRequest.current) return;
      setStatus('error');
    }
  }

  function onType(text: string) {
    setQuery(text);
    clearTimer();
    if (!text.trim()) {
      latestRequest.current++;
      setResults([]);
      setStatus('idle');
      return;
    }
    timer.current = setTimeout(() => load(() => searchCards(text.trim())), SEARCH_DELAY_MS);
  }

  function openTopic(topic: CardTopic) {
    setActiveTopic(topic);
    setResults([]);
    load(() => browseTopic(topic.id));
  }

  function backToTopics() {
    latestRequest.current++;
    setActiveTopic(null);
    setResults([]);
    setStatus('idle');
  }

  function switchMode(next: SearchMode) {
    if (next === mode) return;
    clearTimer();
    latestRequest.current++;
    setMode(next);
    setQuery('');
    setResults([]);
    setStatus('idle');
    setActiveTopic(null);
  }

  // Three cards per row on phones, more on tablets.
  const columns = width >= 700 ? 5 : 3;
  const s = makeStyles(colors);

  const showingTopics = mode === 'category' && !activeTopic;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[s.screen, { paddingTop: insets.top + 12 }]} accessibilityViewIsModal>
        <View style={s.topRow}>
          <Text style={s.title} accessibilityRole="header">
            Choose a picture card
          </Text>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={s.closeButton}>
            <Text style={s.closeText}>×</Text>
          </Pressable>
        </View>

        {/* Search / Browse switch */}
        <View style={s.tabs} accessibilityRole="tablist">
          <Tab label="Search" selected={mode === 'type'} onPress={() => switchMode('type')} s={s} />
          <Tab
            label="Browse by Category"
            selected={mode === 'category'}
            onPress={() => switchMode('category')}
            s={s}
          />
        </View>

        {mode === 'type' && (
          <>
            <Text style={s.label} nativeID="card-search-label">
              Search for a picture card
            </Text>
            <TextInput
              value={query}
              onChangeText={onType}
              placeholder="e.g. eat, happy, ball"
              placeholderTextColor={colors.textMuted}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              accessibilityLabelledBy="card-search-label"
              accessibilityLabel="Search for a picture card"
              style={s.input}
            />
          </>
        )}

        {mode === 'category' && activeTopic && (
          <View style={s.topicHeader}>
            <Pressable onPress={backToTopics} accessibilityRole="button" style={s.backButton}>
              <Text style={s.backText}>← All Categories</Text>
            </Pressable>
            <Text style={s.label}>{activeTopic.label}</Text>
          </View>
        )}

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 32 }]}>
          {showingTopics ? (
            <>
              <Text style={s.label}>Choose a category</Text>
              {topicsLoading && <Loading s={s} text="Loading categories…" />}
              {!topicsLoading && topics.length === 0 && (
                <Text style={s.message} accessibilityRole="alert">
                  Something went wrong. Please try again.
                </Text>
              )}
              <Grid columns={columns}>
                {topics.map((topic) => (
                  <Tile
                    key={topic.id}
                    label={topic.label}
                    imageUrl={topic.imageUrl}
                    accessibilityLabel={topic.label}
                    onPress={() => openTopic(topic)}
                    s={s}
                  />
                ))}
              </Grid>
            </>
          ) : (
            <>
              {status === 'loading' && <Loading s={s} text="Searching…" />}
              {status === 'error' && (
                <Text style={s.message} accessibilityRole="alert">
                  Something went wrong. Please try again.
                </Text>
              )}
              {status === 'done' && results.length === 0 && (
                <Text style={s.message}>
                  {mode === 'category' ? 'No cards found for this category.' : 'No cards found.'}
                </Text>
              )}
              <Grid columns={columns}>
                {results.map((card) => (
                  <Tile
                    key={String(card.id)}
                    label={card.name}
                    imageUrl={card.imageUrl}
                    accessibilityLabel={`Select card: ${card.name}`}
                    onPress={() => onSelect(card)}
                    s={s}
                  />
                ))}
              </Grid>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

type Styles = ReturnType<typeof makeStyles>;

function Tab({ label, selected, onPress, s }: { label: string; selected: boolean; onPress: () => void; s: Styles }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      style={[s.tab, selected && s.tabSelected]}>
      <Text style={[s.tabText, selected && s.tabTextSelected]}>{label}</Text>
    </Pressable>
  );
}

function Loading({ text, s }: { text: string; s: Styles }) {
  return (
    <View style={s.loading} accessibilityLiveRegion="polite">
      <ActivityIndicator />
      <Text style={s.message}>{text}</Text>
    </View>
  );
}

// Lays tiles out in rows, a set number per row.
function Grid({ columns, children }: { columns: number; children: ReactNode }) {
  return (
    <View style={styles.grid}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ width: `${100 / columns}%`, padding: 6 }}>
          {child}
        </View>
      ))}
    </View>
  );
}

function Tile({
  label,
  imageUrl,
  accessibilityLabel,
  onPress,
  s,
}: {
  label: string;
  imageUrl: string | null;
  accessibilityLabel: string;
  onPress: () => void;
  s: Styles;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [s.tile, pressed && s.tilePressed]}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.tileImage} contentFit="contain" transition={150} />
      ) : (
        <View style={[styles.tileImage, styles.placeholder]}>
          <Text style={s.placeholderText}>+</Text>
        </View>
      )}
      <Text style={s.tileLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  tileImage: {
    width: '100%',
    aspectRatio: 1,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    title: { fontFamily: Fonts.extraBold, fontSize: 22, color: colors.text, flexShrink: 1 },
    closeButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeText: { fontFamily: Fonts.bold, fontSize: 26, lineHeight: 30, color: colors.text },
    tabs: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    tab: {
      flex: 1,
      minHeight: 44,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    tabSelected: { backgroundColor: colors.buttonPrimaryBg, borderColor: colors.buttonPrimaryBg },
    tabText: { fontFamily: Fonts.semiBold, fontSize: 15, color: colors.text, textAlign: 'center' },
    tabTextSelected: { color: colors.buttonPrimaryText },
    label: { fontFamily: Fonts.semiBold, fontSize: 17, color: colors.text, marginBottom: 8 },
    input: {
      minHeight: 48,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      fontFamily: Fonts.regular,
      fontSize: 18,
      color: colors.text,
      marginBottom: 12,
    },
    topicHeader: { marginBottom: 4 },
    backButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
    backText: { fontFamily: Fonts.semiBold, fontSize: 16, color: colors.accentStrong },
    scroll: { paddingTop: 4 },
    loading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 8 },
    message: { fontFamily: Fonts.regular, fontSize: 16, color: colors.textSecondary, marginVertical: 8 },
    tile: {
      borderWidth: 2,
      borderColor: colors.borderSubtle,
      borderRadius: 12,
      padding: 8,
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#fff', // white behind the pictures in both modes, so they stay readable
    },
    tilePressed: { borderColor: colors.focus, borderWidth: 3 },
    tileLabel: { fontFamily: Fonts.semiBold, fontSize: 14, color: '#000', textAlign: 'center' },
    placeholderText: { fontSize: 32, color: colors.textMuted },
  });
}
