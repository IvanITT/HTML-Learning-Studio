import test from "node:test";
import assert from "node:assert/strict";
import { runCheck, isKnownCheck } from "../../app/evaluator/checks.js";
import { summarize } from "../../app/evaluator/evaluator.js";
import { progressKey } from "../../app/persistence/progress.js";

test("tag balance check passes and fails with useful detail", () => {
  const good = runCheck(
    { type: "source.tagBalance" },
    { source: "<div><p>ok</p></div>" }
  );
  assert.equal(good.passed, true);

  const bad = runCheck({ type: "source.tagBalance" }, { source: "<div><p>oops</p>" });
  assert.equal(bad.passed, false);
  assert.match(bad.detail, /div/);
});

test("unknown check types are rejected", () => {
  assert.equal(isKnownCheck("element.exists"), true);
  assert.equal(isKnownCheck("made.up"), false);
  assert.throws(() => runCheck({ type: "made.up" }, {}), /Unknown check type/);
});

test("result summary rounds scores and reports completion", () => {
  assert.deepEqual(summarize({ score: 0.6666, completed: false, counts: { requiredPassed: 2, requiredTotal: 3 } }), {
    score: 67,
    completed: false,
    passed: 2,
    total: 3,
  });
});

test("progress keys are stable and language independent", () => {
  assert.equal(progressKey("lesson", "m01-l01"), "lesson:m01-l01");
  assert.equal(progressKey("exercise", "ex-m01-01"), "exercise:ex-m01-01");
});
