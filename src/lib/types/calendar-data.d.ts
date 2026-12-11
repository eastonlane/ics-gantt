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
  isVisible?: boolean;
}

export interface StoredFileCalendar extends BaseFileCalendar {
  created: number;
}

export interface BaseUrlCalendar extends Calendar {
  type: 'url';
  url: string;
}

export interface AppUrlCalendar extends BaseUrlCalendar {
  created: Date;
  lastSync: Date; // UTC
  isVisible?: boolean;
}

export interface StoredUrlCalendar extends BaseUrlCalendar {
  created: number;
  lastSync: number;
}

export type BaseCalendar = BaseFileCalendar | BaseUrlCalendar;
export type AppIcsCalendar = AppFileCalendar | AppUrlCalendar;
export type StoredCalendar = StoredFileCalendar | StoredUrlCalendar;

type StoredCalendarInput =
  | (Omit<StoredFileCalendar, 'id'> & { id?: string })
  | (Omit<StoredUrlCalendar, 'id'> & { id?: string });
