import { eventFilterPresetState } from '$lib/states/filter-preset';
import { FilterPresetStore } from '$lib/stores';

/**
 * Rebuild the event filter preset state data from the store
 */
export async function rebuildFilterPresetData() {
  await FilterPresetStore.readFilters().then((x) => {
    eventFilterPresetState.set(x);
  });
}
