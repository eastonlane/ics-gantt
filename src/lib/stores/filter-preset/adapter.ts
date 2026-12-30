import { getCurrentEnv } from '$lib/env';
import type {
  EventFilterPreset,
  EventFilterPresetInput,
} from '$lib/types/filter-data';
import type { Result } from '$lib/types/result';
import { newModelId } from '$lib/utils/model-id';
import { okResult } from '$lib/utils/result';
import * as tauri from './tauri';
import * as web from './web';

async function ensureFilterId(filterPreset: EventFilterPresetInput) {
  if (!filterPreset.id?.length) {
    filterPreset.id = await newModelId();
  }
  return filterPreset as EventFilterPreset;
}

export async function resetStore(): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.resetStore();
    case 'web':
      return okResult(web.resetStore());
  }
}

export async function saveFilters(
  filterPresetInput: EventFilterPresetInput,
): Promise<Result<void>> {
  const filterPreset = await ensureFilterId(filterPresetInput);
  switch (getCurrentEnv()) {
    case 'web':
      return okResult(web.saveFilters(filterPreset));
    case 'tauri':
      return tauri.saveFilters(filterPreset);
  }
}

export async function readFilters(): Promise<Result<EventFilterPreset[]>> {
  switch (getCurrentEnv()) {
    case 'web':
      return okResult(web.readFilters());
    case 'tauri':
      return await tauri.readFilters();
  }
}

export async function removeFilters(idList: string[]): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'web':
      return okResult(web.removeFilters(idList));
    case 'tauri':
      return await tauri.removeFilters(idList);
  }
}

export async function updateFilterPreset(
  id: string,
  filterPreset: EventFilterPreset,
): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'web':
      return okResult(web.updateFilterPreset(id, filterPreset));
    case 'tauri':
      return await tauri.updateFilterPreset(id, filterPreset);
  }
}
