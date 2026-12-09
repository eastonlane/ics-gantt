import type { EventFilterPresetInput } from '$lib/types/filter-data';
import type {
  CalendarIdType,
  DateNumberRange,
  EventFilter,
  EventFilterIndentity,
  EventFilterMetadataUnion,
} from '$lib/types/ics-event-filter';
import {
  buildCategoriesBlackFilter,
  buildCategoriesWhiteFilter,
  buildDateRangeFilter,
  buildDayDurationFilter,
  buildRecentDaysFilter,
} from '$lib/utils/ics-event-filter';
import type { DateValue } from '@internationalized/date';
import { endOfDay, startOfDay } from 'date-fns';
import type { IcsEvent } from 'ts-ics';

export function getFilterIdentity({
  type,
  scope,
}: EventFilterMetadataUnion): string {
  const arr: string[] = [type, scope.kind];
  switch (scope.kind) {
    case 'calendarSingle':
      arr.push(scope.calendarId);
      break;
  }
  return arr.join('');
}

export function isFilterApplicable({
  filter,
  calendarId,
}: {
  filter: EventFilter;
  calendarId?: CalendarIdType;
}): boolean {
  switch (filter.metadata.scope.kind) {
    case 'all':
      return true;
    case 'calendarSingle':
      if (!calendarId) return false;
      return filter.metadata.scope.calendarId === calendarId;
  }
}

export function isSameFilter(
  a: EventFilterIndentity,
  b: EventFilterIndentity,
): boolean {
  if (a.type !== b.type || a.scope.kind != b.scope.kind) {
    return false;
  }
  switch (a.scope.kind) {
    case 'all':
      return true;
    case 'calendarSingle':
      if (b.scope.kind !== 'calendarSingle') {
        return false;
      }
      return a.scope.calendarId === b.scope.calendarId;
  }
}

/**
 * Note that the left as right are inclusive range index.
 */
export function hasOverlap(a: DateNumberRange, b: DateNumberRange): boolean {
  return a.start <= b.end && b.start <= a.end;
}

export function eventRange(ev: IcsEvent): DateNumberRange {
  const start = ev.start.date.getTime();
  const isAllDay = ev.start.type === 'DATE'; // undefined → false → timed

  if (!ev.end) {
    return {
      start,
      end: isAllDay ? endOfDay(start).getTime() : start,
    };
  }

  const end = ev.end.date.getTime();
  return {
    start: start,
    // all-day DTEND is exclusive, convert to inclusive last millisecond
    end: isAllDay ? endOfDay(end).getTime() : end,
  };
}

export function recentRange(base: number, length: number): DateNumberRange {
  return {
    start: startOfDay(base - length).getTime(),
    end: endOfDay(base + length).getTime(),
  };
}

export function toEpochMs(dv: DateValue, timezone = 'UTC'): number {
  return dv.toDate(timezone).getTime();
}

export function newFilterPreset(
  name: string,
  filters: EventFilterMetadataUnion[],
  targetCalendarId?: string,
): EventFilterPresetInput {
  return {
    name,
    created: new Date().getTime(),
    scope: targetCalendarId
      ? { kind: 'calendarSingle', calendarId: targetCalendarId }
      : { kind: 'all' },
    filters,
  };
}

export function buildEventFilterFromMetadataList(
  metadataList: EventFilterMetadataUnion[],
): EventFilter[] {
  return metadataList.map((metadata) => {
    switch (metadata.type) {
      case 'duration':
        return buildDayDurationFilter(metadata);
      case 'recent':
        return buildRecentDaysFilter(metadata);
      case 'range':
        return buildDateRangeFilter(metadata);
      case 'blacklist':
        return buildCategoriesBlackFilter(metadata);
      case 'whitelist':
        return buildCategoriesWhiteFilter(metadata);
    }
  });
}
