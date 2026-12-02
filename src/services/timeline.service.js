/**
 * H-2B timeline calculation engine.
 *
 * This is deterministic calendar arithmetic plus clearly-labeled planning
 * estimates. It is not legal advice and it does not guarantee that a given
 * date is actually available for filing — special DOL processing-group
 * announcements, cap exhaustion, and agency instructions can all change
 * what is actually permitted. Every output date carries a `classification`
 * so the UI never presents an estimate as a regulatory deadline.
 */

import { addDays, subDays, diffDays, isBefore, isValidISODate } from '../utils/dates.js';

export const DATE_CLASSIFICATIONS = {
  REGULATORY_DEADLINE: 'regulatory_deadline',
  AGENCY_PROCESSING_TARGET: 'agency_processing_target',
  HISTORICAL_OBSERVATION: 'historical_observation',
  PLANNING_ESTIMATE: 'planning_estimate',
  USER_ENTERED: 'user_entered',
  ACTUAL_RECORDED_EVENT: 'actual_recorded_event'
};

// Regulatory constant: 20 CFR 655.15 ordinary ETA-9142B filing window.
const FILING_WINDOW_MAX_DAYS_BEFORE = 90;
const FILING_WINDOW_MIN_DAYS_BEFORE = 75;

// Planning estimates only — not regulatory deadlines. These are rough,
// user-adjustable default durations for stages that have no fixed statutory
// timeframe. They exist so the calculator has something sensible to show
// before a user tunes the scenario sliders.
export const DEFAULT_PLANNING_ESTIMATES_DAYS = {
  pwdPreparationBeforeFilingWindow: 30, // time to gather info for ETA-9141 before PWD request
  pwdAgencyProcessing: { optimistic: 20, standard: 35, delayed: 60 },
  jobOrderPreparation: 10,
  dolInitialReview: { optimistic: 10, standard: 20, delayed: 45 },
  recruitmentPeriod: 10, // typical SWA job-order posting period; verify current requirement
  recruitmentReportPreparation: 5,
  certificationDecision: { optimistic: 7, standard: 14, delayed: 30 },
  petitionPreparation: 10,
  uscisRegularProcessing: { optimistic: 30, standard: 60, delayed: 120 },
  uscisPremiumProcessing: { optimistic: 15, standard: 15, delayed: 20 }, // 15 business days commitment; delayed models an RFE tolling pause
  consularPrep: { optimistic: 10, standard: 20, delayed: 40 },
  consularAppointmentWait: { optimistic: 7, standard: 30, delayed: 90 },
  travelPrep: 7
};

/**
 * Calculate the ordinary ETA-9142B filing window for a given employment
 * start date. This is the one calculation with hard test-case coverage.
 */
export function calculateFilingWindow(employmentStartDateIso) {
  if (!isValidISODate(employmentStartDateIso)) {
    throw new RangeError('employmentStartDateIso must be a valid YYYY-MM-DD date');
  }
  return {
    earliestFilingDate: subDays(employmentStartDateIso, FILING_WINDOW_MAX_DAYS_BEFORE),
    latestFilingDate: subDays(employmentStartDateIso, FILING_WINDOW_MIN_DAYS_BEFORE),
    classification: DATE_CLASSIFICATIONS.REGULATORY_DEADLINE,
    source: '20 CFR 655.15',
    note:
      'Standard rule only. Special DOL processing-group announcements can create ' +
      'different instructions for specific filing periods — verify at flag.dol.gov ' +
      'before relying on this window.'
  };
}

/**
 * Recommended (non-regulatory) ETA-9141 filing date: at least N calendar
 * days before the earliest ordinary ETA-9142B filing date. Default N=60
 * per the V2 spec's worked example (employment start June 1, 2027 ->
 * earliest ETA-9142B date March 3, 2027 -> recommended PWD filing date
 * January 2, 2027). This is explicitly a planning recommendation, not a
 * regulatory deadline — DOL does not set a fixed ETA-9141 filing deadline.
 */
export function calculateRecommendedPwdFilingDate(employmentStartDateIso, { minDaysBeforeFilingWindow = 60 } = {}) {
  const window = calculateFilingWindow(employmentStartDateIso);
  return {
    recommendedDate: subDays(window.earliestFilingDate, minDaysBeforeFilingWindow),
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    minDaysBeforeFilingWindow,
    note:
      'This is a planning recommendation, not a legal deadline — DOL does not set a fixed ' +
      'ETA-9141 filing deadline. Filing earlier is generally advisable given PWD processing ' +
      'queue volume; check flag.dol.gov/processingtimes for the current queue.'
  };
}

