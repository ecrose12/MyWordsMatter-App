// The nine categories on the Home screen. Names and ids match the website
// (lib/categories.js), so a link like /category/single-pec-selector means
// the same thing in both places.

import type { CategoryIconName } from '@/components/category-icons';

export type Category = {
  id: CategoryIconName;
  name: string;
  // Which screen layout this category uses. Only 'single-select' is built so far.
  template:
    | 'single-select'
    | 'sentence-creator'
    | 'emergency'
    | 'schedule'
    | 'weekly-chore'
    | 'dual-box';
  // First / Then and Consequence / Reward: the two box names, and the
  // sentence that is spoken once both boxes have a card.
  labels?: [string, string];
  sentence?: (a: string, b: string) => string;
  // Sentence Creator: the most words a sentence can have.
  maxWords?: number;
  // Schedules: the section names (Morning/Afternoon/Evening, or the days of the week).
  scheduleRows?: string[];
};

export const CATEGORIES: Category[] = [
  { id: 'single-pec-selector', name: 'Single PEC Selector', template: 'single-select' },
  { id: 'sentence-creator', name: 'Sentence Creator', template: 'sentence-creator', maxWords: 20 },
  { id: 'emergency-cards', name: 'In An Emergency', template: 'emergency' },
  { id: 'todays-schedule', name: "Today's Schedule", template: 'schedule' },
  { id: 'daily-schedule', name: 'Daily Task Checklist', template: 'schedule' },
  { id: 'chore-list', name: 'Detailed Daily Chore List', template: 'schedule' },
  {
    id: 'weekly-chore-list',
    name: 'Weekly Chore List',
    template: 'weekly-chore',
    scheduleRows: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  {
    id: 'first-then',
    name: 'First / Then',
    template: 'dual-box',
    labels: ['First', 'Then'],
    sentence: (a, b) => `First ${a}, Then ${b}.`,
  },
  {
    id: 'consequence-reward',
    name: 'Consequence / Reward',
    template: 'dual-box',
    labels: ['Consequence', 'Reward'],
    sentence: (a, b) => `If ${a}, then ${b}.`,
  },
];

export function getCategory(id: string | undefined) {
  return CATEGORIES.find((category) => category.id === id);
}
