import type { EventFilterPreset } from '$lib/types/filter-data';
import { invoke } from '@tauri-apps/api/core';

export function resetStore(): Promise<void> {
  return invoke<void>('reset_event_filter_preset_data');
}

export function saveFilters(preset: EventFilterPreset) {
  return invoke('add_event_filter_preset', { preset });
}

export function readFilters(): Promise<EventFilterPreset[]> {
  return invoke('read_event_filter_preset');
}
