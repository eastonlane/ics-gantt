import type { CalendarContent } from '$lib/types/calendar-content';
import type { AppUrlCalendar } from '$lib/types/calendar-data';
import { openDB, type IDBPDatabase } from 'idb';

const DB_NAME = 'ics_gantt';
const VERSION = 1;
const COLLECTION_NAME = 'calendar_cotnent';

let db: Awaited<ReturnType<typeof openDB>>;

const upgraders: ((db: IDBPDatabase<unknown>) => void)[] = [
  (db) => {
    if (!db.objectStoreNames.contains(COLLECTION_NAME)) {
      const collection = db.createObjectStore(COLLECTION_NAME);
      collection.createIndex('calendarId_idx', 'calendarId', { unique: true });
    }
  },
];

export async function init() {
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
}

export async function readCalendarContent(
  calendar: AppUrlCalendar,
): Promise<CalendarContent | undefined> {
  return (await db.getFromIndex(
    COLLECTION_NAME,
    'calendarId_idx',
    calendar.id,
  )) as CalendarContent | undefined;
}

export async function saveCalendarContent(
  calendarContent: CalendarContent,
): Promise<void> {
  await db.put(COLLECTION_NAME, calendarContent, calendarContent.id);
}
