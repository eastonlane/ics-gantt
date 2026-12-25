import { getCurrentEnv } from '$lib/env';
import { storedCalendarState } from '$lib/states/calendar';
import { CalendarContentStore, CalendarStore } from '$lib/stores';
import type { Result } from '$lib/types/result';
import { okResult } from '$lib/utils/result';

/**
 * Rebuild the calendar state data from the store
 */
export async function rebuildCalendarData() {
  await CalendarStore.loadStoredCalendars().then((result) => {
    if (result.ok) {
      storedCalendarState.set(result.data);
    }
  });
}

/**
 * Remove the calendar as well as the calendar content if any.
 */
export async function removeCalendarData(
  calendarId: string,
): Promise<Result<void>> {
  await CalendarStore.removeStoredCalendar(calendarId);
  switch (getCurrentEnv()) {
    case 'web':
      await CalendarContentStore.web.removeByCalendarId(calendarId);
  }
  return okResult(undefined);
}

