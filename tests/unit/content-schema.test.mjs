import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ContentError, validateExercise } from "../../app/content/loader.js";

const data = JSON.parse(
  readFileSync(new URL("../../content/exercises/m01.json", import.meta.url), "utf8")
);
const base = data.exercises[0];

test("the shipped exercise passes the final schema", () => {
  assert.doesNotThrow(() => validateExercise(base, "m01", "test"));
});

test("invalid difficulty and type are rejected", () => {
  assert.throws(
    () => validateExercise({ ...base, difficulty: 6 }, "m01", "test"),
    ContentError
  );
  assert.throws(
    () => validateExercise({ ...base, type: "invented" }, "m01", "test"),
    ContentError
  );
});

test("invalid check parameters and unknown checks are rejected", () => {
  const missingSelector = structuredClone(base);
  missingSelector.requirements[0].check = { type: "element.exists" };
  assert.throws(() => validateExercise(missingSelector, "m01", "test"), ContentError);

  const unknown = structuredClone(base);
  unknown.requirements[0].check = { type: "made.up" };
  assert.throws(() => validateExercise(unknown, "m01", "test"), ContentError);
});

test("at least one required requirement and non-empty tags are required", () => {
  const advisoryOnly = structuredClone(base);
  advisoryOnly.requirements = advisoryOnly.requirements.map((requirement) => ({
    ...requirement,
    required: false,
  }));
  assert.throws(() => validateExercise(advisoryOnly, "m01", "test"), ContentError);

  const noTags = structuredClone(base);
  noTags.tags = [];
  assert.throws(() => validateExercise(noTags, "m01", "test"), ContentError);
});
