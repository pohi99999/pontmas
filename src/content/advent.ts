// The advent calendar of the home page (Edina 2026-12-01, Marveen 9900), as plain functions so node:test can
// run them with any date.
//
// Rules:
// - The day is the calendar day in Budapest (Europe/Budapest), never the server's or the visitor's clock.
// - From 1 to 24 December window N opens on day N; from 25 December to 6 January (Epiphany) every window is
//   open; from 7 January to 30 November the calendar is not shown at all.
// - A window that is not open yet carries NOTHING of its content to the page: publicAdvent() leaves the text
//   and the image out on the server, so they are not in the HTML nor in the data sent to the browser.
// - A window opens only when its day has both a sentence and a published image; otherwise it stays closed with
//   "hamarosan", it never opens empty.
// - The editor's switch (enabled: false) hides the whole calendar at any time.
import { publicImage } from './public';
import { ADVENT_DAYS, type AdventCalendar, type ContentImage } from './types';

const BUDAPEST = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Budapest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** The calendar date in Budapest at the moment `now`. */
export function budapestDate(now: Date): { year: number; month: number; day: number } {
  const parts = Object.fromEntries(BUDAPEST.formatToParts(now).map((p) => [p.type, p.value]));
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day) };
}

/** Last day of the season after Christmas: 6 January, Epiphany. */
export const ADVENT_LAST_JANUARY_DAY = 6;

/**
 * Where the season is at `now`: null when the calendar is not shown; otherwise how many windows are open
 * (1..24) and which window is today's (null after the 24th).
 */
export function adventSeason(now: Date): { openUpTo: number; today: number | null } | null {
  const { month, day } = budapestDate(now);
  if (month === 12) return { openUpTo: Math.min(day, ADVENT_DAYS), today: day <= ADVENT_DAYS ? day : null };
  if (month === 1 && day <= ADVENT_LAST_JANUARY_DAY) return { openUpTo: ADVENT_DAYS, today: null };
  return null;
}

export type AdventWindow =
  | { day: number; state: 'open'; today: boolean; text: string; image: ContentImage }
  /** Its day has come, but the picture or the sentence is missing. */
  | { day: number; state: 'soon'; today: boolean }
  /** Its day has not come yet. */
  | { day: number; state: 'locked' };

/** The 24 windows as the visitor may see them at `now`, or null when the calendar is not shown. */
export function publicAdvent(advent: AdventCalendar | undefined, now: Date): { today: number | null; windows: AdventWindow[] } | null {
  if (!advent?.enabled) return null;
  const season = adventSeason(now);
  if (!season) return null;
  const windows: AdventWindow[] = [];
  for (let day = 1; day <= ADVENT_DAYS; day++) {
    if (day > season.openUpTo) {
      windows.push({ day, state: 'locked' });
      continue;
    }
    const today = day === season.today;
    const entry = advent.days.find((d) => d.day === day);
    const image = publicImage(entry?.image);
    const text = entry?.text.trim() ?? '';
    windows.push(image && text ? { day, state: 'open', today, text, image } : { day, state: 'soon', today });
  }
  return { today: season.today, windows };
}

/** What the editor shows next to a day: whether it will open on its day. */
export function adventDayStatus(entry: { text: string; image?: ContentImage } | undefined): 'kesz' | 'nincs-kep' | 'nincs-mondat' | 'ures' {
  const hasImage = !!publicImage(entry?.image);
  const hasText = !!entry?.text.trim();
  if (hasImage && hasText) return 'kesz';
  if (hasText) return 'nincs-kep';
  if (hasImage) return 'nincs-mondat';
  return 'ures';
}
