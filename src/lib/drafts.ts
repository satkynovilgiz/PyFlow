const prefix = 'pyflow-draft:';

/** Code the learner typed earlier, or null. */
export function loadDraft(id: string): string | null {
  try {
    return localStorage.getItem(prefix + id);
  } catch {
    return null;
  }
}

/** Save code for later. Pass null to forget it. */
export function saveDraft(id: string, code: string | null) {
  try {
    if (code === null) localStorage.removeItem(prefix + id);
    else localStorage.setItem(prefix + id, code);
  } catch {
    // Storage is blocked or full. The code stays on the page until it is closed.
  }
}
