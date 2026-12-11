import type { AppUrlCalendar } from '$lib/types/calendar-data';
import type { IcsEvent } from 'ts-ics';

export async function loadCalendarContent(
  calendar: AppUrlCalendar,
): Promise<IcsEvent[]> {
  const resp = await fetch(calendar.url);
  switch (resp.status) {
    case 200:
    case 304:
    default:
      // TODO concider throwing error
      return [];
  }
}

function hash(): string {
  return '';
}
