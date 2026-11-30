/**
 * Deterministic, rules-based educational eligibility assessments.
 * Never produces a legal determination or an approval-probability score —
 * only one of RESULTS below, each paired with the reasoning that produced it.
 */

export const ELIGIBILITY_RESULTS = {
  POTENTIALLY_SUITABLE: 'potentially_suitable',
  ADDITIONAL_INFO_REQUIRED: 'additional_info_required',
  POTENTIAL_CONCERN: 'potential_concern',
  PROFESSIONAL_REVIEW_RECOMMENDED: 'professional_review_recommended'
};

/**
 * @param {object} answers booleans/strings keyed by question id, any of:
 *  legallyOperating, genuineTemporaryNeed, temporaryNeedType, nonAgricultural,
 *  fullTime, canDocumentNeed, canMeetWage, canCompleteRecruitment,
 *  employmentPeriodKnown, canMeetWorkerProtections
 */
export function assessEmployerEligibility(answers) {
  const notes = [];
  let result = ELIGIBILITY_RESULTS.POTENTIALLY_SUITABLE;

  const required = ['legallyOperating', 'genuineTemporaryNeed', 'nonAgricultural', 'fullTime'];
  for (const key of required) {
    if (answers[key] === undefined || answers[key] === null) {
      notes.push(`Missing answer for "${key}".`);
      result = ELIGIBILITY_RESULTS.ADDITIONAL_INFO_REQUIRED;
    }
  }

  if (answers.legallyOperating === false) {
    notes.push('A business that is not legally operating in the U.S. cannot sponsor H-2B workers.');
    return { result: ELIGIBILITY_RESULTS.POTENTIAL_CONCERN, notes };
  }
  if (answers.genuineTemporaryNeed === false) {
    notes.push('Without a genuine temporary need, the position likely does not fit the H-2B program.');
    return { result: ELIGIBILITY_RESULTS.POTENTIAL_CONCERN, notes };
  }
  if (answers.nonAgricultural === false) {
    notes.push('H-2B covers non-agricultural work; agricultural positions generally fall under the separate H-2A program.');
    return { result: ELIGIBILITY_RESULTS.POTENTIAL_CONCERN, notes };
  }
  if (answers.canDocumentNeed === false) {
    notes.push('Difficulty documenting the temporary need is a common reason for a Notice of Deficiency — consider professional review.');
    result = ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED;
  }
  if (answers.canMeetWage === false) {
    notes.push('If the employer cannot meet the wage obligation once determined, this is a significant concern to resolve before filing.');
    result = ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED;
  }
  if (answers.canCompleteRecruitment === false) {
    notes.push('Recruitment is mandatory; inability or unwillingness to complete it blocks the process.');
    result = ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED;
  }
  if (answers.employmentPeriodKnown === false) {
    notes.push('Confirm actual employment dates before proceeding — see Stage 2 of the roadmap.');
    if (result === ELIGIBILITY_RESULTS.POTENTIALLY_SUITABLE) {
      result = ELIGIBILITY_RESULTS.ADDITIONAL_INFO_REQUIRED;
    }
  }

  if (notes.length === 0) {
    notes.push('No automatic concerns identified from these answers. This is not a determination of eligibility or a probability of approval.');
  }

  return { result, notes };
}

/**
 * @param {object} answers booleans/strings keyed by question id, any of:
 *  hasSponsoringEmployer, employmentIsTemporary, applyingFromOutsideUS,
 *  passportValid, previouslyHeldH2b, preparedForVisaProcessing,
 *  hasUnresolvedQuestions
 */
export function assessWorkerEligibility(answers) {
  const notes = [];
  let result = ELIGIBILITY_RESULTS.POTENTIALLY_SUITABLE;

  if (answers.hasSponsoringEmployer === false) {
    notes.push('H-2B status requires a specific sponsoring U.S. employer with an approved petition — there is no standalone worker application.');
    return { result: ELIGIBILITY_RESULTS.POTENTIAL_CONCERN, notes };
  }
  if (answers.employmentIsTemporary === false) {
    notes.push('The underlying job offer must be genuinely temporary under H-2B rules.');
    return { result: ELIGIBILITY_RESULTS.POTENTIAL_CONCERN, notes };
  }
  if (answers.passportValid === false) {
    notes.push('A valid passport covering the intended travel period is required before visa processing can proceed.');
    result = ELIGIBILITY_RESULTS.ADDITIONAL_INFO_REQUIRED;
  }
  if (answers.preparedForVisaProcessing === false) {
    notes.push('Review the DS-160 and visa interview preparation checklists before scheduling an appointment.');
    if (result === ELIGIBILITY_RESULTS.POTENTIALLY_SUITABLE) {
      result = ELIGIBILITY_RESULTS.ADDITIONAL_INFO_REQUIRED;
    }
  }
  if (answers.hasUnresolvedQuestions === true) {
    notes.push('Unresolved questions about immigration history or eligibility are best reviewed by a qualified immigration professional before proceeding.');
    result = ELIGIBILITY_RESULTS.PROFESSIONAL_REVIEW_RECOMMENDED;
  }

  if (notes.length === 0) {
    notes.push('No automatic concerns identified from these answers. This is not a determination of eligibility or a probability of visa approval.');
  }

  return { result, notes };
}
