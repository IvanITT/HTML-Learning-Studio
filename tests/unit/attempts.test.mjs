import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_ATTEMPT_HISTORY,
  appendAttempt,
  attemptEntry,
  recentAttempts,
} from "../../app/persistence/attempts.js";

const result = (score, completed = false) => ({
  score,
  completed,
  counts: { requiredPassed: completed ? 3 : 1, requiredTotal: 3 },
});

test("attempt entries store score and counts, never code", () => {
  const entry = attemptEntry(result(0.5), 123);
  assert.deepEqual(entry, {
    at: 123,
    score: 0.5,
    completed: false,
    passed: 1,
    total: 3,
  });
  assert.equal("code" in entry, false);
});

test("attempt history is capped and keeps the newest entries", () => {
  let history = [];
  for (let index = 0; index < MAX_ATTEMPT_HISTORY + 3; index += 1) {
    history = appendAttempt(history, result(index / 20, index === 2), index);
  }
  assert.equal(history.length, MAX_ATTEMPT_HISTORY);
  assert.equal(history[0].at, 3);
  assert.equal(history.at(-1).at, 12);
});

test("recent attempts are newest first and bounded", () => {
  const record = {
    attempts: 4,
    history: [
      { at: 1, score: 0.2, completed: false, passed: 1, total: 3 },
      { at: 2, score: 0.5, completed: false, passed: 2, total: 3 },
      { at: 3, score: 1, completed: true, passed: 3, total: 3 },
    ],
  };
  assert.deepEqual(recentAttempts(record, 2).map((entry) => entry.at), [3, 2]);
  assert.deepEqual(recentAttempts(null), []);
});

test("malformed history is ignored safely", () => {
  assert.deepEqual(appendAttempt("bad", result(0.4), 9).length, 1);
});
