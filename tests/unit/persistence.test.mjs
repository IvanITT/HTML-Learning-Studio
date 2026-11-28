import test from "node:test";
import assert from "node:assert/strict";
import {
  CURRENT_SCHEMA_VERSION,
  activityStats,
  migrateProgressRecord,
} from "../../app/persistence/migrations.js";
import { validateBackup } from "../../app/persistence/backup.js";

test("v1 progress records migrate without losing identity", () => {
  const migrated = migrateProgressRecord(
    {
      key: "exercise:ex-m01-01",
      kind: "exercise",
      id: "ex-m01-01",
      status: "in_progress",
      attempts: 2,
      hintsUsed: 1,
    },
    1
  );
  assert.equal(migrated.key, "exercise:ex-m01-01");
  assert.equal(migrated.attempts, 2);
  assert.equal(migrated.hintsUsed, 1);
  assert.deepEqual(migrated.history, []);
  assert.equal(migrated.readingProgress, 0);
  assert.equal(migrated.timeSpentMs, 0);
  assert.equal(migrated.solutionRevealed, false);
});

test("invalid progress records are rejected", () => {
  assert.throws(() => migrateProgressRecord({ foo: "bar" }, 1), /missing key/);
});

test("local active days and streak use consecutive calendar days", () => {
  const now = new Date(2026, 10, 27, 12, 0, 0).getTime();
  const day = 24 * 60 * 60 * 1000;
  const result = activityStats(
    [{ at: now }, { at: now - day }, { at: now - 2 * day }, { at: now - 4 * day }],
    now
  );
  assert.equal(result.activeDays, 4);
  assert.equal(result.streak, 3);
});

test("backup validation accepts the current format and rejects invalid data", () => {
  const valid = {
    format: "html-learning-studio-backup",
    schemaVersion: CURRENT_SCHEMA_VERSION,
    progress: [],
    drafts: [],
    activity: [],
    kv: {},
  };
  assert.equal(validateBackup(valid), true);
  assert.throws(() => validateBackup({ ...valid, schemaVersion: 99 }), /newer/);
  assert.throws(() => validateBackup({ ...valid, format: "other" }), /format/);
  assert.throws(() => validateBackup({ ...valid, progress: null }), /progress/);
});
