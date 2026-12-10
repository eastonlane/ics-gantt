import type {
  CalendarIdType,
  EventFilterScopeAll,
  EventFilterScopeSingleCalendar,
} from '$lib/types/ics-event-filter';

export function newEventFilterScopeAll(): EventFilterScopeAll {
  return {
    kind: 'all',
  };
}

export function newEventFilterScopeSingle(
  calendarId: CalendarIdType,
): EventFilterScopeSingleCalendar {
  return {
    kind: 'calendarSingle',
    calendarId,
  };
}
