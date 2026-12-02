import { describe, it, expect } from 'vitest';
import {
  calculateFilingWindow,
  calculateRecommendedPwdFilingDate,
  isPwdValidForFiling,
  buildTimeline,
  DATE_CLASSIFICATIONS
} from '../../src/services/timeline.service.js';

describe('calculateFilingWindow — required spec test cases', () => {
  it('June 1, 2027 -> March 3, 2027 through March 18, 2027', () => {
    const w = calculateFilingWindow('2027-06-01');
    expect(w.earliestFilingDate).toBe('2027-03-03');
    expect(w.latestFilingDate).toBe('2027-03-18');
  });

  it('April 1, 2027 -> January 1, 2027 through January 16, 2027', () => {
    const w = calculateFilingWindow('2027-04-01');
    expect(w.earliestFilingDate).toBe('2027-01-01');
    expect(w.latestFilingDate).toBe('2027-01-16');
  });

  it('May 1, 2027 -> January 31, 2027 through February 15, 2027', () => {
    const w = calculateFilingWindow('2027-05-01');
    expect(w.earliestFilingDate).toBe('2027-01-31');
    expect(w.latestFilingDate).toBe('2027-02-15');
  });

  it('July 1, 2027 -> April 2, 2027 through April 17, 2027', () => {
    const w = calculateFilingWindow('2027-07-01');
    expect(w.earliestFilingDate).toBe('2027-04-02');
    expect(w.latestFilingDate).toBe('2027-04-17');
  });

  it('every window result is classified as a regulatory deadline', () => {
    const w = calculateFilingWindow('2027-06-01');
    expect(w.classification).toBe(DATE_CLASSIFICATIONS.REGULATORY_DEADLINE);
    expect(w.source).toMatch(/655\.15/);
  });

  it('rejects invalid or missing employment start dates', () => {
    expect(() => calculateFilingWindow('bad-date')).toThrow();
    expect(() => calculateFilingWindow(undefined)).toThrow();
  });

  it('handles a leap-year start date without drift', () => {
    const w = calculateFilingWindow('2028-03-01');
    // 2028 is a leap year; crossing Feb 29 must not shift the result by a day.
    expect(w.earliestFilingDate).toBe('2027-12-02');
    expect(w.latestFilingDate).toBe('2027-12-17');
  });
});

describe('calculateRecommendedPwdFilingDate — V2 spec worked example', () => {
  it('June 1, 2027 -> recommended ETA-9141 filing date of January 2, 2027', () => {
    const result = calculateRecommendedPwdFilingDate('2027-06-01');
    expect(result.recommendedDate).toBe('2027-01-02');
    expect(result.classification).toBe(DATE_CLASSIFICATIONS.PLANNING_ESTIMATE);
  });

  it('is explicitly labeled a planning recommendation, not a legal deadline', () => {
    const result = calculateRecommendedPwdFilingDate('2027-06-01');
    expect(result.note).toMatch(/not a legal deadline/i);
  });

  it('supports a custom minimum lead time', () => {
    const result = calculateRecommendedPwdFilingDate('2027-06-01', { minDaysBeforeFilingWindow: 30 });
    expect(result.recommendedDate).toBe('2027-02-01'); // March 3 - 30 days
  });
});

describe('isPwdValidForFiling', () => {
  it('returns valid:true when the filing date falls within the PWD validity window', () => {
    const result = isPwdValidForFiling('2027-01-01', '2027-12-31', '2027-03-10');
    expect(result.valid).toBe(true);
  });

  it('returns valid:false when the filing date is before the PWD validity start', () => {
    const result = isPwdValidForFiling('2027-04-01', '2027-12-31', '2027-03-10');
    expect(result.valid).toBe(false);
  });

  it('returns valid:false when the filing date is after the PWD validity end', () => {
    const result = isPwdValidForFiling('2027-01-01', '2027-02-28', '2027-03-10');
    expect(result.valid).toBe(false);
  });

  it('returns valid:null (not false) when validity dates are not yet recorded', () => {
    const result = isPwdValidForFiling(null, null, '2027-03-10');
    expect(result.valid).toBeNull();
  });
});

describe('buildTimeline', () => {
  const base = {
    employmentStartDate: '2027-06-01',
    employmentEndDate: '2027-10-31',
    targetArrivalDate: '2027-05-28'
  };

  it('builds a standard-scenario timeline with events in chronological order', () => {
    const result = buildTimeline(base);
    expect(result.scenario).toBe('standard');
    const dates = result.events.map((e) => e.date);
    const sorted = [...dates].sort();
    expect(dates).toEqual(sorted);
  });

  it('every event carries a classification', () => {
    const result = buildTimeline(base);
    for (const event of result.events) {
      expect(Object.values(DATE_CLASSIFICATIONS)).toContain(event.classification);
    }
  });

  it('includes the regulatory filing window dates verbatim', () => {
    const result = buildTimeline(base);
    const open = result.events.find((e) => e.key === 'filing_window_opens');
    const close = result.events.find((e) => e.key === 'filing_window_closes');
    expect(open.date).toBe('2027-03-03');
    expect(close.date).toBe('2027-03-18');
    expect(open.classification).toBe(DATE_CLASSIFICATIONS.REGULATORY_DEADLINE);
  });

  it('delayed scenario pushes estimated events later than optimistic', () => {
    const optimistic = buildTimeline({ ...base, scenario: 'optimistic' });
    const delayed = buildTimeline({ ...base, scenario: 'delayed' });
    const key = 'petition_decision_estimate';
    const optDate = optimistic.events.find((e) => e.key === key).date;
    const delDate = delayed.events.find((e) => e.key === key).date;
    expect(delDate > optDate).toBe(true);
  });

  it('premium processing shortens the USCIS decision estimate vs regular processing', () => {
    const regular = buildTimeline({ ...base, premiumProcessing: false });
    const premium = buildTimeline({ ...base, premiumProcessing: true });
    const key = 'petition_decision_estimate';
    const regDate = regular.events.find((e) => e.key === key).date;
    const premDate = premium.events.find((e) => e.key === key).date;
    expect(premDate <= regDate).toBe(true);
  });

  it('throws when employment end date precedes start date', () => {
    expect(() =>
      buildTimeline({ employmentStartDate: '2027-06-01', employmentEndDate: '2027-01-01' })
    ).toThrow();
  });

  it('throws when employment start date is missing', () => {
    expect(() => buildTimeline({})).toThrow();
  });

  it('always carries the non-guarantee disclaimer', () => {
    const result = buildTimeline(base);
    expect(result.disclaimer).toMatch(/not a guarantee/i);
  });
});
