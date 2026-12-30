import type { EventFilterPreset } from '$lib/types/filter-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import type { Result } from '$lib/types/result';
import { fromIpcResponse } from '$lib/utils/result';
import { invoke } from '@tauri-apps/api/core';

export async function resetStore(): Promise<Result<void>> {
  const resp = await invoke<IpcResponse<void>>(
    'reset_event_filter_preset_data',
  );
  return fromIpcResponse(resp);
}

export async function saveFilters(
  preset: EventFilterPreset,
): Promise<Result<void>> {
  const resp = await invoke<IpcResponse<void>>('add_event_filter_preset', {
    preset,
  });
  return fromIpcResponse(resp);
}

export async function readFilters(): Promise<Result<EventFilterPreset[]>> {
  const resp = await invoke<IpcResponse<EventFilterPreset[]>>(
    'read_event_filter_preset',
  );
  return fromIpcResponse(resp);
}

export async function removeFilters(idList: string[]): Promise<Result<void>> {
  const resp = await invoke<IpcResponse<void>>(
    'remove_many_event_filter_preset',
    { id_list: idList },
  );
  return fromIpcResponse(resp);
}

interface UpdateFilterPresetDto {
  name: string;
}
export async function updateFilterPreset(
  id: string,
  filterPreset: EventFilterPreset,
): Promise<Result<void>> {
  const dto: UpdateFilterPresetDto = { name: filterPreset.name };
  const resp = await invoke<IpcResponse<void>>('update_event_filter_preset', {
    id,
    preset: dto,
  });
  return fromIpcResponse(resp);
}
