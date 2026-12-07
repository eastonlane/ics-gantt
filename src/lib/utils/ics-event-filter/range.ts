import type { ConcreteEventFilter } from '$lib/types/ics-event-filter';
import { type DateValue } from '@internationalized/date';
import { eventRange, hasOverlap, toEpochMs } from './helpers';

export function dateRangeFilter(
  startTime: DateValue | undefined, // inclusive
  endTime: DateValue | undefined, // inclusive
): ConcreteEventFilter<'range'> | undefined {
  if (!startTime && !endTime) {
    return;
  }
  const start = startTime ? toEpochMs(startTime) : undefined;
  const end = endTime ? toEpochMs(endTime) : undefined;
  return {
    type: 'range',
    scope: { kind: 'all' },
    start,
    end,
    filterFunc: (ev) => {
      return hasOverlap(
        { start: start ?? -Infinity, end: end ?? Infinity },
        eventRange(ev),
      );
    },
  };
}
