import type { AppIcsCalendar } from '$lib/types/calendar-data';
import type { IpcResponse } from '$lib/types/ipc-reponse';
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
}: AppIcsCalendar): Promise<StoredCalendarContent | undefined> {
  const resp = await invoke<IpcResponse<StoredCalendarContent | undefined>>(
    'read_calendar_content',
    { id },
  );
  if (!resp.ok) {
    throw resp.error;
  }
  return resp.data;
}
