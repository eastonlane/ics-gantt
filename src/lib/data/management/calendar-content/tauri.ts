import { upsertCalendarContent } from '$lib/states/calendar-content';
import { CalendarContentStore } from '$lib/stores';
import type { StoredCalendar } from '$lib/types/calendar-data';
import { convertIcsCalendar } from 'ts-ics';

export async function loadCalendarContent(
  calendar: StoredCalendar,
): Promise<void> {
  await CalendarContentStore.tauri.requestSyncCalendar(calendar.id);
  const result = await CalendarContentStore.tauri.readCalendarContent(calendar);
  if (!result.ok) {
    return;
  }
  const storedContent = result.data;
  if (storedContent) {
    const events =
      convertIcsCalendar(
        undefined,
        new TextDecoder().decode(new Int8Array(storedContent.content)),
      ).events ?? [];
    upsertCalendarContent({
      id: storedContent.calendarId,
      calendarId: storedContent.calendarId,
      etag: storedContent.etag,
      hash: storedContent.hash,
      created: storedContent.created,
      updated: storedContent.updated,
      events,
    });
  }
}
