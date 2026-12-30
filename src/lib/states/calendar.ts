import type { StoredCalendar } from '$lib/types/calendar-data';
import { writable } from 'svelte/store';

export const storedCalendarState = writable<StoredCalendar[]>([]);
