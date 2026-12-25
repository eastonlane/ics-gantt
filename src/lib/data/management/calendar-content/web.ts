import { upsertCalendarContent } from '$lib/states/calendar-content';
import { CalendarContentStore } from '$lib/stores';
import type { CalendarContent } from '$lib/types/calendar-content';
import type { AppIcsCalendar, AppUrlCalendar } from '$lib/types/calendar-data';
import { newModelId } from '$lib/utils/model-id';
import { createRateLimiter } from '@tanstack/svelte-pacer';
import { convertIcsCalendar, type IcsCalendar } from 'ts-ics';

const limiters = new Map<
  string,
  ReturnType<typeof createRateLimiter<typeof doLoadCalendarContent>>
>();

export async function loadCalendarContent(
  calendar: AppIcsCalendar,
  asyncLoadDoneCallback?: (cal: CalendarContent) => void,
): Promise<void> {
  if (calendar.type !== 'url') {
    return;
  }
  if (!limiters.has(calendar.id)) {
    limiters.set(
      calendar.id,
      createRateLimiter(doLoadCalendarContent, {
        limit: 3,
        window: 5000,
      }),
    );
  }
  limiters.get(calendar.id)?.maybeExecute(calendar, asyncLoadDoneCallback);
}

async function doLoadCalendarContent(
  calendar: AppUrlCalendar,
  asyncLoadDoneCallback?: (cal: CalendarContent) => void,
): Promise<void> {
  const storedCalendarContent =
    await CalendarContentStore.web.readCalendarContent(calendar);

  if (!storedCalendarContent) {
    const { content } = await syncCalendarContent(
      calendar,
      storedCalendarContent,
    );
    if (content) {
      upsertCalendarContent(content);
    }
    return;
  }

  upsertCalendarContent(storedCalendarContent);
  syncCalendarContent(calendar, storedCalendarContent).then(
    ({ content, isUpdated }) => {
      if (content && isUpdated) {
        upsertCalendarContent(content);
        asyncLoadDoneCallback?.(content);
      }
    },
  );
}

const etagRequestHeader = 'If-None-Match';

async function syncCalendarContent(
  calendar: AppUrlCalendar,
  storedCalendarContent?: CalendarContent,
): Promise<{ content: CalendarContent | undefined; isUpdated?: boolean }> {
  const resp = await fetch(calendar.url, {
    headers: (await isEtagSupported(calendar.url))
      ? {
          etagRequestHeader: storedCalendarContent?.etag ?? '',
        }
      : undefined,
  });
  switch (resp.status) {
    case 200:
      const respContent = await resp.text();
      const icsCalendar = convertIcsCalendar(undefined, respContent);
      const contentHash = hashCalendar(icsCalendar);
      if (storedCalendarContent?.hash === contentHash) {
        return { content: storedCalendarContent };
      }
      const content: CalendarContent = {
        id: storedCalendarContent?.id ?? (await newModelId()),
        calendarId: calendar.id,
        created: storedCalendarContent?.created ?? new Date().getTime(),
        updated: new Date().getTime(),
        etag: resp.headers.get('ETag') || undefined,
        hash: contentHash,
        events: storedCalendarContent?.events ?? icsCalendar.events ?? [],
      };
      await CalendarContentStore.web.saveCalendarContent(content);
      return { content, isUpdated: true };
    case 304:
      return { content: storedCalendarContent };
    default:
      throw new Error(
        `reponse not success. status: [${resp.status}], body: [${await resp.text()}]`,
      );
  }
}

async function isEtagSupported(url: string): Promise<boolean> {
  const resp = await fetch(url, {
    method: 'HEAD',
  });
  if (resp.status === 200) {
    return !!resp.headers
      .get('Access-Control-Allow-Headers')
      ?.indexOf(etagRequestHeader);
  }
  return false;
}

function hashCalendar(calendar: IcsCalendar): string {
  return hashString(JSON.stringify(calendar));
}

function hashString(input: string): string {
  let h = 0xcbf29ce4842222n;
  const M = 0xffffffffffffffffn;
  for (let i = 0; i < input.length; i++) {
    h ^= BigInt(input.charCodeAt(i) & 0xff);
    h = (h * 0x100000001b3n) & M;
  }
  return h.toString(16).padStart(16, '0');
}
