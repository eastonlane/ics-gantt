import type { EventFilterPreset } from '$lib/types/filter-data';

const filterStorageKey = 'filters';

export function resetStore(): void {
  localStorage.removeItem(filterStorageKey);
}

export function saveFilters(filterPreset: EventFilterPreset): void {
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
