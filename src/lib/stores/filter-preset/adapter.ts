import { getCurrentEnv } from '$lib/env';
import type {
  EventFilterPreset,
  EventFilterPresetInput,
} from '$lib/types/filter-data';
import { newModelId } from '$lib/utils/model-id';
import * as tauri from './tauri';
import * as web from './web';

async function ensureFilterId(filterPreset: EventFilterPresetInput) {
  if (!filterPreset.id?.length) {
    filterPreset.id = await newModelId();
  }
  return filterPreset as EventFilterPreset;
}

export async function resetStore(): Promise<void> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.resetStore();
    case 'web':
      return web.resetStore();
  }
}

export async function saveFilters(filterPresetInput: EventFilterPresetInput) {
  const filterPreset = await ensureFilterId(filterPresetInput);
  switch (getCurrentEnv()) {
    case 'web':
      return web.saveFilters(filterPreset);
    case 'tauri':
      return tauri.saveFilters(filterPreset);
  }
}

export async function readFilters(): Promise<EventFilterPreset[]> {
  switch (getCurrentEnv()) {
    case 'web':
      return web.readFilters();
    case 'tauri':
      return await tauri.readFilters();
  }
}
