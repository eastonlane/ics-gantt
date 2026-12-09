import { storedCalendarState } from '$lib/states/calendar';
import { eventfilterPresetState } from '$lib/states/filter-preset';
import { CalendarStore, FilterPresetStore } from '$lib/stores';

/**
 * Rebuild the calendar state data from the store
 */
export async function rebuildCalendarData() {
  await CalendarStore.loadStoredCalendars().then((x) => {
    storedCalendarState.set(x);
  });
}

/**
 * Rebuild the event filter preset state data from the store
 */
export async function rebuildFilterPresetData() {
  await FilterPresetStore.readFilters().then((x) => {
    eventfilterPresetState.set(x);
  });
}