/**
 * Whether a recorded PWD validity window actually covers a given filing
 * date. Returns `valid: null` (not `false`) when the validity dates
 * haven't been recorded yet, so callers don't mistake "unknown" for "no."
 */
export function isPwdValidForFiling(pwdValidityStartIso, pwdValidityEndIso, filingDateIso) {
  if (!isValidISODate(pwdValidityStartIso) || !isValidISODate(pwdValidityEndIso) || !isValidISODate(filingDateIso)) {
    return { valid: null, reason: 'PWD validity dates have not been recorded yet.' };
  }
  const startsOnOrBefore = !isBefore(filingDateIso, pwdValidityStartIso);
  const endsOnOrAfter = !isBefore(pwdValidityEndIso, filingDateIso);
  const valid = startsOnOrBefore && endsOnOrAfter;
  return {
    valid,
    reason: valid
      ? 'The recorded PWD validity window covers this filing date.'
      : 'The recorded PWD validity window does NOT cover this filing date — the PWD may be expired, not yet valid, or mismatched to this filing.'
  };
}

function validateScenarioInputs({ employmentStartDate, employmentEndDate }) {
  if (!isValidISODate(employmentStartDate)) {
    throw new RangeError('employmentStartDate is required and must be a valid date');
  }
  if (employmentEndDate) {
    if (!isValidISODate(employmentEndDate)) {
      throw new RangeError('employmentEndDate must be a valid date if provided');
    }
    if (!isBefore(employmentStartDate, employmentEndDate)) {
      throw new RangeError('employmentEndDate must be after employmentStartDate');
    }
  }
}

/**
 * Build a full planning timeline (one of three scenarios) working backward
 * from the employment start date and forward through consular processing.
 *
 * @param {object} input
 * @param {string} input.employmentStartDate ISO date, required
 * @param {string} [input.employmentEndDate] ISO date
 * @param {string} [input.targetArrivalDate] ISO date
 * @param {boolean} [input.premiumProcessing] whether USCIS premium processing is planned
 * @param {'optimistic'|'standard'|'delayed'} [input.scenario]
 * @param {object} [input.customEstimates] overrides merged over DEFAULT_PLANNING_ESTIMATES_DAYS
 */
