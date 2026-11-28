// Finding picture cards. The app asks the same server as mywordsmatter.app,
// so search results and safety filtering are exactly the same as the website.
//
// Safe search: the server decides this, not the app, exactly like the website.
// It's on for children, students, school accounts and signed-out visitors.

import { apiJson } from '@/lib/api';

// One picture card, as the server sends it.
export type PictureCard = {
  id: string | number;
  name: string;
  imageUrl: string;
  license?: string;
};

// One of the "Browse by Category" topics (People, Food, Animals...).
export type CardTopic = {
  id: string;
  label: string;
  imageUrl: string | null;
  imageName: string | null;
};

function getJson<T>(path: string): Promise<T> {
  return apiJson<T>(path);
}

// Type-to-search, e.g. "happy".
export function searchCards(term: string) {
  return getJson<PictureCard[]>(`/api/symbols/search?q=${encodeURIComponent(term)}`);
}

// The list of topics for "Browse by Category".
export function loadTopics() {
  return getJson<CardTopic[]>('/api/pec-categories');
}

// The cards inside one topic.
export function browseTopic(topicId: string) {
  return getJson<PictureCard[]>(`/api/pec-categories/browse?category=${encodeURIComponent(topicId)}`);
}
