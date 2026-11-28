/**
 * Progress service.
 *
 * Records are cached in memory and written through a serialized queue so that
 * periodic time updates cannot overwrite a lesson/exercise result (or vice
 * versa). Explicit saves are tracked by the global save indicator.
 */

import {
  dbAdd,
  dbClear,
  dbDelete,
  dbGetAll,
  dbPut,
  getKV,
  setKV,
} from "./db.js";
import { trackSave } from "../core/status.js";
import { appendAttempt } from "./attempts.js";
import { activityStats } from "./migrations.js";

const listeners = new Set();
let cache = null;
let writeChain = Promise.resolve();
let activityCache = null;
let resetting = false;

function clone(value) {
  if (value === undefined || value === null) return value;
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

export function progressKey(kind, id) {
  return `${kind}:${id}`;
}

function createRecord(kind, id) {
  return {
    key: progressKey(kind, id),
    kind,
    id,
    status: "not_started",
    attempts: 0,
    bestScore: 0,
    lastScore: null,
    hintsUsed: 0,
    solutionRevealed: false,
    history: [],
    timeSpentMs: 0,
    readingProgress: 0,
    firstStartedAt: null,
    firstCompletedAt: null,
    updatedAt: 0,
  };
}

export function invalidateProgressCache() {
  cache = null;
  activityCache = null;
}

async function ensureCache() {
  if (cache) return cache;
  const records = await dbGetAll("progress");
  cache = new Map(records.map((record) => [record.key, record]));
  return cache;
}

function emitChange() {
  for (const listener of listeners) listener();
}

export function onProgressChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function getRecord(kind, id) {
  await ensureCache();
  const record = cache.get(progressKey(kind, id));
  return record ? clone(record) : null;
}

export async function getAllRecords() {
  await ensureCache();
  return Array.from(cache.values(), clone);
}

async function persist(record, { silent = false } = {}) {
  await ensureCache();
  record.updatedAt = Date.now();
  const previous = cache.get(record.key) ? clone(cache.get(record.key)) : null;
  cache.set(record.key, clone(record));

  const operation = () => dbPut("progress", record);
  const pending = writeChain.then(() => (silent ? operation() : trackSave(operation)));
  writeChain = pending.catch(() => {});

  if (silent) {
    pending.catch(() => {
      if (previous) cache.set(record.key, previous);
      else cache.delete(record.key);
    });
    return record;
  }

  try {
    await pending;
  } catch (error) {
    if (previous) cache.set(record.key, previous);
    else cache.delete(record.key);
    throw error;
  }

  emitChange();
  return record;
}

export async function ensureStarted(kind, id) {
  const current = await getRecord(kind, id);
  if (current) return current;

  const record = createRecord(kind, id);
  record.status = "in_progress";
  record.firstStartedAt = Date.now();
  await persist(record, { silent: true });
  return record;
}

export async function completeLesson(id, completed = true) {
  const current = (await getRecord("lesson", id)) ?? createRecord("lesson", id);
  const wasCompleted = current.status === "completed";

  current.status = completed ? "completed" : "in_progress";
  if (!current.firstStartedAt) current.firstStartedAt = Date.now();
  if (completed && !current.firstCompletedAt) current.firstCompletedAt = Date.now();
  if (!completed) current.firstCompletedAt = null;

  const saved = await persist(current);
  if (completed && !wasCompleted) {
    await addActivity("lesson", id);
  }
  return saved;
}

export async function recordAttempt(exerciseId, result) {
  const current =
    (await getRecord("exercise", exerciseId)) ?? createRecord("exercise", exerciseId);
  const wasCompleted = current.status === "completed";
  const now = Date.now();

  current.attempts += 1;
  current.lastScore = result.score;
  current.bestScore = Math.max(current.bestScore ?? 0, result.score);
  current.history = appendAttempt(current.history, result, now);
  if (!current.firstStartedAt) current.firstStartedAt = now;

  if (result.completed) {
    current.status = "completed";
    if (!current.firstCompletedAt) current.firstCompletedAt = now;
  } else if (!wasCompleted) {
    current.status = "in_progress";
  }

  const saved = await persist(current);
  if (result.completed && !wasCompleted) {
    await addActivity("exercise", exerciseId, { score: result.score });
  }
  return saved;
}

export async function recordChallengeAttempt(challengeId, result) {
  const current =
    (await getRecord("challenge", challengeId)) ?? createRecord("challenge", challengeId);
  const wasCompleted = current.status === "completed";
  const now = Date.now();

  current.attempts += 1;
  current.lastScore = result.score;
  current.bestScore = Math.max(current.bestScore ?? 0, result.score);
  current.history = appendAttempt(current.history, result, now);
  if (!current.firstStartedAt) current.firstStartedAt = now;

  if (result.completed) {
    current.status = "completed";
    if (!current.firstCompletedAt) current.firstCompletedAt = now;
  } else if (!wasCompleted) {
    current.status = "in_progress";
  }

  const saved = await persist(current);
  if (result.completed && !wasCompleted) {
    await addActivity("challenge", challengeId, { score: result.score });
  }
  return saved;
}

export async function setChallengeHintsUsed(challengeId, count) {
  const current =
    (await getRecord("challenge", challengeId)) ?? createRecord("challenge", challengeId);
  current.hintsUsed = Math.max(current.hintsUsed ?? 0, count);
  return persist(current);
}

export async function revealChallengeSolution(challengeId) {
  const current =
    (await getRecord("challenge", challengeId)) ?? createRecord("challenge", challengeId);
  current.solutionRevealed = true;
  return persist(current);
}

export async function setHintsUsed(exerciseId, count) {
  const current =
    (await getRecord("exercise", exerciseId)) ?? createRecord("exercise", exerciseId);
  current.hintsUsed = Math.max(current.hintsUsed ?? 0, count);
  return persist(current);
}

export async function revealSolution(exerciseId) {
  const current =
    (await getRecord("exercise", exerciseId)) ?? createRecord("exercise", exerciseId);
  const wasRevealed = current.solutionRevealed;
  current.solutionRevealed = true;
  const saved = await persist(current);
  if (!wasRevealed) await addActivity("solution", exerciseId);
  return saved;
}

export async function addTime(kind, id, ms) {
  if (resetting) return;
  if (!Number.isFinite(ms) || ms <= 0) return;
  const current = (await getRecord(kind, id)) ?? createRecord(kind, id);
  current.timeSpentMs = (current.timeSpentMs ?? 0) + Math.min(ms, 60000);
  await persist(current, { silent: true });
}

export async function setReadingProgress(lessonId, progress) {
  if (resetting) return;
  const value = Math.max(0, Math.min(100, Math.round(Number(progress) || 0)));
  if (value <= 0) return;
  const current = (await getRecord("lesson", lessonId)) ?? createRecord("lesson", lessonId);
  if (value <= (current.readingProgress ?? 0)) return;
  current.readingProgress = value;
  await persist(current, { silent: true });
}

export async function addActivity(type, id, extra = {}) {
  const record = { type, id, at: Date.now(), ...extra };
  try {
    await dbAdd("activity", record);
    activityCache = null;
  } catch (error) {
    // Activity is secondary: never let it invalidate a saved result.
    console.warn("Could not record activity", error);
  }
}

export async function getActivity(limit = 8) {
  if (!activityCache) {
    activityCache = await dbGetAll("activity");
  }
  return activityCache
    .slice()
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

export async function getStats(content) {
  await ensureCache();

  const lessons = content.lessons.map((lesson) => ({
    item: lesson,
    record: cache.get(progressKey("lesson", lesson.id)) ?? null,
  }));
  const exercises = content.exercises.map((exercise) => ({
    item: exercise,
    record: cache.get(progressKey("exercise", exercise.id)) ?? null,
  }));
  const challenges = (content.challenges ?? []).map((challenge) => ({
    item: challenge,
    record: cache.get(progressKey("challenge", challenge.id)) ?? null,
  }));

  const lessonsDone = lessons.filter(({ record }) => record?.status === "completed").length;
  const exercisesDone = exercises.filter(
    ({ record }) => record?.status === "completed"
  ).length;
  const totalItems = lessons.length + exercises.length;
  const completedItems = lessonsDone + exercisesDone;
  const percent = totalItems ? Math.round((completedItems / totalItems) * 100) : 0;

  let timeSpentMs = 0;
  let attempts = 0;
  for (const record of cache.values()) {
    timeSpentMs += record.timeSpentMs ?? 0;
    attempts += record.attempts ?? 0;
  }

  const modules = content.modules.map((module) => {
    const moduleLessons = module.lessons.map((lesson) => ({
      item: lesson,
      record: cache.get(progressKey("lesson", lesson.id)) ?? null,
    }));
    const moduleExercises = module.exercises.map((exercise) => ({
      item: exercise,
      record: cache.get(progressKey("exercise", exercise.id)) ?? null,
    }));
    const all = [...moduleLessons, ...moduleExercises];
    const done = all.filter(({ record }) => record?.status === "completed").length;
    const started = all.some(
      ({ record }) => record && record.status !== "not_started"
    );
    return {
      module,
      lessons: moduleLessons,
      exercises: moduleExercises,
      done,
      total: all.length,
      percent: all.length ? Math.round((done / all.length) * 100) : 0,
      status: done === all.length && all.length > 0 ? "completed" : started ? "in_progress" : "not_started",
    };
  });

  const activity = activityCache ?? (await dbGetAll("activity"));
  const localActivity = activityStats(activity);

  return {
    percent,
    lessonsDone,
    lessonsTotal: lessons.length,
    exercisesDone,
    exercisesTotal: exercises.length,
    challengesDone: challenges.filter(({ record }) => record?.status === "completed").length,
    challengesTotal: challenges.length,
    completedItems,
    totalItems,
    timeSpentMs,
    attempts,
    activeDays: localActivity.activeDays,
    streak: localActivity.streak,
    lessons,
    exercises,
    challenges,
    modules,
  };
}

export async function getNextStep(content) {
  await ensureCache();

  for (const lesson of content.lessons) {
    const record = cache.get(progressKey("lesson", lesson.id));
    if (record?.status !== "completed") {
      return { type: "lesson", item: lesson };
    }
  }

  for (const exercise of content.exercises) {
    const record = cache.get(progressKey("exercise", exercise.id));
    if (record?.status !== "completed") {
      return { type: "exercise", item: exercise };
    }
  }

  return null;
}

export async function getLastRoute() {
  return getKV("lastRoute", "");
}

export async function setLastRoute(route) {
  return setKV("lastRoute", route);
}

export async function resetCourse({ deleteDrafts = false } = {}) {
  resetting = true;
  try {
    // Let any in-flight time/draft write finish before clearing stores.
    await writeChain.catch(() => {});

    await trackSave(async () => {
      await dbClear("progress");
      await dbClear("activity");
      if (deleteDrafts) await dbClear("drafts");
      await setKV("lastRoute", "#/");
    });

    cache = new Map();
    activityCache = null;
  } finally {
    resetting = false;
  }

  emitChange();
}

export async function deleteExerciseProgress(exerciseId) {
  await trackSave(() => dbDelete("progress", progressKey("exercise", exerciseId)));
  if (cache) cache.delete(progressKey("exercise", exerciseId));
  emitChange();
}
