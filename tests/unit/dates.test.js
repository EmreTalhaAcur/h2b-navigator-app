import { describe, it, expect } from 'vitest';
import {
  addDays,
  subDays,
  diffDays,
  parseISODate,
  toISODate,
  isValidISODate,
  isBefore,
  isAfter
} from '../../src/utils/dates.js';

describe('date utils', () => {
  it('parses and re-serializes a plain date', () => {
    expect(toISODate(parseISODate('2027-06-01'))).toBe('2027-06-01');
  });

  it('rejects invalid calendar dates like Feb 30', () => {
    expect(() => parseISODate('2027-02-30')).toThrow();
  });

  it('rejects malformed strings', () => {
    expect(() => parseISODate('not-a-date')).toThrow();
    expect(() => parseISODate('2027/06/01')).toThrow();
    expect(() => parseISODate('')).toThrow();
    expect(() => parseISODate(undefined)).toThrow();
  });

  it('isValidISODate does not throw', () => {
    expect(isValidISODate('2027-06-01')).toBe(true);
    expect(isValidISODate('garbage')).toBe(false);
  });

  it('subtracts days across a month boundary', () => {
    expect(subDays('2027-06-01', 90)).toBe('2027-03-03');
  });

  it('subtracts days across a year boundary', () => {
    expect(subDays('2027-01-05', 10)).toBe('2026-12-26');
  });

  it('handles leap-year arithmetic (2028 is a leap year)', () => {
    // Feb 29 2028 exists; crossing it should not skip a day.
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    expect(subDays('2028-03-01', 1)).toBe('2028-02-29');
  });

  it('does not apply leap-day arithmetic in a non-leap year', () => {
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });

  it('computes diffDays correctly, including negative spans', () => {
    expect(diffDays('2027-01-01', '2027-01-16')).toBe(15);
    expect(diffDays('2027-01-16', '2027-01-01')).toBe(-15);
    expect(diffDays('2027-06-01', '2027-06-01')).toBe(0);
  });

  it('compares dates', () => {
    expect(isBefore('2027-01-01', '2027-01-02')).toBe(true);
    expect(isAfter('2027-01-02', '2027-01-01')).toBe(true);
    expect(isBefore('2027-01-01', '2027-01-01')).toBe(false);
  });
});
