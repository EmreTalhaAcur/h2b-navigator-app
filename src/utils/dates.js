/**
 * Date-only arithmetic helpers.
 *
 * All functions operate on calendar dates (no time-of-day, no local
 * timezone) by anchoring to UTC midnight. This avoids DST and local-timezone
 * drift when adding/subtracting whole days or formatting a date that should
 * read the same regardless of which timezone the browser is in.
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Parse 'YYYY-MM-DD' into a UTC-anchored Date. Throws on invalid input. */
export function parseISODate(isoString) {
  if (typeof isoString !== 'string' || !ISO_DATE_RE.test(isoString)) {
    throw new RangeError(`Invalid ISO date: ${String(isoString)}`);
  }
  const date = new Date(`${isoString}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`Invalid ISO date: ${isoString}`);
  }
  // Reject dates like 2027-02-30 that Date() silently rolls forward.
  const [y, m, d] = isoString.split('-').map(Number);
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    throw new RangeError(`Invalid calendar date: ${isoString}`);
  }
  return date;
}

/** Format a UTC-anchored Date back to 'YYYY-MM-DD'. */
export function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

/** Add (or subtract, with a negative number) whole calendar days. */
export function addDays(isoString, days) {
  const date = parseISODate(isoString);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

export function subDays(isoString, days) {
  return addDays(isoString, -days);
}

/** Inclusive day count between two ISO dates (end - start, in days). */
export function diffDays(startIso, endIso) {
  const start = parseISODate(startIso);
  const end = parseISODate(endIso);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
}

export function isBefore(aIso, bIso) {
  return parseISODate(aIso).getTime() < parseISODate(bIso).getTime();
}

export function isAfter(aIso, bIso) {
  return parseISODate(aIso).getTime() > parseISODate(bIso).getTime();
}

export function todayISO(clock = new Date()) {
  return clock.toISOString().slice(0, 10);
}

/** Days remaining from `fromIso` (default today) until `toIso`. Negative if past. */
export function daysUntil(toIso, fromIso = todayISO()) {
  return diffDays(fromIso, toIso);
}

export function isValidISODate(isoString) {
  try {
    parseISODate(isoString);
    return true;
  } catch {
    return false;
  }
}

/** Locale-aware display formatting. Defaults to en-US; pass 'tr-TR' for Turkish. */
export function formatDisplayDate(isoString, locale = 'en-US') {
  const date = parseISODate(isoString);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  }).format(date);
}
