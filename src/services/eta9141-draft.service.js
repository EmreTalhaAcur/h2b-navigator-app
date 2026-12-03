/**
 * ETA-9141 draft, persisted only in this browser (same LocalStorage-only
 * pattern as personal-state.service.js — see AGENTS.md's Pivot notes).
 * Never transmitted anywhere except the one-shot POST to
 * /api/eta9141/fill-pdf when the user explicitly asks to generate a PDF,
 * and that endpoint does not store it.
 */

const STORAGE_KEY = 'h2b_nav_eta9141_draft_v1';

export function getDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
