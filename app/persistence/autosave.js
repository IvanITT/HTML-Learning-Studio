/**
 * Editor draft autosave.
 * Debounced writes, a hard size limit, and an explicit flush used on navigation
 * and page hide. "Saved" is only shown after the IndexedDB transaction completes.
 */

import { dbDelete, dbGet, dbPut } from "./db.js";
import { beginSave, endSave, trackSave } from "../core/status.js";

export const MAX_DRAFT_BYTES = 200 * 1024;

export async function loadDraft(exerciseId) {
  try {
    return await dbGet("drafts", exerciseId);
  } catch {
    return null;
  }
}

export async function deleteDraft(exerciseId) {
  await trackSave(() => dbDelete("drafts", exerciseId));
}

export async function saveDraftNow(exerciseId, code) {
  const bytes = new TextEncoder().encode(code).length;
  if (bytes > MAX_DRAFT_BYTES) {
    const error = new Error("Draft exceeds the size limit");
    error.code = "DRAFT_TOO_LARGE";
    beginSave();
    endSave(false);
    throw error;
  }

  const record = {
    exerciseId,
    code,
    bytes,
    updatedAt: Date.now(),
  };
  await trackSave(() => dbPut("drafts", record));
  return record;
}

export function createAutosave({ exerciseId, getCode, onTooLarge = null }) {
  let timer = null;
  let dirty = false;
  let writing = null;

  const write = async () => {
    const code = getCode();
    const bytes = new TextEncoder().encode(code).length;

    if (bytes > MAX_DRAFT_BYTES) {
      dirty = false;
      beginSave();
      endSave(false);
      onTooLarge?.(bytes);
      return false;
    }

    const record = {
      exerciseId,
      code,
      bytes,
      updatedAt: Date.now(),
    };

    await trackSave(() => dbPut("drafts", record));

    // If the learner typed while the write was in flight, keep the dirty flag.
    dirty = getCode() !== code;
    return true;
  };

  const schedule = () => {
    dirty = true;
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      flush().catch(() => {});
    }, 750);
  };

  const flush = async () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
    if (writing) await writing;
    if (!dirty) return true;
    dirty = false;
    writing = write();
    try {
      return await writing;
    } catch (error) {
      dirty = true;
      throw error;
    } finally {
      writing = null;
    }
  };

  const cancel = () => {
    dirty = false;
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const clear = async () => {
    cancel();
    await deleteDraft(exerciseId);
  };

  return {
    schedule,
    flush,
    cancel,
    clear,
    isDirty: () => dirty,
  };
}
