// "Take a Tour", working the same way as mywordsmatter.app:
//   1. A "Take a Tour?" box with Quick Tour, Full Tour and Skip for now.
//      It opens by itself the first time the app is opened, and any time
//      from ☰ Menu → Take a Tour.
//   2. A card for each step, with Back / Next and "End tour". The tour goes
//      to the right page by itself and lights up the part being explained.
// The steps are in lib/tour-steps.ts.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, usePathname } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts } from '@/constants/colors';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/context/theme';
import { TourType, useTour } from '@/context/tour';
import { FULL_TOUR_STEPS, QUICK_TOUR_STEPS } from '@/lib/tour-steps';

// Same saved name as the website: once set, the box doesn't open by itself again.
const SEEN_KEY = 'mwm-tour-seen';
const PAD = 6; // space between a lit-up part and its outline
const DIM = 'rgba(0, 0, 0, 0.55)';

type Rect = { x: number; y: number; width: number; height: number };

export function SiteTour() {
  const { colors } = useTheme();
  const { mode, loading } = useAuth();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const { choiceOpen, setChoiceOpen, active, setActive, getTarget } = useTour();

  const [rect, setRect] = useState<Rect | null>(null);
  const [readyKey, setReadyKey] = useState<string | null>(null);
  const lastReadyPath = useRef<string | null>(null);

  const steps = active
    ? (active.type === 'full' ? FULL_TOUR_STEPS : QUICK_TOUR_STEPS).filter(
        (s) => !s.requiresAuth || mode === 'parent',
      )
    : [];
  const step = active ? steps[active.index] : undefined;
  const stepKey = active && step ? `${active.type}-${active.index}` : null;

  // First time the app is opened: offer the tour (like the website does).
  useEffect(() => {
    if (loading) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    AsyncStorage.getItem(SEEN_KEY)
      .then((seen) => {
        if (seen || cancelled) return;
        timer = setTimeout(() => setChoiceOpen(true), 800);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [loading, setChoiceOpen]);

  // Each new step: go to its page, wait for the page to appear, then find
  // the part of the screen to light up.
  useEffect(() => {
    if (!step || !stepKey) return;
    if (pathname !== step.path) {
      router.navigate(step.path);
      return;
    }
    // A new page needs a moment to slide in; the same page only needs a blink.
    const wait = lastReadyPath.current === pathname ? 60 : 450;
    const timer = setTimeout(() => {
      lastReadyPath.current = pathname;
      const ref = step.target ? getTarget(step.target) : undefined;
      if (!ref?.current) {
        setRect(null);
        setReadyKey(stepKey);
        return;
      }
      ref.current.measureInWindow((x, y, width, height) => {
        setRect(width > 0 && height > 0 ? { x, y, width, height } : null);
        setReadyKey(stepKey);
      });
    }, wait);
    return () => clearTimeout(timer);
  }, [step, stepKey, pathname, getTarget]);

  // If the list of steps got shorter (for example, someone signed out), end the tour.
  useEffect(() => {
    if (active && !step) endTour(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, step]);

  function endTour(goHome: boolean) {
    setActive(null);
    setReadyKey(null);
    setRect(null);
    lastReadyPath.current = null;
    AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {});
    if (goHome && pathname !== '/') router.navigate('/');
  }

  function choose(type: TourType) {
    setChoiceOpen(false);
    setReadyKey(null);
    setActive({ type, index: 0 });
  }

  function skip() {
    setChoiceOpen(false);
    AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {});
  }

  function next() {
    if (!active) return;
    if (active.index + 1 < steps.length) {
      setActive({ type: active.type, index: active.index + 1 });
    } else {
      endTour(true);
    }
  }

  function back() {
    if (!active || active.index === 0) return;
    setActive({ type: active.type, index: active.index - 1 });
  }

  const choiceBox = (
    <Modal visible={choiceOpen} transparent animationType="fade" statusBarTranslucent onRequestClose={skip}>
      <View style={styles.choiceBackdrop}>
        <View
          accessibilityViewIsModal
          accessibilityLabel="Take a tour"
          style={[styles.choiceCard, { backgroundColor: colors.bg, borderColor: colors.border }]}>
          <Text style={[styles.choiceTitle, { color: colors.text }]} accessibilityRole="header">
            Take a Tour?
          </Text>
          <Text style={[styles.choiceText, { color: colors.textSecondary }]}>
            See how My Words Matter works — pick whichever fits your time:
          </Text>
          <ChoiceButton
            label="Quick Tour"
            detail="A few key features, fast"
            onPress={() => choose('quick')}
            bg={colors.accentStrong}
            fg={colors.buttonPrimaryText}
          />
          <ChoiceButton
            label="Full Tour"
            detail="Everything the app can do"
            onPress={() => choose('full')}
            bg={colors.accentStrong}
            fg={colors.buttonPrimaryText}
          />
          <Pressable onPress={skip} accessibilityRole="button" style={styles.skipButton}>
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip for now</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );

  if (!active || !step) {
    return choiceBox;
  }

  // Between steps (while the next page opens): keep the screen dimmed.
  if (readyKey !== stepKey) {
    return (
      <>
        {choiceBox}
        <View style={[styles.dim, StyleSheet.absoluteFill]} />
      </>
    );
  }

  // The lit-up box (kept on screen) and four dark panels around it.
  const box = rect
    ? {
        left: Math.max(rect.x - PAD, 0),
        top: Math.max(rect.y - PAD, 0),
        right: Math.min(rect.x + rect.width + PAD, screenWidth),
        bottom: Math.min(rect.y + rect.height + PAD, screenHeight - insets.bottom),
      }
    : null;
  // Put the card wherever it won't cover the lit-up part.
  const cardAtTop = box ? (box.top + box.bottom) / 2 > screenHeight / 2 : false;
  const isLast = active.index === steps.length - 1;

  return (
    <>
      {choiceBox}
      <View style={StyleSheet.absoluteFill}>
        {box ? (
          <>
            <View style={[styles.dim, { top: 0, left: 0, right: 0, height: box.top }]} />
            <View style={[styles.dim, { top: box.bottom, left: 0, right: 0, bottom: 0 }]} />
            <View style={[styles.dim, { top: box.top, left: 0, width: box.left, height: box.bottom - box.top }]} />
            <View
              style={[
                styles.dim,
                { top: box.top, left: box.right, right: 0, height: box.bottom - box.top },
              ]}
            />
            <View
              style={[
                styles.outline,
                {
                  top: box.top,
                  left: box.left,
                  width: box.right - box.left,
                  height: box.bottom - box.top,
                  borderColor: colors.focus,
                },
              ]}
            />
          </>
        ) : (
          <View style={[styles.dim, StyleSheet.absoluteFill]} />
        )}

        <View
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
          style={[
            styles.stepCard,
            cardAtTop ? { top: insets.top + 16 } : { bottom: insets.bottom + 16 },
            { backgroundColor: colors.bg, borderColor: colors.border },
          ]}>
          <View style={styles.stepTopRow}>
            <Text style={[styles.progress, { color: colors.textMuted }]}>
              {active.index + 1} of {steps.length}
            </Text>
            <Pressable
              onPress={() => endTour(false)}
              accessibilityRole="button"
              accessibilityLabel="End tour"
              hitSlop={8}
              style={styles.closeButton}>
              <Text style={[styles.closeText, { color: colors.text }]}>✕</Text>
            </Pressable>
          </View>
          <Text style={[styles.stepTitle, { color: colors.text }]} accessibilityRole="header">
            {step.title}
          </Text>
          <Text style={[styles.stepText, { color: colors.textSecondary }]}>{step.description}</Text>
          <View style={styles.stepButtons}>
            {active.index > 0 ? (
              <Pressable
                onPress={back}
                accessibilityRole="button"
                style={[styles.navButton, { backgroundColor: colors.bg, borderColor: colors.border }]}>
                <Text style={[styles.navText, { color: colors.text }]}>← Back</Text>
              </Pressable>
            ) : (
              <View />
            )}
            <Pressable
              onPress={next}
              accessibilityRole="button"
              style={[styles.navButton, { backgroundColor: colors.accentStrong, borderColor: colors.accentStrong }]}>
              <Text style={[styles.navText, { color: colors.buttonPrimaryText }]}>
                {isLast ? 'Finish!' : 'Next →'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </>
  );
}

function ChoiceButton({
  label,
  detail,
  onPress,
  bg,
  fg,
}: {
  label: string;
  detail: string;
  onPress: () => void;
  bg: string;
  fg: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${detail}`}
      style={({ pressed }) => [styles.choiceOption, { backgroundColor: bg, borderColor: bg, opacity: pressed ? 0.85 : 1 }]}>
      <Text style={[styles.choiceOptionLabel, { color: fg }]}>{label}</Text>
      <Text style={[styles.choiceOptionDetail, { color: fg }]}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choiceBackdrop: {
    flex: 1,
    backgroundColor: DIM,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  choiceCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    borderWidth: 2,
    paddingVertical: 32,
    paddingHorizontal: 24,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  choiceTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: 8,
  },
  choiceText: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  choiceOption: {
    minHeight: 64,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  choiceOptionLabel: {
    fontFamily: Fonts.bold,
    fontSize: 17.6,
  },
  choiceOptionDetail: {
    fontFamily: Fonts.medium,
    fontSize: 13.6,
    opacity: 0.9,
  },
  skipButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15.2,
    textDecorationLine: 'underline',
  },
  dim: {
    position: 'absolute',
    backgroundColor: DIM,
  },
  outline: {
    position: 'absolute',
    borderWidth: 3,
    borderRadius: 12,
  },
  stepCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderWidth: 2,
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  stepTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progress: {
    fontFamily: Fonts.semiBold,
    fontSize: 13.6,
  },
  closeButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 18,
  },
  stepTitle: {
    fontFamily: Fonts.extraBold,
    fontSize: 20,
    marginBottom: 6,
  },
  stepText: {
    fontFamily: Fonts.regular,
    fontSize: 16,
    lineHeight: 23,
    marginBottom: 16,
  },
  stepButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navText: {
    fontFamily: Fonts.bold,
    fontSize: 16,
  },
});
