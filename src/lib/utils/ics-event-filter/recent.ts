import { DAY } from '$lib/const.time';
import type {
  IEventFilter,
  RecentEventFilterMetadata,
} from '$lib/types/ics-event-filter';
import { eventRange, hasOverlap, recentRange } from './helpers';

export function buildRecentDaysFilter(
  metadata: RecentEventFilterMetadata,
): IEventFilter<'recent'> {
  return {
    metadata,
    filterFunc: (ev) => {
      return hasOverlap(
        recentRange(Date.now(), DAY * metadata.value),
        eventRange(ev),
      );
    },
  };
}

export function recentDaysFilter(days: number = 7): IEventFilter<'recent'> {
  return buildRecentDaysFilter({
    type: 'recent',
    scope: { kind: 'all' },
    value: days,
  });
}
