import { DAY } from '$lib/const.time';
import type {
  DurationEventFilterMetadata,
  EventFilterFunc,
  IEventFilter,
} from '$lib/types/ics-event-filter';
import { eventRange } from './helpers';

export function buildDayDurationFilter(
  metadata: DurationEventFilterMetadata,
): IEventFilter<'duration'> {
  return {
    metadata,
    filterFunc: durationFilter(metadata.value * DAY),
  };
}

export function dayDurationFilter(
  maxDurationInDay: number,
): IEventFilter<'duration'> {
  return buildDayDurationFilter({
    type: 'duration',
    scope: { kind: 'all' },
    value: maxDurationInDay,
  });
}

function durationFilter(maxDurationMs: number): EventFilterFunc {
  return (ev) => {
    const range = eventRange(ev);
    const duration = range.end - range.start;
    return duration <= maxDurationMs;
  };
}
