import type { IcsEvent } from 'ts-ics';

export interface CalendarContent {
  id: string;
  calendarId: string;
  etag?: string;
  hash?: string;
  events: IcsEvent[];
  created: number;
  updated: number;
}
