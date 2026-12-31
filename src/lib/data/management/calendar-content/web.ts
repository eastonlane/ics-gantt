import { AppLogger } from '$lib/logger';
import { upsertCalendarContent } from '$lib/states/calendar-content';
import { CalendarContentStore, CalendarStore } from '$lib/stores';
import type { CalendarContent } from '$lib/types/calendar-content';
import type {
  StoredCalendar,
  StoredUrlCalendar,
} from '$lib/types/calendar-data';
import { newModelId } from '$lib/utils/model-id';
import { throwErrCodeIfAny } from '$lib/utils/result';
import { AsyncRateLimiter } from '@tanstack/pacer';
import { convertIcsCalendar, type IcsCalendar } from 'ts-ics';
import type { LoadCalendarContentProps } from './props';

const limiters = new Map<
  string,
  AsyncRateLimiter<typeof doLoadCalendarContent>
>();

export async function loadCalendarContent(
  calendar: StoredCalendar,
  opts: LoadCalendarContentProps,
): Promise<void> {
  if (calendar.type !== 'url') {
    return;
  }
  if (!limiters.has(calendar.id)) {
    limiters.set(
      calendar.id,
      new AsyncRateLimiter(doLoadCalendarContent, {
        limit: 3,
        window: 5000,
      }),
    );
  }
  await limiters.get(calendar.id)?.maybeExecute(calendar, opts);
}

async function doLoadCalendarContent(
  calendar: StoredUrlCalendar,
  opts: LoadCalendarContentProps,
): Promise<void> {
  const storedCalendarContent =
    await CalendarContentStore.web.readCalendarContent(calendar);

  if (!storedCalendarContent || !opts.loadInBackground) {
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
        opts.asyncLoadDoneCallback?.(content);
      }
    },
  );
}

const etagRequestHeader = 'If-None-Match';

async function syncCalendarContent(
  calendar: StoredUrlCalendar,
  storedCalendarContent?: CalendarContent,
): Promise<{ content: CalendarContent | undefined; isUpdated?: boolean }> {
  const resp = await fetch(calendar.url, {
    headers: (await isEtagSupported(calendar.url))
      ? {
          etagRequestHeader: storedCalendarContent?.etag ?? '',
        }
      : undefined,
  });
  let res: Awaited<ReturnType<typeof syncCalendarContent>>;
  switch (resp.status) {
    case 200:
      const respContent = await resp.text();
      const icsCalendar = convertIcsCalendar(undefined, respContent);
      const contentHash = hashCalendar(icsCalendar);
      if (storedCalendarContent?.hash === contentHash) {
        res = { content: storedCalendarContent };
        break;
      }
      const now = new Date().getTime();
      const content: CalendarContent = {
        id: storedCalendarContent?.id ?? (await newModelId()),
        calendarId: calendar.id,
        created: storedCalendarContent?.created ?? now,
        updated: storedCalendarContent?.updated ?? now,
        etag: resp.headers.get('ETag') || undefined,
        hash: contentHash,
        events: storedCalendarContent?.events ?? icsCalendar.events ?? [],
      };
      await CalendarContentStore.web.upsertCalendarContent(content);
      res = { content, isUpdated: true };
      break;
    case 304:
      if (!storedCalendarContent) {
        throw new Error('no stored calendar content but 304 is returned.');
      }
      res = { content: storedCalendarContent };
      break;
    default:
      throw new Error(
        `reponse not success. status: [${resp.status}], body: [${await resp.text()}]`,
      );
  }
  CalendarStore.renewSyncTime(calendar.id)
    .then(throwErrCodeIfAny)
    .catch((err) => {
      AppLogger.calendarContentLogger.error(
        'fail syncing calendar content',
        err,
      );
    });
  return res;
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
