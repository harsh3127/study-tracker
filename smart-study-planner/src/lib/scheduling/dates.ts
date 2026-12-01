/**
 * All dates inside the engine are 'YYYY-MM-DD' strings representing the
 * calendar date in the plan's timezone. Never use JS Date for arithmetic
 * unless it's a UTC-safe trick like the ones below.
 */

const MS_PER_DAY = 86_400_000;

/** Parse 'YYYY-MM-DD' → UTC midnight Date (never shifts the calendar day). */
export function utcDate(iso: string): Date {
  return new Date(iso + 'T00:00:00Z');
}

/** Format a UTC-midnight Date back to 'YYYY-MM-DD'. */
export function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Add N calendar days to an ISO date. */
export function addDays(iso: string, days: number): string {
  return toIso(new Date(utcDate(iso).getTime() + days * MS_PER_DAY));
}

/** ISO weekday 1=Mon..7=Sun for an ISO date. */
export function isoWeekday(iso: string): number {
  const js = utcDate(iso).getUTCDay(); // 0=Sun, 6=Sat
  return js === 0 ? 7 : js;
}

/** Weekday name ("Monday", etc.) for an ISO date. */
export function weekdayName(iso: string): string {
  return utcDate(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
}

/** Difference in whole calendar days (b − a). */
export function diffDays(a: string, b: string): number {
  return Math.round((utcDate(b).getTime() - utcDate(a).getTime()) / MS_PER_DAY);
}

/** Lexicographic compare is safe for ISO dates. */
export function maxIso(a: string, b: string): string {
  return a >= b ? a : b;
}

/**
 * Convert a (ISO date, hour, timezone) triple to an ISO-8601 timestamp
 * WITHOUT relying on Intl construction quirks: we build the local time as
 * a "fake UTC" wall clock, then subtract the timezone offset.
 *
 * This is deterministic and works in Node + browser.
 */
export function zonedTimestamp(
  isoDate: string,
  hour: number,
  minute: number,
  timezone: string,
): string {
  // Build the wall-clock instant as if it were UTC.
  const wall = new Date(
    `${isoDate}T${pad(hour)}:${pad(minute)}:00Z`,
  );

  // Find the offset the timezone had at that instant.
  const offsetMs = getTimezoneOffsetMs(wall, timezone);

  // Shift wall-clock → true UTC instant.
  const utc = new Date(wall.getTime() - offsetMs);
  return utc.toISOString();
}

/**
 * Given a UTC Date, return the timezone offset in ms at that instant
 * using Intl. Positive offset means the timezone is AHEAD of UTC.
 */
function getTimezoneOffsetMs(utc: Date, timezone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = dtf.formatToParts(utc);
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0);
  const asIfUtc = Date.UTC(
    get('year'), get('month') - 1, get('day'),
    get('hour'), get('minute'), get('second'),
  );
  return asIfUtc - utc.getTime();
}

function pad(n: number): string {
  return n.toString().padStart(2, '0');
}