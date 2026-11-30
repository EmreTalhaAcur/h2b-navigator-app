import { describe, it, expect, beforeEach } from 'vitest';

// Minimal in-memory localStorage polyfill for the Node test environment.
beforeEach(() => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
});

const roadmapStages = [
  { key: 'a', order: 0 },
  { key: 'b', order: 1 },
  { key: 'c', order: 2 }
];

describe('personal-state service', () => {
  it('defaults to an empty, not-started state', async () => {
    const { getState, getStageStatus } = await import('../../src/services/personal-state.service.js');
    expect(getState().employmentStartDate).toBeNull();
    expect(getStageStatus('a')).toBe('not_started');
  });

  it('persists a stage status change across loads', async () => {
    const { setStageStatus, getStageStatus } = await import('../../src/services/personal-state.service.js');
    setStageStatus('a', 'completed');
    expect(getStageStatus('a')).toBe('completed');
  });

  it('findNextActionableStage skips completed/not_applicable/cancelled, respects order', async () => {
    const { setStageStatus, findNextActionableStage } = await import('../../src/services/personal-state.service.js');
    setStageStatus('a', 'completed');
    setStageStatus('b', 'not_applicable');
    const next = findNextActionableStage(roadmapStages);
    expect(next.key).toBe('c');
  });

  it('returns null when every stage is done', async () => {
    const { setStageStatus, findNextActionableStage } = await import('../../src/services/personal-state.service.js');
    setStageStatus('a', 'completed');
    setStageStatus('b', 'completed');
    setStageStatus('c', 'not_applicable');
    expect(findNextActionableStage(roadmapStages)).toBeNull();
  });

  it('calculateProgress excludes not_applicable stages from the denominator', async () => {
    const { setStageStatus, calculateProgress } = await import('../../src/services/personal-state.service.js');
    setStageStatus('a', 'completed');
    setStageStatus('b', 'not_applicable');
    const progress = calculateProgress(roadmapStages);
    expect(progress.totalCount).toBe(2); // a and c, b excluded
    expect(progress.completedCount).toBe(1);
    expect(progress.percent).toBe(50);
  });

  it('checklist items persist independently per stage', async () => {
    const { setChecklistItem, getChecklist } = await import('../../src/services/personal-state.service.js');
    setChecklistItem('a', 'item1', true);
    setChecklistItem('a', 'item2', false);
    const checklist = getChecklist('a');
    expect(checklist).toEqual({ item1: true, item2: false });
  });

  it('resetAllData clears everything back to defaults', async () => {
    const mod = await import('../../src/services/personal-state.service.js');
    mod.setStageStatus('a', 'completed');
    mod.resetAllData();
    expect(mod.getStageStatus('a')).toBe('not_started');
  });

  it('addNote prepends notes with a timestamp and id', async () => {
    const { addNote, getState } = await import('../../src/services/personal-state.service.js');
    addNote('First note');
    addNote('Second note');
    const notes = getState().notes;
    expect(notes[0].body).toBe('Second note');
    expect(notes[0].id).toBeTruthy();
    expect(notes[0].createdAt).toBeTruthy();
  });
});
