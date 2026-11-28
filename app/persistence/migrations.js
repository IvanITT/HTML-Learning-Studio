/**
 * Persistence migrations and local-activity statistics.
 * Pure helpers are tested with synthetic v1/v2 records.
 */

export const CURRENT_SCHEMA_VERSION = 3;

export function migrateProgressRecord(record, fromVersion = 1) {
  const next = { ...record };
  next.history = Array.isArray(next.history) ? next.history : [];
  next.attempts = Number.isFinite(next.attempts) ? next.attempts : 0;
  next.bestScore = Number.isFinite(next.bestScore) ? next.bestScore : 0;
  next.lastScore = Number.isFinite(next.lastScore) ? next.lastScore : null;
  next.hintsUsed = Number.isFinite(next.hintsUsed) ? next.hintsUsed : 0;
  next.solutionRevealed = Boolean(next.solutionRevealed);
  next.timeSpentMs = Number.isFinite(next.timeSpentMs) ? next.timeSpentMs : 0;
  next.readingProgress = Number.isFinite(next.readingProgress) ? next.readingProgress : 0;
  next.firstStartedAt = next.firstStartedAt ?? null;
  next.firstCompletedAt = next.firstCompletedAt ?? null;
  next.updatedAt = next.updatedAt ?? 0;
  if (!["not_started", "in_progress", "completed"].includes(next.status)) {
    next.status = "not_started";
  }
  if (!next.key || !next.kind || !next.id) {
    throw new Error("Progress record is missing key, kind, or id");
  }
  if (fromVersion < 3) {
    next.history = next.history.slice(-10);
  }
  return next;
}

function dayKey(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

export function activityStats(activity, now = Date.now()) {
  const days = new Set(
    (Array.isArray(activity) ? activity : [])
      .map((entry) => dayKey(entry?.at))
      .filter(Boolean)
  );
  if (!days.size) return { activeDays: 0, streak: 0 };
  const cursor = new Date(now);
  let streak = 0;
  for (;;) {
    const key = dayKey(cursor.getTime());
    if (!days.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { activeDays: days.size, streak };
}
