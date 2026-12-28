// The New Year greeting of the home page (the foundation's request of 2026-12-28, Marveen 14554), as plain functions
// so node:test can run them with any date.
//
// - The day is the calendar day in Budapest, like the advent calendar's (./advent.ts).
// - The picture says 2027, so the greeting is tied to that ONE turn of the year: from 28 December 2026 to the end of
//   6 January 2027. It is gone from 7 January by itself, and it does not come back the next winter.
// - While it is shown it stands in the advent calendar's place. The calendar's own season, its stored windows and the
//   editor's switch are not touched: next December the calendar is back by itself.
import { budapestDate, publicAdvent } from './advent';
import type { AdventCalendar } from './types';

const FIRST_DAY = 20261228;
const LAST_DAY = 20270106;

/** Whether the greeting for 2027 is on the home page at the moment `now`. */
export function newYearGreetingShown(now: Date): boolean {
  const { year, month, day } = budapestDate(now);
  const date = year * 10000 + month * 100 + day;
  return date >= FIRST_DAY && date <= LAST_DAY;
}

/** What stands above the home page's hero at `now`: the greeting, or the advent calendar in its season, never both. */
export function aboveHero(calendar: AdventCalendar | undefined, now: Date): { greeting: boolean; advent: ReturnType<typeof publicAdvent> } {
  const greeting = newYearGreetingShown(now);
  return { greeting, advent: greeting ? null : publicAdvent(calendar, now) };
}
