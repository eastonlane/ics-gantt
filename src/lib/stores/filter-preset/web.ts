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

export function removeFilters(idList: string[]): void {
  const stored = localStorage.getItem(filterStorageKey);
  if (!stored?.length) {
    return;
  }
  const list: EventFilterPreset[] = JSON.parse(stored);
  localStorage.setItem(
    filterStorageKey,
    JSON.stringify(list.filter((x) => !idList.includes(x.id))),
  );
}

export function updateFilterPreset(
  id: string,
  { name }: EventFilterPreset,
): void {
  const stored = localStorage.getItem(filterStorageKey);
  if (!stored?.length) {
    return;
  }
  const list: EventFilterPreset[] = JSON.parse(stored);
  localStorage.setItem(
    filterStorageKey,
    JSON.stringify(list.map((x) => (x.id !== id ? x : { ...x, name }))),
  );
}
