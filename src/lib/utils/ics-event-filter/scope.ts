import type {
  CalendarIdType,
  EventFilterScopeAll,
  EventFilterScopeCalendar,
} from '$lib/types/ics-event-filter';

export function newEventFilterScopeAll(): EventFilterScopeAll {
  return {
    kind: 'all',
  };
}

export function newEventFilterScopeSingle(
  calendarId: CalendarIdType,
): EventFilterScopeCalendar {
  return {
    kind: 'single',
    calendarId,
  };
}
