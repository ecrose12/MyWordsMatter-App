// Saving and loading schedules, chore lists and emergency cards. Uses the same
// server routes and the same saved format as the website, so a schedule a
// parent saves on the website shows up in the app, and the other way round.

import { apiJson } from '@/lib/api';
import { PictureCard } from '@/lib/picture-cards';

export type ScheduleItem = {
  id: string;
  card: PictureCard | null;
  text: string;
  completed: boolean;
};

// { "Morning": [item, item, ...], "Afternoon": [...], ... }
export type ScheduleData = Record<string, ScheduleItem[]>;

// A random id for a new row (the website uses the same kind of long random id).
export function newId() {
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0');
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-${hex()}-${hex()}${hex()}${hex()}`;
}

export function loadSchedule(categoryId: string) {
  return apiJson<{ data: ScheduleData | null; hasFamily: boolean; isParent: boolean }>(
    `/api/schedule?category_id=${encodeURIComponent(categoryId)}`,
  );
}

// Parent only. deviceId null = shared with everyone in the family.
export function saveSchedule(categoryId: string, data: ScheduleData, deviceId: string | null) {
  return apiJson('/api/schedule', { body: { category_id: categoryId, data, device_id: deviceId } });
}

// Anyone (parent or child) can check things off.
export function saveCompleted(categoryId: string, rowLabel: string, itemId: string, completed: boolean) {
  return apiJson('/api/schedule/complete', {
    body: { category_id: categoryId, row_label: rowLabel, item_id: itemId, completed },
  });
}

export type FamilyDevice = { id: string; device_name: string | null };

export async function loadFamilyDevices(): Promise<FamilyDevice[]> {
  const result = await apiJson<{ devices: FamilyDevice[] }>('/api/family/devices');
  return result.devices || [];
}
