// The shared behavior behind Today's Schedule, Daily Task Checklist,
// Detailed Daily Chore List and Weekly Chore List, matching the website:
//
// - A logged-in parent/teacher builds the schedule and taps Save.
// - A paired child's device shows the saved schedule. The child can't change
//   the tasks, but can check them off, and that is saved.
// - Anyone else can build one for right now, but it isn't saved and clears
//   when they leave the screen.

import { useCallback, useEffect, useState } from 'react';

import { useAuth } from '@/context/auth';
import { loadSchedule, saveCompleted, saveSchedule, ScheduleData, ScheduleItem } from '@/lib/schedules';

export type ScheduleStatus = 'loading' | 'ready' | 'saving' | 'saved' | 'error';

export function useSchedule(categoryId: string, makeBlank: () => ScheduleData) {
  const { loading: authLoading, mode } = useAuth();
  const [data, setData] = useState<ScheduleData>(makeBlank);
  const [hasSaved, setHasSaved] = useState(false);
  const [hasFamily, setHasFamily] = useState(false);
  const [status, setStatus] = useState<ScheduleStatus>('loading');
  const [saveTarget, setSaveTarget] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    setStatus('loading');
    loadSchedule(categoryId)
      .then((result) => {
        if (cancelled) return;
        setHasFamily(!!result.hasFamily);
        if (result.data) {
          setHasSaved(true);
          setData(result.data);
        } else {
          setHasSaved(false);
          setData(makeBlank());
        }
        setStatus('ready');
      })
      .catch(() => {
        if (cancelled) return;
        // Still let people build one for right now if the server can't be reached.
        setHasSaved(false);
        setData(makeBlank());
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
    // Reload when someone logs in or out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, mode, categoryId]);

  const isParent = mode === 'parent';
  const isGuestBuilding = !isParent && !hasSaved;
  const isReadOnly = !isParent && hasSaved;
  const canEdit = isParent || isGuestBuilding;

  const updateItem = useCallback((row: string, itemId: string, patch: Partial<ScheduleItem>) => {
    setData((prev) => ({
      ...prev,
      [row]: (prev[row] || []).map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  }, []);

  const setRow = useCallback((row: string, change: (items: ScheduleItem[]) => ScheduleItem[]) => {
    setData((prev) => ({ ...prev, [row]: change(prev[row] || []) }));
  }, []);

  async function toggleComplete(row: string, itemId: string, completed: boolean) {
    updateItem(row, itemId, { completed });
    if (!hasFamily) return;
    // Not a problem if this fails: the tick still shows on this screen.
    saveCompleted(categoryId, row, itemId, completed).catch(() => {});
  }

  async function save() {
    setStatus('saving');
    try {
      await saveSchedule(categoryId, data, saveTarget);
      setHasSaved(true);
      setHasFamily(true);
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  }

  return {
    data,
    status,
    hasFamily,
    isParent,
    isGuestBuilding,
    isReadOnly,
    canEdit,
    saveTarget,
    setSaveTarget,
    updateItem,
    setRow,
    toggleComplete,
    save,
  };
}
