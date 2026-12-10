import type {
  CalendarIdType,
  IEventFilter,
  WhitelistEventFilterMetadata,
} from '$lib/types/ics-event-filter';

export function buildCategoriesWhiteFilter(
  metadata: WhitelistEventFilterMetadata,
): IEventFilter<'whitelist'> {
  return {
    metadata,
    filterFunc: (ev) =>
      ev.categories
        ? ev.categories.some((x) => metadata.value.some((y) => y === x))
        : false,
  };
}
export function categoriesWhiteFilter(
  whiteList: string[] = [],
  calendarId: CalendarIdType,
): IEventFilter<'whitelist'> {
  return buildCategoriesWhiteFilter({
    type: 'whitelist',
    scope: { kind: 'calendarSingle', calendarId },
    value: [...whiteList],
  });
}
