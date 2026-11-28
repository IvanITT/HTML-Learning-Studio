import test from "node:test";
import assert from "node:assert/strict";
import { canRevealSolution } from "../../app/evaluator/gating.js";

test("solution stays locked before an attempt or all hints", () => {
  assert.equal(canRevealSolution(null, 0, 3), false);
  assert.equal(canRevealSolution({ attempts: 0, solutionRevealed: false }, 2, 3), false);
});

test("first attempt unlocks the solution", () => {
  assert.equal(canRevealSolution({ attempts: 1 }, 0, 3), true);
});

test("all hints unlock the solution", () => {
  assert.equal(canRevealSolution({ attempts: 0 }, 3, 3), true);
  assert.equal(canRevealSolution({ attempts: 0 }, 2, 3), false);
});

test("a previously revealed solution stays available", () => {
  assert.equal(canRevealSolution({ attempts: 0, solutionRevealed: true }, 0, 0), true);
});