export function buildTimeline(input) {
  validateScenarioInputs(input);
  const scenario = input.scenario ?? 'standard';
  const est = { ...DEFAULT_PLANNING_ESTIMATES_DAYS, ...(input.customEstimates ?? {}) };
  const pick = (val) => (typeof val === 'object' ? val[scenario] : val);

  const filingWindow = calculateFilingWindow(input.employmentStartDate);
  const pwdTargetDate = subDays(
    filingWindow.earliestFilingDate,
    pick(est.pwdPreparationBeforeFilingWindow) + pick(est.pwdAgencyProcessing)
  );

  const events = [];

  events.push({
    key: 'pwd_preparation_target',
    label: 'Recommended PWD preparation target',
    date: pwdTargetDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_4_pwd'
  });

  const recommendedPwd = calculateRecommendedPwdFilingDate(input.employmentStartDate);
  events.push({
    key: 'pwd_submission_target',
    label: 'Recommended ETA-9141 submission target',
    date: recommendedPwd.recommendedDate,
    classification: recommendedPwd.classification,
    stageKey: 'stage_4_pwd',
    note: recommendedPwd.note
  });

  events.push({
    key: 'filing_window_opens',
    label: 'Earliest ordinary ETA-9142B filing date',
    date: filingWindow.earliestFilingDate,
    classification: DATE_CLASSIFICATIONS.REGULATORY_DEADLINE,
    stageKey: 'stage_6_tlc_filing',
    source: filingWindow.source
  });

  events.push({
    key: 'filing_window_closes',
    label: 'Latest ordinary ETA-9142B filing date',
    date: filingWindow.latestFilingDate,
    classification: DATE_CLASSIFICATIONS.REGULATORY_DEADLINE,
    stageKey: 'stage_6_tlc_filing',
    source: filingWindow.source
  });

  const dolReviewDoneDate = addDays(filingWindow.latestFilingDate, pick(est.dolInitialReview));
  events.push({
    key: 'dol_initial_review_estimate',
    label: 'Estimated DOL initial review / acceptance window ends',
    date: dolReviewDoneDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_7_dol_review'
  });

  const recruitmentEndDate = addDays(dolReviewDoneDate, pick(est.recruitmentPeriod));
  events.push({
    key: 'recruitment_estimate',
    label: 'Estimated recruitment period ends',
    date: recruitmentEndDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_8_recruitment'
  });

  const recruitmentReportDate = addDays(recruitmentEndDate, pick(est.recruitmentReportPreparation));
  events.push({
    key: 'recruitment_report_estimate',
    label: 'Estimated recruitment report submitted',
    date: recruitmentReportDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_9_recruitment_report'
  });

  const certificationDecisionDate = addDays(recruitmentReportDate, pick(est.certificationDecision));
  events.push({
    key: 'certification_decision_estimate',
    label: 'Estimated labor certification decision',
    date: certificationDecisionDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_10_certification_decision'
  });

  const petitionFilingDate = addDays(certificationDecisionDate, pick(est.petitionPreparation));
  events.push({
    key: 'petition_filing_estimate',
    label: 'Estimated I-129 petition filing date',
    date: petitionFilingDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_12_petition'
  });

  const uscisDays = input.premiumProcessing ? pick(est.uscisPremiumProcessing) : pick(est.uscisRegularProcessing);
  const petitionDecisionDate = addDays(petitionFilingDate, uscisDays);
  events.push({
    key: 'petition_decision_estimate',
    label: input.premiumProcessing
      ? 'Estimated USCIS adjudicative action (premium processing)'
      : 'Estimated USCIS decision (regular processing)',
    date: petitionDecisionDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_15_uscis_decision'
  });

  const consularReadyDate = addDays(petitionDecisionDate, pick(est.consularPrep));
  events.push({
    key: 'consular_prep_estimate',
    label: 'Estimated consular preparation / DS-160 ready',
    date: consularReadyDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_17_ds160'
  });

  const interviewEstimateDate = addDays(consularReadyDate, pick(est.consularAppointmentWait));
  events.push({
    key: 'interview_estimate',
    label: 'Estimated visa interview date',
    date: interviewEstimateDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_19_interview'
  });

  const travelReadyDate = addDays(interviewEstimateDate, pick(est.travelPrep));
  events.push({
    key: 'travel_ready_estimate',
    label: 'Estimated travel-ready date',
    date: travelReadyDate,
    classification: DATE_CLASSIFICATIONS.PLANNING_ESTIMATE,
    stageKey: 'stage_21_travel'
  });

  if (input.employmentStartDate) {
    events.push({
      key: 'employment_start',
      label: 'Employment start date',
      date: input.employmentStartDate,
      classification: DATE_CLASSIFICATIONS.USER_ENTERED,
      stageKey: 'stage_23_employment'
    });
  }
  if (input.employmentEndDate) {
    events.push({
      key: 'employment_end',
      label: 'Employment end date',
      date: input.employmentEndDate,
      classification: DATE_CLASSIFICATIONS.USER_ENTERED,
      stageKey: 'stage_24_end'
    });
  }
  if (input.targetArrivalDate) {
    events.push({
      key: 'target_arrival',
      label: 'Target arrival date',
      date: input.targetArrivalDate,
      classification: DATE_CLASSIFICATIONS.USER_ENTERED,
      stageKey: 'stage_21_travel'
    });
  }

  // ISO 'YYYY-MM-DD' strings sort lexicographically in calendar order.
  events.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const risk = buildRiskIndicators({ events, filingWindow, input, scenario });

  return {
    scenario,
    filingWindow,
    events,
    risk,
    disclaimer:
      'These dates are planning estimates derived from calendar arithmetic and ' +
      'adjustable assumptions, except where explicitly marked as a regulatory ' +
      'deadline. Administrative processing, Requests for Evidence, cap exhaustion, ' +
      'and agency backlogs can all extend these timelines or prevent completion ' +
      'entirely. This is not a guarantee of any outcome or date.'
  };
}

function buildRiskIndicators({ filingWindow, scenario }) {
  const risks = [];
  if (scenario === 'delayed') {
    risks.push({
      severity: 'medium',
      message:
        'This is the delayed-planning scenario. It illustrates the effect of slower ' +
        'agency processing and is not a guaranteed maximum delay.'
    });
  }
  if (diffDays(filingWindow.earliestFilingDate, filingWindow.latestFilingDate) !== 15) {
    risks.push({
      severity: 'critical',
      message: 'Filing window calculation produced an unexpected span — do not trust this output.'
    });
  }
  return risks;
}

export const FILING_WINDOW_DAYS = {
  max: FILING_WINDOW_MAX_DAYS_BEFORE,
  min: FILING_WINDOW_MIN_DAYS_BEFORE
};
