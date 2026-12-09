import type { EventFilterPreset } from '$lib/types/filter-data';

const filterStorageKey = 'filters';

export async function resetStore() {
  localStorage.removeItem(filterStorageKey);
}

export async function saveFilters(filterPreset: EventFilterPreset) {
  const filterPresets = [...readFilters(), filterPreset];
  localStorage.setItem(filterStorageKey, JSON.stringify(filterPresets));
}

export function readFilters(): EventFilterPreset[] {
  const stored = localStorage.getItem(filterStorageKey);
  if (!stored?.length) {
    return [];
  }
  return JSON.parse(stored);
}
