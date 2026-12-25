import { getCurrentEnv } from '$lib/env';
import type { AppIcsCalendar } from '$lib/types/calendar-data';
import * as tauri from './tauri';
import * as web from './web';

export async function loadCalendarContent(
  calendar: AppIcsCalendar,
  asyncLoadDoneCallback?: () => void,
): Promise<void> {
  switch (getCurrentEnv()) {
    case 'web':
      return web.loadCalendarContent(calendar, asyncLoadDoneCallback);
    case 'tauri':
      return tauri.loadCalendarContent(calendar);
  }
}
