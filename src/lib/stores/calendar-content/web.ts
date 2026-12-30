import type { CalendarContent } from '$lib/types/calendar-content';
import type { StoredUrlCalendar } from '$lib/types/calendar-data';
import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'ics_gantt';
const VERSION = 1;
const COLLECTION_NAME = 'calendar_cotnent';
const IDX_CALENDAR_ID = 'calendarId_idx';

let db: Awaited<ReturnType<typeof openDB>>;

const upgraders: ((db: IDBPDatabase<unknown>) => void)[] = [
  (db) => {
    if (!db.objectStoreNames.contains(COLLECTION_NAME)) {
      const collection = db.createObjectStore(COLLECTION_NAME);
      collection.createIndex(IDX_CALENDAR_ID, 'calendarId', { unique: true });
    }
  },
];

let initPromise: Promise<void> | null = null;
export async function init() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        db = await openDB(DB_NAME, VERSION, {
          upgrade: (database, oldVersion, newVersion) => {
            upgraders
              .filter((_, idx) =>
                newVersion
                  ? idx >= oldVersion && idx < newVersion
                  : idx >= oldVersion,
              )
              .forEach((action) => action(database));
          },
        });
      } catch {
        initPromise = null;
      }
    })();
  }
  return initPromise;
}

async function ensureInit() {
  return await (initPromise ?? init());
}

export async function readCalendarContent(
  calendar: StoredUrlCalendar,
): Promise<CalendarContent | undefined> {
  await ensureInit();
  return (await db.getFromIndex(
    COLLECTION_NAME,
    IDX_CALENDAR_ID,
    calendar.id,
  )) as CalendarContent | undefined;
}

export async function upsertCalendarContent(
  calendarContent: CalendarContent,
): Promise<void> {
  await ensureInit();
  await db.put(COLLECTION_NAME, calendarContent, calendarContent.id);
}

export async function removeByCalendarId(calendarId: string): Promise<void> {
  await ensureInit();
  const content = (await db.getFromIndex(
    COLLECTION_NAME,
    IDX_CALENDAR_ID,
    calendarId,
  )) as CalendarContent | undefined;
  if (content) {
    await db.delete(COLLECTION_NAME, content.id);
  }
}
