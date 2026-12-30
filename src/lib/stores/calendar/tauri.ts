import type {
  BaseCalendar,
  CalendarTypeUnion,
  StoredCalendar,
} from '$lib/types/calendar-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import type { Result } from '$lib/types/result';
import { fromIpcResponse } from '$lib/utils/result';
import { invoke } from '@tauri-apps/api/core';

export async function resetStore(): Promise<Result<void>> {
  return fromIpcResponse(
    await invoke<IpcResponse<void>>('reset_calendar_data'),
  );
}

export async function addStoredCalendar(
  calendar: StoredCalendar,
  content?: number[],
): Promise<Result<void>> {
  const resp = await invoke<IpcResponse<void>>('add_calendar', {
    calendar,
    content,
  });
  return fromIpcResponse<void>(resp);
}

export async function removeStoredCalendar(id: string): Promise<Result<void>> {
  const resp = await invoke<IpcResponse<void>>('remove_calendar', {
    id,
  });
  return fromIpcResponse(resp);
}

interface UpdateCalendarDto {
  type: CalendarTypeUnion;
  name: string;
}
export async function updateStoredCalendar(
  id: string,
  value: BaseCalendar,
): Promise<Result<void>> {
  const dto: UpdateCalendarDto = { type: value.type, name: value.name };
  const resp = await invoke<IpcResponse<void>>('update_calendar', {
    id,
    calendar: dto,
  });
  return fromIpcResponse(resp);
}

export async function loadStoredCalendars(): Promise<Result<StoredCalendar[]>> {
  const resp = await invoke<IpcResponse<StoredCalendar[]>>('list_calendars');
  return fromIpcResponse(resp);
}
