import type { EventFilterPreset } from '$lib/types/filter-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import { invoke } from '@tauri-apps/api/core';

export async function resetStore() {
  const resp = await invoke<IpcResponse<EventFilterPreset[]>>(
    'reset_event_filter_preset_data',
  );
  if (!resp.ok) {
    throw resp.error;
  }
}

export async function saveFilters(preset: EventFilterPreset) {
  const resp = await invoke<IpcResponse<EventFilterPreset[]>>(
    'add_event_filter_preset',
    { preset },
  );
  if (!resp.ok) {
    throw resp.error;
  }
}

export async function readFilters(): Promise<EventFilterPreset[]> {
  const resp = await invoke<IpcResponse<EventFilterPreset[]>>(
    'read_event_filter_preset',
  );
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}
