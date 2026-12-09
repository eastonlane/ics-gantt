import { CalendarStore } from '$lib/stores';
import type { AppIcsCalendar, StoredCalendar } from '$lib/types/calendar-data';
import { writable } from 'svelte/store';
import { convertIcsCalendar } from 'ts-ics';

export const storedCalendarState = writable<StoredCalendar[]>([]);
export const appCalendarState = writable<AppIcsCalendar[]>([]); // TODO: lazy load ics calendar

let inited = false;
export function initCalendarState() {
  if (inited) {
    return;
  }
  storedCalendarState.subscribe((stored) => {
    Promise.all(
      stored.map(async (calendar) => {
        const icsContent = new TextDecoder().decode(
          await CalendarStore.readIcsContents(calendar),
        );
        const icsCalendar = convertIcsCalendar(undefined, icsContent);
        return {
          ...calendar,
          icsCalendar,
          created: new Date(calendar.created),
        } as AppIcsCalendar;
      }),
    ).then((x) => appCalendarState.set(x));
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
