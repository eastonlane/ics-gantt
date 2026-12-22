import type { CalendarContent } from '$lib/types/calendar-content';
import { writable } from 'svelte/store';

export const calendarContentState = writable<CalendarContent[]>([]);

export function upsertCalendarContent(content: CalendarContent) {
  calendarContentState.update((state) => [
    ...state.filter(
      (x) => x.id !== content.id || x.calendarId !== content.calendarId,
    ),
    content,
  ]);
}
