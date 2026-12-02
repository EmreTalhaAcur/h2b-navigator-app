/**
 * Workflow status model and prerequisite-gating engine.
 *
 * The roadmap (src/data/roadmap.js) is fundamentally a linear pipeline:
 * each stage's implicit prerequisite is the previous stage in `order`.
 * Preparation work on a later stage may run in parallel with an earlier
 * one still pending — but a stage may not be marked READY or SUBMITTED
 * (i.e. actually sent to a government agency) until its prerequisite stage
 * has reached a status that satisfies it (APPROVED, COMPLETED, or
 * NOT_APPLICABLE). This mirrors the real process: you can start drafting
 * the ETA-9142B while the PWD request is still pending, but you cannot
 * submit it without a determined PWD.
 */

export const WORKFLOW_STATUS = {
  NOT_STARTED: 'NOT_STARTED',
  READY: 'READY',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED: 'SUBMITTED',
  WAITING_FOR_GOVERNMENT: 'WAITING_FOR_GOVERNMENT',
  ACTION_REQUIRED: 'ACTION_REQUIRED',
  APPROVED: 'APPROVED',
  DENIED: 'DENIED',
  BLOCKED: 'BLOCKED',
  COMPLETED: 'COMPLETED',
  NOT_APPLICABLE: 'NOT_APPLICABLE'
};

// Statuses that count as "done enough" to unblock a dependent stage.
const SATISFYING_STATUSES = new Set([
  WORKFLOW_STATUS.APPROVED,
  WORKFLOW_STATUS.COMPLETED,
  WORKFLOW_STATUS.NOT_APPLICABLE
]);

// Only these transitions actually represent "submitting to / relying on
// the result of" the prerequisite stage. Everything else (including
// IN_PROGRESS prep work) is allowed to proceed in parallel.
const GATED_STATUSES = new Set([WORKFLOW_STATUS.READY, WORKFLOW_STATUS.SUBMITTED]);

/** The stage whose completion gates this stage, or null for the first stage. */
export function getPrerequisiteStageKey(stageKey, roadmapStages) {
  const stage = roadmapStages.find((s) => s.key === stageKey);
  if (!stage || stage.order === 0) return null;
  const prereq = roadmapStages.find((s) => s.order === stage.order - 1);
  return prereq?.key ?? null;
}

/**
 * @param {string} stageKey
 * @param {string} newStatus one of WORKFLOW_STATUS
 * @param {Record<string,string>} statusesByKey current status of every stage, keyed by stageKey
 * @param {Array} roadmapStages
 * @returns {{allowed: boolean, reason?: string}}
 */
export function canTransitionTo(stageKey, newStatus, statusesByKey, roadmapStages) {
  if (!Object.values(WORKFLOW_STATUS).includes(newStatus)) {
    return { allowed: false, reason: `Unknown status "${newStatus}".` };
  }
  if (!GATED_STATUSES.has(newStatus)) {
    return { allowed: true };
  }
  const prereqKey = getPrerequisiteStageKey(stageKey, roadmapStages);
  if (!prereqKey) {
    return { allowed: true };
  }
  const prereqStatus = statusesByKey[prereqKey] ?? WORKFLOW_STATUS.NOT_STARTED;
  if (SATISFYING_STATUSES.has(prereqStatus)) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `The prerequisite stage must be APPROVED, COMPLETED, or NOT_APPLICABLE before this stage can move to ${newStatus} (prerequisite "${prereqKey}" is currently ${prereqStatus}).`
  };
}

/** True if this status counts as "actually done" for progress/dependency purposes. */
export function isSatisfyingStatus(status) {
  return SATISFYING_STATUSES.has(status);
}

export function isGatedStatus(status) {
  return GATED_STATUSES.has(status);
}
