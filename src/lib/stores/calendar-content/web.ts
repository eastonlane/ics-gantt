import type { AppUrlCalendar } from '$lib/types/calendar-data';
import type { IcsEvent } from 'ts-ics';

export async function readCalendarContent(
  calendar: AppUrlCalendar,
): Promise<IcsEvent[]> {
  return [];
}
