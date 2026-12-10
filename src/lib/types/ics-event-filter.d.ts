import type { IcsEvent } from 'ts-ics';

export type EventFilterType =
  'duration' | 'recent' | 'range' | 'whitelist' | 'blacklist';

export type EventFilterScopeType =
  EventFilterScopeAll | EventFilterScopeSingleCalendar;

export type EventFilterScopeAll = { kind: 'all' };

export type EventFilterIndentity = {
  type: EventFilterType;
  scope: EventFilterScopeType;
};

export type CalendarIdType = string;

export type EventFilterScopeSingleCalendar = {
  kind: 'calendarSingle';
  calendarId: CalendarIdType;
};

export interface DurationEventFilterMetadata {
  type: 'duration';
  scope: EventFilterScopeAll;
  value: number;
}
export interface RangeEventFilterMetadata {
  type: 'range';
  scope: EventFilterScopeAll;
  start: number | undefined;
  end: number | undefined;
}
export interface RecentEventFilterMetadata {
  type: 'recent';
  scope: EventFilterScopeAll;
  value: number;
}
export interface WhitelistEventFilterMetadata {
  type: 'whitelist';
  scope: EventFilterScopeSingleCalendar;
  value: string[];
}
export interface BlacklistEventFilterMetadata {
  type: 'blacklist';
  scope: EventFilterScopeSingleCalendar;
  value: string[];
}

type EventFilterMetadataUnion =
  | DurationEventFilterMetadata
  | RangeEventFilterMetadata
  | RecentEventFilterMetadata
  | WhitelistEventFilterMetadata
  | BlacklistEventFilterMetadata;
export type IEventFilterMetadata<TType extends EventFilterType> = Extract<
  EventFilterMetadataUnion,
  { type: TType }
>;

export type EventFilterFunc = (date: IcsEvent) => boolean;

export type IEventFilter<TType extends EventFilterType> = {
  metadata: IEventFilterMetadata<TType>;
  filterFunc: EventFilterFunc;
};
export type EventFilter = {
  metadata: EventFilterMetadataUnion;
  filterFunc: EventFilterFunc;
};

export interface DateNumberRange {
  start: number; //Inclusive
  end: number; //Inclusive
}
