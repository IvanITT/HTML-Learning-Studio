import test from "node:test";
import assert from "node:assert/strict";
import { analyzeTagBalance } from "../../app/evaluator/analyze.js";

test("balanced document", () => {
  const result = analyzeTagBalance(
    "<!DOCTYPE html><html><head><title>x</title></head><body><h1>Hi</h1><p>Text</p></body></html>"
  );
  assert.equal(result.balanced, true);
  assert.deepEqual(result.errors, []);
});

test("void elements are ignored", () => {
  const result = analyzeTagBalance(
    '<img src="x" alt=""><br><meta charset="utf-8"><input type="text">'
  );
  assert.equal(result.balanced, true);
});

test("optional end tags are tolerated", () => {
  const result = analyzeTagBalance("<ul><li>One<li>Two</ul><p>One<p>Two");
  assert.equal(result.balanced, true);
});

test("unclosed non-optional element is reported", () => {
  const result = analyzeTagBalance("<div><p>Text</p>");
  assert.equal(result.balanced, false);
  assert.ok(result.errors.some((error) => error.type === "unclosed" && error.name === "div"));
});

test("comments and script contents are ignored", () => {
  const source = `<!-- <div> --><script>const x = "<div>";</script><div>ok</div>`;
  const result = analyzeTagBalance(source);
  assert.equal(result.balanced, true);
});

test("quoted greater-than signs do not end a tag", () => {
  const result = analyzeTagBalance('<div data-value="a > b"><span>ok</span></div>');
  assert.equal(result.balanced, true);
});

test("unexpected closing tag is reported", () => {
  const result = analyzeTagBalance("<div></span></div>");
  assert.equal(result.balanced, false);
  assert.ok(result.errors.some((error) => error.type === "unexpected-close"));
});
