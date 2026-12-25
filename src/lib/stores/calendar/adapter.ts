//TODO: all these operation need error check
import { getCurrentEnv } from '$lib/env';
import type {
  BaseCalendar,
  StoredCalendar,
  StoredCalendarInput,
} from '$lib/types/calendar-data';
import type { Result } from '$lib/types/result';
import { newModelId } from '$lib/utils/model-id';
import { okResult } from '$lib/utils/result';
import * as tauri from './tauri';
import * as web from './web';

/**
 * Reset the store data, including the calendar metadata and managed ICS file(tauri mode).
 */
export async function resetStore(): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.resetStore();
    case 'web':
      return okResult(web.resetStore());
  }
}

/**
 * add a new calendar to the store
 * @param input the calendare to added, allow no calendar id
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
      return okResult(web.addStoredCalendar(calendar));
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
      return okResult(web.updateStoredCalendar(id, value));
  }
}

export async function renewSyncTime(id: string): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return { ok: false };
    case 'web':
      return okResult(web.renewSyncTime(id));
  }
}

/**
 * Remove a calendar with the given id
 * @param id The id of the calendar to remove
 */
export async function removeStoredCalendar(id: string): Promise<Result<void>> {
  switch (getCurrentEnv()) {
    case 'tauri':
      return await tauri.removeStoredCalendar(id);
    case 'web':
      return okResult(web.removeStoredCalendar(id));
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
