export type CalendarType = 'url' | 'file';

interface Calendar {
  id: string;
  name: string;
  path: string;
  type: CalendarType;
}

export interface BaseFileCalendar extends Calendar {
  type: 'file';
}

export interface StoredFileCalendar extends BaseFileCalendar {
  created: number;
  updated: number;
}

export interface BaseUrlCalendar extends Calendar {
  type: 'url';
  url: string;
}

export interface StoredUrlCalendar extends BaseUrlCalendar {
  created: number;
  updated: number;
  lastSync: number;
  lastModified: number;
}

export type BaseCalendar = BaseFileCalendar | BaseUrlCalendar;
export type StoredCalendar = StoredFileCalendar | StoredUrlCalendar;

export type CalendarTypeUnion = BaseCalendar['type'];

type StoredCalendarInput =
  | (Omit<StoredFileCalendar, 'id', 'path'> & { id?: string })
  | (Omit<StoredUrlCalendar, 'id', 'path'> & { id?: string });
