import { describe, it, expect } from 'vitest';
import { calculateWeeklyPay, projectSeasonalEarnings } from '../../src/services/salary.service.js';

describe('calculateWeeklyPay — required spec example', () => {
  it('matches the spec: $20/hr, 60 hrs/week, non-exempt => $1,400 total', () => {
    const result = calculateWeeklyPay({ hourlyWage: 20, weeklyHours: 60 });
    expect(result.regularHours).toBe(40);
    expect(result.overtimeHours).toBe(20);
    expect(result.regularPay).toBe(800); // 40 * 20
    expect(result.overtimeRate).toBe(30); // 20 * 1.5
    expect(result.overtimePay).toBe(600); // 20 * 30
    expect(result.totalWeeklyGrossPay).toBe(1400);
    expect(result.warning).toMatch(/verify/i);
  });

  it('flat-rate mode is explicitly labeled as not automatically lawful', () => {
    const result = calculateWeeklyPay({ hourlyWage: 20, weeklyHours: 60, assumeNonExempt: false });
    expect(result.totalWeeklyGrossPay).toBe(1200); // 60 * 20, flat
    expect(result.warning).toMatch(/not automatically lawful/i);
  });

  it('no overtime when hours are 40 or fewer', () => {
    const result = calculateWeeklyPay({ hourlyWage: 20, weeklyHours: 40 });
    expect(result.overtimeHours).toBe(0);
    expect(result.totalWeeklyGrossPay).toBe(800);
  });

  it('rejects invalid inputs', () => {
    expect(() => calculateWeeklyPay({ hourlyWage: 0, weeklyHours: 40 })).toThrow();
    expect(() => calculateWeeklyPay({ hourlyWage: 20, weeklyHours: -5 })).toThrow();
  });
});

describe('projectSeasonalEarnings', () => {
  it('computes a seasonal gross and carries a disclaimer', () => {
    const result = projectSeasonalEarnings({ weeklyGrossPay: 1400, employmentWeeks: 21 });
    expect(result.grossSeasonal).toBe(29400);
    expect(result.disclaimer).toMatch(/not.*precise/i);
  });

  it('rejects zero or negative employment weeks', () => {
    expect(() => projectSeasonalEarnings({ weeklyGrossPay: 1000, employmentWeeks: 0 })).toThrow();
  });
});
