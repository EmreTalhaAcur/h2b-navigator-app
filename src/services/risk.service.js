/**
 * Deterministic, rules-based guidance and risk engine. Every rule explains
 * why it fired. No rule produces an approval-probability score.
 */

import { daysUntil } from '../utils/dates.js';

export const RISK_SEVERITY = {
  INFORMATIONAL: 'informational',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
};

/**
 * @param {object} app a plain snapshot of application state, e.g.
 *  { previousApplicationStatusKnown, employmentStartDate, pwdRequested,
 *    filingWindowOpensDate, dolCertificationRecorded, uscisApprovalRecorded,
 *    proposedHourlyWage, applicableWageRequirement, weeklyHours, state,
 *    industry, capInfoLastVerifiedAt, workerPriorVisaHistory }
 */
export function evaluateRisks(app, today = new Date()) {
  const risks = [];

  if (app.previousApplicationStatusKnown === false) {
    risks.push({
      severity: RISK_SEVERITY.MEDIUM,
      category: 'timing',
      title: 'Previous application status is unknown',
      explanation: 'A prior H-2B attempt exists but its outcome has not been reviewed or recorded.',
      trigger: 'previousApplicationStatusKnown === false',
      recommendedAction: 'Review the previous FLAG case records and record the known status (Stage 0).',
      responsible: 'employer',
      relatedStage: 'stage_0_review_previous'
    });
  }

  if (!app.employmentStartDate) {
    risks.push({
      severity: RISK_SEVERITY.MEDIUM,
      category: 'timing',
      title: 'Employment start date is missing',
      explanation: 'Without a confirmed employment start date, the filing window and every later deadline cannot be calculated.',
      trigger: 'employmentStartDate is missing',
      recommendedAction: 'Confirm genuine employment dates (Stage 2).',
      responsible: 'employer',
      relatedStage: 'stage_2_define_opportunity'
    });
  }

  if (app.pwdRequested === false) {
    risks.push({
      severity: RISK_SEVERITY.LOW,
      category: 'prevailing_wage',
      title: 'Prevailing wage determination not yet requested',
      explanation: 'A valid PWD is required before the job order and ETA-9142B can be filed.',
      trigger: 'pwdRequested === false',
      recommendedAction: 'Prepare and submit ETA-9141 (Stage 4).',
      responsible: 'employer',
      relatedStage: 'stage_4_pwd'
    });
  }

  if (app.filingWindowOpensDate && app.pwdRequested !== true) {
    const days = daysUntil(app.filingWindowOpensDate, today.toISOString().slice(0, 10));
    if (days <= 30 && days >= 0) {
      risks.push({
        severity: RISK_SEVERITY.HIGH,
        category: 'timing',
        title: 'Filing window is approaching but the prevailing wage is not ready',
        explanation: `The ordinary ETA-9142B filing window opens in ${days} day(s), but no prevailing wage determination has been recorded yet.`,
        trigger: 'filingWindowOpensDate within 30 days AND pwdRequested !== true',
        recommendedAction: 'Prioritize the PWD request immediately or consult an immigration professional about timing risk.',
        responsible: 'employer',
        relatedStage: 'stage_4_pwd'
      });
    }
    if (days < 0) {
      risks.push({
        severity: RISK_SEVERITY.CRITICAL,
        category: 'timing',
        title: 'The ordinary filing window has passed',
        explanation: 'The earliest ordinary filing date for the current employment start date has already passed.',
        trigger: 'filingWindowOpensDate is in the past',
        recommendedAction: 'Review official DOL guidance or consult an immigration professional about options — do not assume late filing is permitted.',
        responsible: 'employer',
        relatedStage: 'stage_6_tlc_filing'
      });
    }
  }

  if (app.dolCertificationRecorded !== true && app.uscisPetitionIntentRecorded === true) {
    risks.push({
      severity: RISK_SEVERITY.HIGH,
      category: 'uscis_review',
      title: 'USCIS petition prerequisites are not complete',
      explanation: 'DOL labor certification has not been recorded, so USCIS petition prerequisites should not be treated as satisfied.',
      trigger: 'dolCertificationRecorded !== true AND uscisPetitionIntentRecorded === true',
      recommendedAction: 'Confirm the DOL certification decision before treating the petition as ready to file (Stage 10).',
      responsible: 'employer',
      relatedStage: 'stage_10_certification_decision'
    });
  }

  if (app.uscisApprovalRecorded !== true && app.consularPrepMarkedReady === true) {
    risks.push({
      severity: RISK_SEVERITY.HIGH,
      category: 'consular_processing',
      title: 'Consular processing marked ready without a recorded USCIS approval',
      explanation: 'Consular processing should not be treated as fully ready until USCIS approval is manually confirmed.',
      trigger: 'uscisApprovalRecorded !== true AND consularPrepMarkedReady === true',
      recommendedAction: 'Confirm the USCIS decision (Stage 15) before proceeding with consular preparation.',
      responsible: 'worker',
      relatedStage: 'stage_15_uscis_decision'
    });
  }

  if (
    typeof app.proposedHourlyWage === 'number' &&
    typeof app.applicableWageRequirement === 'number' &&
    app.proposedHourlyWage < app.applicableWageRequirement
  ) {
    risks.push({
      severity: RISK_SEVERITY.HIGH,
      category: 'wage_compliance',
      title: 'Proposed wage is below a recorded applicable wage requirement',
      explanation: `Proposed wage ($${app.proposedHourlyWage}/hr) is below the recorded applicable requirement ($${app.applicableWageRequirement}/hr).`,
      trigger: 'proposedHourlyWage < applicableWageRequirement',
      recommendedAction: 'Raise the offered wage to at least the applicable requirement before filing.',
      responsible: 'employer',
      relatedStage: 'stage_4_pwd'
    });
  }

  if (typeof app.weeklyHours === 'number' && app.weeklyHours > 40 && app.state === 'NY' && app.industry === 'hospitality') {
    risks.push({
      severity: RISK_SEVERITY.MEDIUM,
      category: 'wage_compliance',
      title: 'Overtime verification needed for New York hospitality hours over 40/week',
      explanation: `${app.weeklyHours} expected weekly hours exceeds 40; non-exempt New York hospitality workers are generally owed overtime pay above 40 hours/week.`,
      trigger: 'weeklyHours > 40 AND state === "NY" AND industry === "hospitality"',
      recommendedAction: 'Verify the worker\'s exempt/non-exempt classification and applicable overtime rules before finalizing the wage offer. See the Salary Calculator.',
      responsible: 'employer',
      relatedStage: 'stage_23_employment'
    });
  }

  if (!app.capInfoLastVerifiedAt || isStale(app.capInfoLastVerifiedAt, today)) {
    risks.push({
      severity: RISK_SEVERITY.LOW,
      category: 'cap',
      title: 'Current cap availability requires verification',
      explanation: 'Cap status was not verified recently enough to rely on.',
      trigger: 'capInfoLastVerifiedAt missing or stale',
      recommendedAction: 'Check the live USCIS cap-count page before relying on cap availability.',
      responsible: 'employer',
      relatedStage: 'stage_11_cap_verification'
    });
  }

  if (app.workerPriorVisaHistory === 'J-1' && app.workerClassifiedAsReturningWorker === true) {
    risks.push({
      severity: RISK_SEVERITY.HIGH,
      category: 'documentation',
      title: 'Worker incorrectly classified as an H-2B returning worker',
      explanation: 'The worker\'s only prior U.S. visa history is J-1, which does not qualify as H-2B returning-worker status.',
      trigger: 'workerPriorVisaHistory === "J-1" AND workerClassifiedAsReturningWorker === true',
      recommendedAction: 'Correct the returning-worker classification before relying on any related cap exemption.',
      responsible: 'employer',
      relatedStage: 'stage_11_cap_verification'
    });
  }

  return risks;
}

function isStale(lastVerifiedIso, today, maxAgeDays = 30) {
  const days = daysUntil(today.toISOString().slice(0, 10), lastVerifiedIso);
  return days > maxAgeDays;
}
