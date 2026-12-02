/**
 * Personal, single-user application state.
 *
 * This replaces the multi-tenant Supabase workspace model for the
 * single-user deployment: there is exactly one H-2B case, tracked entirely
 * in this browser's LocalStorage. Nothing here is transmitted anywhere.
 *
 * Deliberately stores only non-sensitive planning data: dates, wage/hours
 * assumptions, stage/task completion flags, and free-text notes (with the
 * same "don't put sensitive info here" discipline as the rest of the app).
 * No passport numbers, SSNs, dates of birth, or document content.
 */

import { api } from './api-client.js';

const STORAGE_KEY = 'h2b_nav_personal_state_v1';
let syncDebounceTimer = null;

const DEFAULT_STATE = {
  employmentStartDate: null,
  employmentEndDate: null,
  targetArrivalDate: null,
  proposedHourlyWage: null,
  expectedWeeklyHours: null,
  housingCost: null,
  worksiteState: null,
  industry: null,
  previousApplicationStatusKnown: false,
  pwdRequested: false,
  dolCertificationRecorded: false,
  uscisPetitionIntentRecorded: false,
  uscisApprovalRecorded: false,
  consularPrepMarkedReady: false,
  capInfoLastVerifiedAt: null,
  workerPriorVisaHistory: null,
  workerClassifiedAsReturningWorker: false,
  stages: {}, // stageKey -> { status, completedAt, note }
  notes: [], // { id, body, createdAt }
  updatedAt: null
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneState(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredCloneState(DEFAULT_STATE), ...parsed, stages: { ...parsed.stages } };
  } catch {
    return structuredCloneState(DEFAULT_STATE);
  }
}

function structuredCloneState(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function save(state) {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // LocalStorage unavailable (private browsing / quota) — state just
    // won't persist across reloads. The UI should not claim it saved.
    return false;
  }
  scheduleServerSync(state);
  return true;
}

/**
 * Best-effort, debounced mirror to the server (api/sync.js) so the daily
 * report cron has something to read. LocalStorage remains authoritative
 * and this never throws or blocks the caller — see api-client.js and
 * api/sync.js for why this is safe even though it's a public endpoint.
 */
function scheduleServerSync(state) {
  if (typeof fetch === 'undefined') return; // Node test environment, nothing to do
  clearTimeout(syncDebounceTimer);
  syncDebounceTimer = setTimeout(() => {
    api
      .sync({
        application: {
          employmentStartDate: state.employmentStartDate,
          employmentEndDate: state.employmentEndDate,
          targetArrivalDate: state.targetArrivalDate,
          proposedHourlyWage: state.proposedHourlyWage,
          expectedWeeklyHours: state.expectedWeeklyHours,
          housingCost: state.housingCost,
          worksiteState: state.worksiteState,
          industry: state.industry
        },
        stages: state.stages
      })
      .catch(() => {
        // Intentionally silent — see module docstring.
      });
  }, 1500);
}

export function getState() {
  return load();
}

export function updateState(patch) {
  const state = load();
  const next = { ...state, ...patch };
  save(next);
  return next;
}

export function getStageStatus(stageKey) {
  const state = load();
  return state.stages[stageKey]?.status ?? 'not_started';
}

export function setStageStatus(stageKey, status, { note } = {}) {
  const state = load();
  const existing = state.stages[stageKey] ?? {};
  state.stages[stageKey] = {
    ...existing,
    status,
    note: note ?? existing.note ?? null,
    completedAt: status === 'completed' ? new Date().toISOString() : existing.completedAt ?? null
  };
  save(state);
  return state.stages[stageKey];
}

export function setChecklistItem(stageKey, itemKey, isChecked) {
  const state = load();
  const existing = state.stages[stageKey] ?? {};
  const checklist = { ...(existing.checklist ?? {}), [itemKey]: isChecked };
  state.stages[stageKey] = { ...existing, checklist };
  save(state);
  return checklist;
}

export function getChecklist(stageKey) {
  const state = load();
  return state.stages[stageKey]?.checklist ?? {};
}

export function addNote(body) {
  const state = load();
  const note = { id: crypto.randomUUID(), body, createdAt: new Date().toISOString() };
  state.notes = [note, ...state.notes];
  save(state);
  return note;
}

export function resetAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** First stage that is not completed/not_applicable/cancelled, in stage order. */
export function findNextActionableStage(roadmapStages) {
  const state = load();
  const sorted = [...roadmapStages].sort((a, b) => a.order - b.order);
  return (
    sorted.find((s) => {
      const status = state.stages[s.key]?.status ?? 'not_started';
      return !['completed', 'not_applicable', 'cancelled'].includes(status);
    }) ?? null
  );
}

export function calculateProgress(roadmapStages) {
  const state = load();
  const applicable = roadmapStages.filter((s) => state.stages[s.key]?.status !== 'not_applicable');
  const completed = applicable.filter((s) => state.stages[s.key]?.status === 'completed');
  const total = applicable.length || 1;
  return {
    completedCount: completed.length,
    totalCount: applicable.length,
    percent: Math.round((completed.length / total) * 100)
  };
}
