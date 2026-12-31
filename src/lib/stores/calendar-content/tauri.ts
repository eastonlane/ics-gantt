import type { StoredCalendar } from '$lib/types/calendar-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
import type { Result } from '$lib/types/result';
import { fromIpcResponse } from '$lib/utils/result';
import { invoke } from '@tauri-apps/api/core';

interface StoredCalendarContent {
  calendarId: string;
  etag?: string;
  hash?: string;
  created: number;
  updated: number;
  last_sync?: number;
  content: number[];
}

export async function readCalendarContent({
  id,
}: StoredCalendar): Promise<Result<StoredCalendarContent | undefined>> {
  const resp = await invoke<IpcResponse<StoredCalendarContent | undefined>>(
    'read_calendar_content',
    { id },
  );
  return fromIpcResponse(resp);
}

export async function requestSyncCalendar(id: string): Promise<Result<string>> {
  const resp = await invoke<IpcResponse<string>>('sync_calendar', { id });
  return fromIpcResponse(resp);
}
