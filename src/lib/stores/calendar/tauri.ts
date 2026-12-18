import type { BaseCalendar, StoredCalendar } from '$lib/types/calendar-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import { invoke } from '@tauri-apps/api/core';

export async function resetStore(): Promise<void> {
  return invoke<void>('reset_calendar_data');
}

export async function addStoredCalendar(
  calendar: StoredCalendar,
  content?: number[],
): Promise<StoredCalendar[]> {
  const resp = await invoke<IpcResponse<StoredCalendar[]>>('add_calendar', {
    calendar,
    content,
  });
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}

export async function removeStoredCalendar(
  id: string,
): Promise<StoredCalendar[]> {
  const resp = await invoke<IpcResponse<StoredCalendar[]>>('remove_calendar', {
    id,
  });
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}

export async function updateStoredCalendar(
  id: string,
  value: BaseCalendar,
): Promise<StoredCalendar[]> {
  const resp = await invoke<IpcResponse<StoredCalendar[]>>('update_calendar', {
    id,
    calendar: value,
  });
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}

export async function loadStoredCalendars(): Promise<StoredCalendar[]> {
  const resp = await invoke<IpcResponse<StoredCalendar[]>>('list_calendars');
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}

export async function saveIcsContents(
  id: string,
  contents: ArrayBuffer,
): Promise<string> {
  const resp = await invoke<IpcResponse<string>>('save_ics_file', {
    id,
    contents: Array.from(new Uint8Array(contents)),
  });
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}

export async function readIcsContents({
  path,
}: BaseCalendar): Promise<Uint8Array> {
  const resp = await invoke<IpcResponse<number[]>>('read_ics_file', { path });
  if (!resp.ok) {
    throw resp.error;
  }
  return new Uint8Array(resp.data);
}
