/**
 * Attempt history helpers.
 *
 * History is intentionally small: it records the score and requirement counts
 * for recent submissions, never the learner's code. This keeps IndexedDB light
 * while still showing honest progress. The full draft remains in the drafts store.
 */

export const MAX_ATTEMPT_HISTORY = 10;

export function attemptEntry(result, at = Date.now()) {
  return {
    at,
    score: Number(result?.score) || 0,
    completed: Boolean(result?.completed),
    passed: Number(result?.counts?.requiredPassed) || 0,
    total: Number(result?.counts?.requiredTotal) || 0,
  };
}

export function appendAttempt(history, result, at = Date.now()) {
  const clean = Array.isArray(history) ? history.filter(Boolean) : [];
  return [...clean, attemptEntry(result, at)].slice(-MAX_ATTEMPT_HISTORY);
}

export function recentAttempts(record, limit = 5) {
  const history = Array.isArray(record?.history) ? record.history : [];
  return history.slice(-Math.max(1, limit)).reverse();
}
