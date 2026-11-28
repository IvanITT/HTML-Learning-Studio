import test from "node:test";
import assert from "node:assert/strict";

import { clampSplit, parseSplit, SPLIT_DEFAULT, SPLIT_MAX, SPLIT_MIN } from "../../app/core/split.js";

test("split ratio is clamped to usable bounds", () => {
  assert.equal(clampSplit(10), SPLIT_MIN);
  assert.equal(clampSplit(90), SPLIT_MAX);
  assert.equal(clampSplit(50), 50);
  assert.equal(clampSplit(Number.NaN), SPLIT_DEFAULT);
});

test("stored split values are parsed safely", () => {
  assert.equal(parseSplit("42"), 42);
  assert.equal(parseSplit("nonsense"), 50);
  assert.equal(parseSplit("", 60), 60);
  assert.equal(parseSplit("120"), 75);
});
