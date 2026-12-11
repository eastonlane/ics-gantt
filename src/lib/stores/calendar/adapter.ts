//TODO: all these operation need error check
import { getCurrentEnv } from '$lib/env';
import type {
  BaseCalendar,
  StoredCalendar,
  StoredCalendarInput,
} from '$lib/types/calendar-data';
import { newModelId } from '$lib/utils/model-id';
import * as tauri from './tauri';
import * as web from './web';

/**
 * Reset the store data, including the calendar metadata and managed ICS file(tauri mode).
 * @returns nothing
 */
export async function resetStore(): Promise<void> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.resetStore();
    case 'web':
      return web.resetStore();
  }
}

/**
 * add a new calendar to the store
 * @param input the calendare to added, allow no calendar id
 * @returns the stored calendar list after this action
 */
export async function addStoredCalendar(
  input: StoredCalendarInput,
  content?: number[], // only for file calendar
): Promise<StoredCalendar[]> {
  const calendar = await ensureCalendarId(input);
  let result: StoredCalendar[] = [];
  switch (getCurrentEnv()) {
    case 'tauri':
      result = await tauri.addStoredCalendar(calendar, content);
      break;
    case 'web':
      result = web.addStoredCalendar(calendar);
      break;
  }
  return result;
}

export async function updateStoredCalendar(
  id: string,
  value: BaseCalendar,
): Promise<StoredCalendar[]> {
  let result: StoredCalendar[] = [];
  switch (getCurrentEnv()) {
    case 'tauri':
      result = await tauri.updateStoredCalendar(id, value);
      break;
    case 'web':
      result = web.updateStoredCalendar(id, value);
      break;
  }
  return result;
}

/**
 * Remove a calendar with the given id
 * @param id The id of the calendar to remove
 * @returns The stored calendar list after remove
 */
export async function removeStoredCalendar(
  id: string,
): Promise<StoredCalendar[]> {
  let result: StoredCalendar[] = [];
  switch (getCurrentEnv()) {
    case 'tauri':
      result = await tauri.removeStoredCalendar(id);
      break;
    case 'web':
      result = web.removeStoredCalendar(id);
      break;
  }
  return result;
}

/**
 * load the calendar stored, containing only the metadata
 * @returns The tracked and stored calendars, without the contents
 */
export async function loadStoredCalendars(): Promise<StoredCalendar[]> {
  let result: StoredCalendar[];
  switch (getCurrentEnv()) {
    case 'tauri':
      result = await tauri.loadStoredCalendars();
      break;
    case 'web':
      result = web.loadStoredCalendars();
      break;
    default:
      return [];
  }
  return result;
}

async function ensureCalendarId(
  calendar: StoredCalendarInput,
): Promise<StoredCalendar> {
  const id = calendar.id?.length ? calendar.id : await newModelId();
  return {
    ...calendar,
    id,
    path: '',
  };
}
