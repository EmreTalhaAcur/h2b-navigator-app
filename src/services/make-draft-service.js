/**
 * Factory for a LocalStorage-only draft store, identical in shape to
 * personal-state.service.js's pattern. Used by every "fill this government
 * PDF" workspace so each form's in-progress answers persist across visits
 * without any backend involvement.
 */
export function makeDraftService(storageKey) {
  return {
    getDraft() {
      try {
        const raw = localStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) : {};
      } catch {
        return {};
      }
    },
    saveDraft(draft) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(draft));
        return true;
      } catch {
        return false;
      }
    },
    clearDraft() {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  };
}
