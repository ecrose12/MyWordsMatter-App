// The steps of "Take a Tour", copied from mywordsmatter.app (lib/tourSteps.js)
// so the app and the website tell people the same thing.
//
// Each step says which page it belongs to (`path`). The tour goes to that
// page automatically. If the step has a `target`, that part of the screen
// is lit up (the same name is used on a <TourTarget> in the screen's code).
// Steps without a target just show their card on that page.

export type TourPath = '/' | '/about' | '/team' | '/coming-soon' | '/settings' | '/resources' | '/support' | '/account';

export type TourTargetId = 'nav-trigger' | 'theme-toggle' | 'account-badge' | 'intro-button' | 'category-grid';

export type TourStep = {
  path: TourPath;
  target?: TourTargetId;
  requiresAuth?: boolean; // only shown when a parent/teacher is signed in
  title: string;
  description: string;
};

export const QUICK_TOUR_STEPS: TourStep[] = [
  {
    path: '/',
    target: 'nav-trigger',
    title: 'Main Menu',
    description: 'Tap here anytime to find Settings, your Account, Resource Links, and more.',
  },
  {
    path: '/',
    target: 'theme-toggle',
    title: 'Light / Dark Mode',
    description: 'Tap the light bulb to switch between light and dark themes.',
  },
  {
    path: '/',
    target: 'account-badge',
    title: 'Your Account',
    description:
      "Shows whether you're signed in, and as what type of account. Tap it to go to Settings.",
  },
  {
    path: '/',
    target: 'intro-button',
    title: 'Introduce Myself',
    description: 'Tap this to speak a short introduction out loud — great for meeting someone new.',
  },
  {
    path: '/',
    target: 'category-grid',
    title: 'Choose a Category',
    description:
      'Every communication tool lives here — schedules, emergency cards, sentence building, and more. Tap any card to open it.',
  },
];

export const FULL_TOUR_STEPS: TourStep[] = [
  ...QUICK_TOUR_STEPS,
  {
    path: '/about',
    title: 'About My Words Matter',
    description: 'Learn about our mission and why this app was built.',
  },
  {
    path: '/team',
    title: 'Meet the Creators',
    description: 'See who built this app and a bit about their backgrounds.',
  },
  {
    path: '/coming-soon',
    title: 'Coming Soon',
    description: "A look at features we're planning to build next.",
  },
  {
    path: '/settings',
    title: 'Appearance',
    description: 'Switch between light and dark mode here too, if you prefer.',
  },
  {
    path: '/settings',
    title: 'Text-to-Speech Language',
    description: 'Choose which language and accent is used when the app speaks out loud.',
  },
  {
    path: '/settings',
    title: 'PEC Card Search Style',
    description: 'Choose whether picture cards are found by typing a search, or by browsing categories.',
  },
  {
    path: '/settings',
    title: 'Device Pairing',
    description:
      "Parents and teachers can generate a code here to link a child's or student's device — no email or login needed for them.",
  },
  {
    path: '/resources',
    title: 'Resource Links',
    description: 'Helpful external resources for social stories, PECS, and visual supports.',
  },
  {
    path: '/support',
    title: 'Contact Support',
    description: 'Have a question or run into a problem? Send us a message right here.',
  },
  {
    path: '/account',
    requiresAuth: true,
    title: 'My Account',
    description: "See which email you're signed in with, and sign out from here.",
  },
  {
    path: '/account',
    requiresAuth: true,
    title: 'Paired Devices & Saved Data',
    description:
      'See every device paired to your account, and exactly which saved schedules or cards belong to each one.',
  },
];
