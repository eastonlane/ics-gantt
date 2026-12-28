export type LoadCalendarContentProps =
  | {
      loadInBackground: true;
      asyncLoadDoneCallback?: (cal: CalendarContent) => void;
    }
  | { loadInBackground: false };
