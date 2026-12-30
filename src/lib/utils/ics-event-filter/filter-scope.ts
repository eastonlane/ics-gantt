import type { EventFilterScopeType } from '$lib/types/ics-event-filter';

const SEPERATOR = '#';

export function toScopeMetaString(scope: EventFilterScopeType): string {
  switch (scope.kind) {
    case 'all':
      return scope.kind;
    case 'calendarSingle':
      return `${scope.kind}${SEPERATOR}${scope.calendarId}`;
  }
}

export function fromScopeMetaString(
  metaString: string,
): EventFilterScopeType | undefined {
  const splitString = metaString.split(SEPERATOR);
  if (splitString.length == 0) {
    return;
  }
  const [kind] = splitString;
  switch (kind) {
    case 'all':
      return { kind: 'all' };
    case 'calendarSingle':
      if (splitString.length < 2) {
        return;
      }
      return {
        kind: 'calendarSingle',
        calendarId: splitString[1],
      };
  }
  return;
}
