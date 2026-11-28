// Keeps track of "Take a Tour": whether the Quick/Full choice is showing,
// which step the tour is on, and where the lit-up parts of the screen are.
//
// <TourTarget id="..."> wraps a part of the screen so the tour can find it
// and light it up (the ids match the `target` names in lib/tour-steps.ts).
// The tour itself (the cards you see) is drawn by components/site-tour.tsx.

import { createContext, ReactNode, RefObject, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import type { StyleProp, ViewInstance, ViewStyle } from 'react-native';

import type { TourTargetId } from '@/lib/tour-steps';

export type TourType = 'quick' | 'full';
export type ActiveTour = { type: TourType; index: number };
type TargetRef = RefObject<ViewInstance | null>;

type TourContextValue = {
  choiceOpen: boolean;
  setChoiceOpen: (open: boolean) => void;
  active: ActiveTour | null;
  setActive: (tour: ActiveTour | null) => void;
  registerTarget: (id: TourTargetId, ref: TargetRef) => () => void;
  getTarget: (id: TourTargetId) => TargetRef | undefined;
};

const TourContext = createContext<TourContextValue>({
  choiceOpen: false,
  setChoiceOpen: () => {},
  active: null,
  setActive: () => {},
  registerTarget: () => () => {},
  getTarget: () => undefined,
});

export function TourProvider({ children }: { children: ReactNode }) {
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [active, setActive] = useState<ActiveTour | null>(null);
  // Every screen draws its own header, so the same id can be on screen more
  // than once while pages are stacked. The newest one is the one to light up.
  const targets = useRef(new Map<TourTargetId, TargetRef[]>());

  const registerTarget = useCallback((id: TourTargetId, ref: TargetRef) => {
    const list = targets.current.get(id) ?? [];
    targets.current.set(id, [...list, ref]);
    return () => {
      const current = targets.current.get(id) ?? [];
      targets.current.set(
        id,
        current.filter((r) => r !== ref),
      );
    };
  }, []);

  const getTarget = useCallback((id: TourTargetId) => {
    const list = targets.current.get(id) ?? [];
    return list[list.length - 1];
  }, []);

  const value = useMemo(
    () => ({ choiceOpen, setChoiceOpen, active, setActive, registerTarget, getTarget }),
    [choiceOpen, active, registerTarget, getTarget],
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour() {
  return useContext(TourContext);
}

// Wrap part of a screen with this so the tour can light it up.
export function TourTarget({
  id,
  children,
  style,
}: {
  id: TourTargetId;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const ref = useRef<ViewInstance>(null);
  const { registerTarget } = useTour();

  useEffect(() => registerTarget(id, ref), [id, registerTarget]);

  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}
