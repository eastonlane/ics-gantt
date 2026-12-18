//TODO: all these operation need error check
import { getCurrentEnv } from '$lib/env';
import type {
  BaseCalendar,
  StoredCalendar,
  StoredCalendarInput,
} from '$lib/types/calendar-data';
import type { Result } from '$lib/types/result';
import { newModelId } from '$lib/utils/model-id';
import { okResult, voidOkResult } from '$lib/utils/result';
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
): Promise<Result<void>> {
  const calendar = await ensureCalendarId(input);
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.addStoredCalendar(calendar, content);
    case 'web':
      web.addStoredCalendar(calendar);
      return voidOkResult();
  }
}

export async function updateStoredCalendar(
  id: string,
  value: BaseCalendar,
): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.updateStoredCalendar(id, value);
    case 'web':
      web.updateStoredCalendar(id, value);
      return voidOkResult();
  }
}

/**
 * Remove a calendar with the given id
 * @param id The id of the calendar to remove
 * @returns The stored calendar list after remove
 */
export async function removeStoredCalendar(id: string): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.removeStoredCalendar(id);
    case 'web':
      web.removeStoredCalendar(id);
      return voidOkResult();
  }
}

/**
 * load the calendar stored, containing only the metadata
 * @returns The tracked and stored calendars, without the contents
 */
export async function loadStoredCalendars(): Promise<Result<StoredCalendar[]>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.loadStoredCalendars();
    case 'web':
      return okResult(web.loadStoredCalendars());
  }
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
