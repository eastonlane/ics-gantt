import type { AppIcsCalendar, StoredCalendar } from '$lib/types/calendar-data';
import { writable } from 'svelte/store';

export const storedCalendarState = writable<StoredCalendar[]>([]);
export const appCalendarState = writable<AppIcsCalendar[]>([]);

let inited = false;
export function initCalendarState() {
  if (inited) {
    return;
  }
  storedCalendarState.subscribe((stored) => {
    appCalendarState.set(
      stored.map((calendar) => {
        switch (calendar.type) {
          case 'file':
            return {
              ...calendar,
              created: new Date(calendar.created),
              updated: new Date(calendar.updated),
            };
          case 'url':
            return {
              ...calendar,
              created: new Date(calendar.created),
              updated: new Date(calendar.updated),
              lastSync: new Date(calendar.lastSync),
            };
        }
      }),
    );
  });
  inited = true;
}

export async function updateCalendarsVisibility(
  visiableCalendarIdList: string[],
) {
  appCalendarState.update((it) =>
    it.map(
      (calendar) =>
        (visiableCalendarIdList.find((x) => x === calendar.id)
          ? { ...calendar, isVisible: true }
          : { ...calendar, isVisible: false }) as AppIcsCalendar,
    ),
  );
}
