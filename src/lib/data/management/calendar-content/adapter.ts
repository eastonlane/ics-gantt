import { getCurrentEnv } from '$lib/env';
import type { StoredCalendar } from '$lib/types/calendar-data';
import type { LoadCalendarContentProps } from './props';
import * as tauri from './tauri';
import * as web from './web';

export async function loadCalendarContent(
  calendar: StoredCalendar,
  opts: LoadCalendarContentProps = { loadInBackground: true },
): Promise<void> {
  switch (getCurrentEnv()) {
    case 'web':
      return web.loadCalendarContent(calendar, opts);
    case 'tauri':
      return tauri.loadCalendarContent(calendar);
  }
}
