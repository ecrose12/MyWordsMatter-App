// Reads words out loud with the phone's voice, in the language chosen on the
// Settings page. Same idea as the website's Speak button: anything already
// being spoken stops first, so taps never pile up.

import * as Speech from 'expo-speech';

import { loadTtsLanguage } from '@/lib/settings';

export async function speakText(text: string) {
  const language = await loadTtsLanguage();
  await Speech.stop();
  Speech.speak(text, { language });
}
