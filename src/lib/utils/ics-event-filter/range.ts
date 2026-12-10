import type {
  IEventFilter,
  RangeEventFilterMetadata,
} from '$lib/types/ics-event-filter';
import { type DateValue } from '@internationalized/date';
import { eventRange, hasOverlap, toEpochMs } from './helpers';

export function buildDateRangeFilter(
  metadata: RangeEventFilterMetadata,
): IEventFilter<'range'> {
  return {
    metadata,
    filterFunc: (ev) => {
      const start = metadata.start ?? -Infinity;
      const end = metadata.end ?? Infinity;
      return hasOverlap({ start, end }, eventRange(ev));
    },
  };
}

export function dateRangeFilter(
  startTime: DateValue | undefined, // inclusive
  endTime: DateValue | undefined, // inclusive
): IEventFilter<'range'> | undefined {
  if (!startTime && !endTime) {
    return;
  }
  return buildDateRangeFilter({
    type: 'range',
    scope: { kind: 'all' },
    start: startTime && toEpochMs(startTime),
    end: endTime && toEpochMs(endTime),
  });
}
