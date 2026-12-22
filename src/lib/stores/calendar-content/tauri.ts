import type { AppIcsCalendar } from '$lib/types/calendar-data';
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
  return await invoke<StoredCalendarContent | undefined>(
    'read_calendar_content',
    { id },
  );
}
