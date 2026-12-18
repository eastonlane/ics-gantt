import type { EventFilterPreset } from '$lib/types/filter-data';
import { writable } from 'svelte/store';

export const eventFilterPresetState = writable<EventFilterPreset[]>([]);
