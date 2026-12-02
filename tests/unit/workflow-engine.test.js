import { describe, it, expect } from 'vitest';
import { WORKFLOW_STATUS, getPrerequisiteStageKey, canTransitionTo, isSatisfyingStatus } from '../../src/services/workflow-engine.service.js';

const stages = [
  { key: 'a', order: 0 },
  { key: 'b', order: 1 },
  { key: 'c', order: 2 }
];

describe('getPrerequisiteStageKey', () => {
  it('the first stage (order 0) has no prerequisite', () => {
    expect(getPrerequisiteStageKey('a', stages)).toBeNull();
  });

  it('each later stage is gated by the immediately preceding one', () => {
    expect(getPrerequisiteStageKey('b', stages)).toBe('a');
    expect(getPrerequisiteStageKey('c', stages)).toBe('b');
  });
});

describe('canTransitionTo — prerequisite gating', () => {
  it('blocks moving to READY when the prerequisite stage is not yet satisfied', () => {
    const statuses = { a: WORKFLOW_STATUS.IN_PROGRESS };
    const result = canTransitionTo('b', WORKFLOW_STATUS.READY, statuses, stages);
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(/prerequisite/i);
  });

  it('allows moving to READY once the prerequisite is COMPLETED', () => {
    const statuses = { a: WORKFLOW_STATUS.COMPLETED };
    expect(canTransitionTo('b', WORKFLOW_STATUS.READY, statuses, stages).allowed).toBe(true);
  });

  it('allows moving to READY once the prerequisite is APPROVED', () => {
    const statuses = { a: WORKFLOW_STATUS.APPROVED };
    expect(canTransitionTo('b', WORKFLOW_STATUS.READY, statuses, stages).allowed).toBe(true);
  });

  it('allows moving to READY when the prerequisite is NOT_APPLICABLE', () => {
    const statuses = { a: WORKFLOW_STATUS.NOT_APPLICABLE };
    expect(canTransitionTo('b', WORKFLOW_STATUS.READY, statuses, stages).allowed).toBe(true);
  });

  it('blocks SUBMITTED the same way it blocks READY', () => {
    const statuses = { a: WORKFLOW_STATUS.NOT_STARTED };
    expect(canTransitionTo('b', WORKFLOW_STATUS.SUBMITTED, statuses, stages).allowed).toBe(false);
  });

  it('never blocks IN_PROGRESS — parallel prep work on a later stage is always allowed', () => {
    const statuses = { a: WORKFLOW_STATUS.NOT_STARTED };
    expect(canTransitionTo('b', WORKFLOW_STATUS.IN_PROGRESS, statuses, stages).allowed).toBe(true);
  });

  it('never blocks the first stage, regardless of status', () => {
    expect(canTransitionTo('a', WORKFLOW_STATUS.READY, {}, stages).allowed).toBe(true);
    expect(canTransitionTo('a', WORKFLOW_STATUS.SUBMITTED, {}, stages).allowed).toBe(true);
  });

  it('rejects an unknown status outright', () => {
    expect(canTransitionTo('a', 'MADE_UP_STATUS', {}, stages).allowed).toBe(false);
  });

  it('treats a missing prerequisite status as NOT_STARTED (blocks)', () => {
    expect(canTransitionTo('b', WORKFLOW_STATUS.READY, {}, stages).allowed).toBe(false);
  });
});

describe('isSatisfyingStatus', () => {
  it('APPROVED, COMPLETED, and NOT_APPLICABLE satisfy a dependency', () => {
    expect(isSatisfyingStatus(WORKFLOW_STATUS.APPROVED)).toBe(true);
    expect(isSatisfyingStatus(WORKFLOW_STATUS.COMPLETED)).toBe(true);
    expect(isSatisfyingStatus(WORKFLOW_STATUS.NOT_APPLICABLE)).toBe(true);
  });

  it('SUBMITTED and WAITING_FOR_GOVERNMENT do not satisfy a dependency', () => {
    expect(isSatisfyingStatus(WORKFLOW_STATUS.SUBMITTED)).toBe(false);
    expect(isSatisfyingStatus(WORKFLOW_STATUS.WAITING_FOR_GOVERNMENT)).toBe(false);
  });
});
