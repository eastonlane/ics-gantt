import { getCurrentEnv } from '$lib/env';
import type { AppUrlCalendar } from '$lib/types/calendar-data';
import type { IcsEvent } from 'ts-ics';
import * as web from './web';

export async function readCalendarContent(
  calendar: AppUrlCalendar,
): Promise<IcsEvent[]> {
  switch (getCurrentEnv()) {
    case 'web':
      return web.readCalendarContent(calendar);
    case 'tauri':
  }
  return [];
}
