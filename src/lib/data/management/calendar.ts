import { storedCalendarState } from '$lib/states/calendar';
import { CalendarStore } from '$lib/stores';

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
