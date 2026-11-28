// Where the app sends things to your website's server.
// The app talks to the same server as mywordsmatter.app, so both share one
// support inbox, the same accounts, and the same picture cards.
//
// Every request from the app says who is using it:
//   - Logged in: "Authorization: Bearer <login token>"
//   - A paired child's phone: "X-Device-Token: <pairing pass>"
//   - Always: "X-Client: mobile-app", so the server knows it's the app
// The website's server reads these the same way it reads its browser cookies.

import { loadDevicePass } from '@/lib/device-pass';
import { supabase } from '@/lib/supabase';

export const API_BASE_URL = 'https://mywordsmatter.app';

export function apiUrl(path: string) {
  return `${API_BASE_URL}${path}`;
}

export async function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('X-Client', 'mobile-app');

  const [{ data }, devicePass] = await Promise.all([supabase.auth.getSession(), loadDevicePass()]);
  if (data.session?.access_token) {
    headers.set('Authorization', `Bearer ${data.session.access_token}`);
  }
  if (devicePass) {
    headers.set('X-Device-Token', devicePass);
  }

  return fetch(apiUrl(path), { ...init, headers });
}

// Sends JSON and reads JSON back. Throws an Error with the server's own
// message (the website's routes reply with { error: "..." }) when it fails.
export async function apiJson<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await apiFetch(path, {
    method: init.method ?? (init.body !== undefined ? 'POST' : 'GET'),
    headers: init.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${response.status})`);
  }
  return data as T;
}
