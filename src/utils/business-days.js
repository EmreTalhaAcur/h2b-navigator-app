/**
 * U.S. federal holiday calendar and business-day arithmetic.
 *
 * Needed because some agency commitments (e.g. USCIS premium processing)
 * are expressed in business days, not calendar days, and because deadline
 * planning should distinguish "90 calendar days" from "60 business days"
 * rather than conflating them.
 *
 * Observed-holiday rule: if a fixed-date holiday falls on Saturday, it is
 * observed the preceding Friday; if it falls on Sunday, the following
 * Monday (5 U.S.C. 6103 observance convention used by OPM).
 */
import { parseISODate, toISODate, addDays } from './dates.js';

function nthWeekdayOfMonth(year, month, weekday, n) {
  // month: 1-12, weekday: 0=Sun..6=Sat, n: 1-based occurrence
  const first = new Date(Date.UTC(year, month - 1, 1));
  const firstWeekday = first.getUTCDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  const day = 1 + offset + (n - 1) * 7;
  return new Date(Date.UTC(year, month - 1, day));
}

function lastWeekdayOfMonth(year, month, weekday) {
  const last = new Date(Date.UTC(year, month, 0)); // day 0 of next month = last day of this month
  const lastWeekday = last.getUTCDay();
  const diff = (lastWeekday - weekday + 7) % 7;
  last.setUTCDate(last.getUTCDate() - diff);
  return last;
}

function observedFixedDate(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  const dow = date.getUTCDay();
  if (dow === 6) date.setUTCDate(date.getUTCDate() - 1); // Saturday -> Friday
  if (dow === 0) date.setUTCDate(date.getUTCDate() + 1); // Sunday -> Monday
  return date;
}

/** U.S. federal holidays for a given year, as 'YYYY-MM-DD' strings. */
export function federalHolidays(year) {
  const dates = [
    observedFixedDate(year, 1, 1), // New Year's Day
    nthWeekdayOfMonth(year, 1, 1, 3), // Birthday of Martin Luther King, Jr. (3rd Monday of Jan)
    nthWeekdayOfMonth(year, 2, 1, 3), // Washington's Birthday (3rd Monday of Feb)
    lastWeekdayOfMonth(year, 5, 1), // Memorial Day (last Monday of May)
    observedFixedDate(year, 6, 19), // Juneteenth
    observedFixedDate(year, 7, 4), // Independence Day
    nthWeekdayOfMonth(year, 9, 1, 1), // Labor Day (1st Monday of Sep)
    nthWeekdayOfMonth(year, 10, 1, 2), // Columbus Day (2nd Monday of Oct)
    observedFixedDate(year, 11, 11), // Veterans Day
    nthWeekdayOfMonth(year, 11, 4, 4), // Thanksgiving (4th Thursday of Nov)
    observedFixedDate(year, 12, 25) // Christmas Day
  ];
  return dates.map((d) => toISODate(d));
}

let holidayCache = new Map();
function getHolidaySet(year) {
  if (!holidayCache.has(year)) {
    holidayCache.set(year, new Set(federalHolidays(year)));
  }
  return holidayCache.get(year);
}

export function isWeekend(isoDate) {
  const dow = parseISODate(isoDate).getUTCDay();
  return dow === 0 || dow === 6;
}

export function isFederalHoliday(isoDate) {
  const year = Number(isoDate.slice(0, 4));
  return getHolidaySet(year).has(isoDate);
}

export function isBusinessDay(isoDate) {
  return !isWeekend(isoDate) && !isFederalHoliday(isoDate);
}

/** Add N business days (skipping weekends and federal holidays). N may be negative. */
export function addBusinessDays(isoDate, n) {
  let current = isoDate;
  const step = n >= 0 ? 1 : -1;
  let remaining = Math.abs(n);
  while (remaining > 0) {
    current = addDays(current, step);
    if (isBusinessDay(current)) remaining -= 1;
  }
  return current;
}

/** Count business days strictly between two dates (exclusive of start, inclusive of end), for diagnostics. */
export function businessDaysBetween(startIso, endIso) {
  let count = 0;
  let current = startIso;
  while (current !== endIso) {
    current = addDays(current, 1);
    if (isBusinessDay(current)) count += 1;
  }
  return count;
}
