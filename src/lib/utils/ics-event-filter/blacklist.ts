import type {
  BlacklistEventFilterMetadata,
  CalendarIdType,
  IEventFilter,
} from '$lib/types/ics-event-filter';

export function buildCategoriesBlackFilter(
  metadata: BlacklistEventFilterMetadata,
): IEventFilter<'blacklist'> {
  return {
    metadata,
    filterFunc: (ev) =>
      ev.categories
        ? ev.categories.some((x) => metadata.value.every((y) => y !== x))
        : true,
  };
}

export function categoriesBlackFilter(
  blackList: string[] = [],
  calendarId: CalendarIdType,
): IEventFilter<'blacklist'> {
  return buildCategoriesBlackFilter({
    type: 'blacklist',
    scope: { kind: 'calendarSingle', calendarId },
    value: [...blackList],
  });
}
