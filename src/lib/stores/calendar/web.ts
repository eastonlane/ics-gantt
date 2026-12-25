import type { BaseCalendar, StoredCalendar } from '$lib/types/calendar-data';

const calendarStorageKey = 'calendars';

export function resetStore() {
  localStorage.removeItem(calendarStorageKey);
}

export function addStoredCalendar(calendar: StoredCalendar): void {
  const added = loadStoredCalendars();
  added.push(calendar);
  localStorage.setItem(calendarStorageKey, JSON.stringify(added));
}

export function removeStoredCalendar(id: string): void {
  const removed = loadStoredCalendars().filter((x) => x.id !== id);
  localStorage.setItem(calendarStorageKey, JSON.stringify(removed));
}

export function updateStoredCalendar(id: string, value: BaseCalendar): void {
  const updated = loadStoredCalendars().map((x) =>
    x.id !== id ? x : { ...x, name: value.name },
  );
  localStorage.setItem(calendarStorageKey, JSON.stringify(updated));
}

export function renewSyncTime(id: string): void {
  const updated = loadStoredCalendars().map((x) =>
    x.id !== id || x.type !== 'url'
      ? x
      : { ...x, lastSync: new Date().getTime() },
  );
  localStorage.setItem(calendarStorageKey, JSON.stringify(updated));
}

export function loadStoredCalendars(): StoredCalendar[] {
  const stored = localStorage.getItem(calendarStorageKey);
  if (!stored?.length) {
    return [];
  }
  return JSON.parse(stored);
}
