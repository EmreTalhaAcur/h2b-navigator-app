import { describe, it, expect } from 'vitest';
import { evaluateRisks, RISK_SEVERITY } from '../../src/services/risk.service.js';
import { assessEmployerEligibility, assessWorkerEligibility, ELIGIBILITY_RESULTS } from '../../src/services/eligibility.service.js';

describe('risk engine', () => {
  it('flags unknown previous application status', () => {
    const risks = evaluateRisks({ previousApplicationStatusKnown: false });
    expect(risks.some((r) => r.title.includes('Previous application status'))).toBe(true);
  });

  it('flags missing employment start date', () => {
    const risks = evaluateRisks({});
    expect(risks.some((r) => r.title.includes('Employment start date is missing'))).toBe(true);
  });

  it('does not claim USCIS readiness without DOL certification', () => {
    const risks = evaluateRisks({ dolCertificationRecorded: false, uscisPetitionIntentRecorded: true });
    expect(risks.some((r) => r.category === 'uscis_review')).toBe(true);
  });

  it('flags a wage below the applicable requirement', () => {
    const risks = evaluateRisks({ proposedHourlyWage: 20, applicableWageRequirement: 22 });
    expect(risks.some((r) => r.category === 'wage_compliance' && r.severity === RISK_SEVERITY.HIGH)).toBe(true);
  });

  it('flags NY hospitality overtime verification above 40 hours', () => {
    const risks = evaluateRisks({ weeklyHours: 60, state: 'NY', industry: 'hospitality' });
    expect(risks.some((r) => r.title.includes('Overtime verification'))).toBe(true);
  });

  it('does not misclassify a J-1-only worker as a returning worker without flagging it', () => {
    const risks = evaluateRisks({ workerPriorVisaHistory: 'J-1', workerClassifiedAsReturningWorker: true });
    expect(risks.some((r) => r.title.includes('incorrectly classified'))).toBe(true);
  });

  it('flags stale or missing cap verification', () => {
    const risks = evaluateRisks({});
    expect(risks.some((r) => r.category === 'cap')).toBe(true);
  });

  it('every risk has a severity from the defined set', () => {
    const risks = evaluateRisks({ previousApplicationStatusKnown: false, weeklyHours: 60, state: 'NY', industry: 'hospitality' });
    for (const r of risks) {
      expect(Object.values(RISK_SEVERITY)).toContain(r.severity);
    }
  });
});

describe('eligibility checker', () => {
  it('flags a non-operating business as a potential concern', () => {
    const { result } = assessEmployerEligibility({ legallyOperating: false });
    expect(result).toBe(ELIGIBILITY_RESULTS.POTENTIAL_CONCERN);
  });

  it('never returns a bare "eligible" result — only the defined non-probabilistic categories', () => {
    const { result } = assessEmployerEligibility({
      legallyOperating: true,
      genuineTemporaryNeed: true,
      nonAgricultural: true,
      fullTime: true,
      canDocumentNeed: true,
      canMeetWage: true,
      canCompleteRecruitment: true,
      employmentPeriodKnown: true,
      canMeetWorkerProtections: true
    });
    expect(Object.values(ELIGIBILITY_RESULTS)).toContain(result);
  });

  it('worker without a sponsoring employer is a potential concern', () => {
    const { result } = assessWorkerEligibility({ hasSponsoringEmployer: false });
    expect(result).toBe(ELIGIBILITY_RESULTS.POTENTIAL_CONCERN);
  });

  it('worker with unresolved questions gets professional review recommended', () => {
    const { result } = assessWorkerEligibility({ hasSponsoringEmployer: true, employmentIsTemporary: true, hasUnresolvedQuestions: true });
    expect(result).toBe(ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED);
  });
});
