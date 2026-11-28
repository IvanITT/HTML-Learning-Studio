/**
 * Save status shared by drafts and progress.
 * The UI only shows "Saved" after the underlying transaction completes.
 */

let pending = 0;
let lastError = false;
let lastSavedAt = 0;
let storageMode = "idb";
const listeners = new Set();

function snapshot() {
  return {
    saving: pending > 0,
    error: lastError,
    lastSavedAt,
    mode: storageMode,
  };
}

function emit() {
  const state = snapshot();
  for (const listener of listeners) listener(state);
}

export function subscribeSaveStatus(listener) {
  listeners.add(listener);
  listener(snapshot());
  return () => listeners.delete(listener);
}

export function getSaveState() {
  return snapshot();
}

export function setStorageMode(mode) {
  storageMode = mode === "memory" ? "memory" : "idb";
  emit();
}

export function beginSave() {
  pending += 1;
  lastError = false;
  emit();
}

export function endSave(ok = true) {
  pending = Math.max(0, pending - 1);
  if (!ok) lastError = true;
  if (pending === 0 && ok) lastSavedAt = Date.now();
  emit();
}

/**
 * Run an async persistence operation while reporting its status.
 * Errors are re-thrown so the caller can decide how to recover.
 */
export async function trackSave(operation) {
  beginSave();
  try {
    const result = await operation();
    endSave(true);
    return result;
  } catch (error) {
    endSave(false);
    throw error;
  }
}

export function notifySaved() {
  lastError = false;
  lastSavedAt = Date.now();
  emit();
}
