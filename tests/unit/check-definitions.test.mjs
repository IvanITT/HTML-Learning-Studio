import test from "node:test";
import assert from "node:assert/strict";
import {
  checkTypes,
  isKnownCheck,
  validateCheckDefinition,
} from "../../app/evaluator/checks.js";
import { CHECK_FIXTURES } from "../browser/check-fixtures.js";

test("check catalog is unique and stable in size", () => {
  assert.equal(checkTypes.length, 22);
  assert.equal(new Set(checkTypes).size, 22);
  assert.ok(checkTypes.includes("a11y.formLabel"));
  assert.ok(checkTypes.includes("source.tagBalance"));
});

test("every catalog check is covered by positive and negative fixtures", () => {
  const covered = new Set(CHECK_FIXTURES.map((fixture) => fixture.type));
  assert.deepEqual([...covered].sort(), [...checkTypes].sort());
  for (const fixture of CHECK_FIXTURES) {
    assert.equal(typeof fixture.positive, "string");
    assert.equal(typeof fixture.negative, "string");
    assert.ok(fixture.positive.length > 0);
    assert.ok(fixture.negative.length > 0);
  }
});

test("known checks validate required parameters", () => {
  assert.deepEqual(validateCheckDefinition({ type: "doc.doctype" }), []);
  assert.deepEqual(
    validateCheckDefinition({
      type: "element.attr",
      selector: "img",
      name: "alt",
    }),
    []
  );
  assert.deepEqual(
    validateCheckDefinition({
      type: "a11y.formLabel",
    }),
    []
  );
  assert.ok(
    validateCheckDefinition({ type: "element.exists" }).some((issue) =>
      issue.includes("selector")
    )
  );
  assert.ok(
    validateCheckDefinition({
      type: "element.attr",
      selector: "img",
      name: "alt",
      pattern: "[",
    }).some((issue) => issue.includes("regular expression"))
  );
  assert.ok(
    validateCheckDefinition({
      type: "element.count",
      selector: "li",
      min: 3,
      max: 1,
    }).some((issue) => issue.includes("min"))
  );
});

test("unknown or malformed checks are rejected", () => {
  assert.equal(isKnownCheck("doc.doctype"), true);
  assert.equal(isKnownCheck("made.up"), false);
  assert.deepEqual(validateCheckDefinition(null), ["check must be an object with a type"]);
  assert.ok(validateCheckDefinition({ type: "made.up" })[0].includes("unknown"));
});
