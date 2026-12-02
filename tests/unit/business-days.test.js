import { describe, it, expect } from 'vitest';
import { federalHolidays, isBusinessDay, isWeekend, isFederalHoliday, addBusinessDays, businessDaysBetween } from '../../src/utils/business-days.js';

describe('federalHolidays', () => {
  it('matches known actual 2026 federal holiday dates', () => {
    expect(federalHolidays(2026)).toEqual([
      '2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19',
      '2026-07-03', '2026-09-07', '2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25'
    ]);
  });

  it('matches known actual 2027 federal holiday dates, including weekend-observance shifts', () => {
    expect(federalHolidays(2027)).toEqual([
      '2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18',
      '2027-07-05', '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25', '2027-12-24'
    ]);
  });

  it('shifts a Saturday holiday to the preceding Friday (Independence Day 2026)', () => {
    expect(federalHolidays(2026)).toContain('2026-07-03');
    expect(federalHolidays(2026)).not.toContain('2026-07-04');
  });

  it('shifts a Sunday holiday to the following Monday (Independence Day 2027)', () => {
    expect(federalHolidays(2027)).toContain('2027-07-05');
  });
});

describe('isBusinessDay / isWeekend / isFederalHoliday', () => {
  it('flags Saturday and Sunday as weekends', () => {
    expect(isWeekend('2027-01-02')).toBe(true); // Saturday
    expect(isWeekend('2027-01-03')).toBe(true); // Sunday
    expect(isWeekend('2027-01-04')).toBe(false); // Monday
  });

  it('a federal holiday on a weekday is not a business day', () => {
    expect(isFederalHoliday('2027-01-01')).toBe(true);
    expect(isBusinessDay('2027-01-01')).toBe(false);
  });

  it('an ordinary weekday is a business day', () => {
    expect(isBusinessDay('2027-01-05')).toBe(true);
  });
});

describe('addBusinessDays', () => {
  it('skips weekends when adding business days', () => {
    // 2027-01-01 is a Friday holiday; 2027-01-04 is the next Monday.
    expect(addBusinessDays('2026-12-31', 1)).toBe('2027-01-04');
  });

  it('round-trips: addBusinessDays then businessDaysBetween agree', () => {
    const start = '2027-02-01';
    const result = addBusinessDays(start, 15);
    expect(businessDaysBetween(start, result)).toBe(15);
  });

  it('supports negative offsets (going backward)', () => {
    const forward = addBusinessDays('2027-03-01', 10);
    expect(addBusinessDays(forward, -10)).toBe('2027-03-01');
  });
});
