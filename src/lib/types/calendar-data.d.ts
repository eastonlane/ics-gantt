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

export interface AppFileCalendar extends BaseFileCalendar {
  created: Date;
  updated: Date;
  isVisible?: boolean;
}

export interface StoredFileCalendar extends BaseFileCalendar {
  created: number;
  updated: number;
}

export interface BaseUrlCalendar extends Calendar {
  type: 'url';
  url: string;
}

export interface AppUrlCalendar extends BaseUrlCalendar {
  created: Date;
  updated: Date;
  lastSync: Date; // UTC
  isVisible?: boolean;
}

export interface StoredUrlCalendar extends BaseUrlCalendar {
  created: number;
  updated: number;
  lastSync: number;
}

export type BaseCalendar = BaseFileCalendar | BaseUrlCalendar;
export type AppIcsCalendar = AppFileCalendar | AppUrlCalendar;
export type StoredCalendar = StoredFileCalendar | StoredUrlCalendar;

export type CalendarTypeUnion = CalendarTypeUnion;

type StoredCalendarInput =
  | (Omit<StoredFileCalendar, 'id', 'path'> & { id?: string })
  | (Omit<StoredUrlCalendar, 'id', 'path'> & { id?: string });
