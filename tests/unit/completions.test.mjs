import test from "node:test";
import assert from "node:assert/strict";
import {
  applyCompletion,
  filterCompletions,
  getCompletionContext,
} from "../../app/simulator/completions.js";

test("detects a tag context while typing", () => {
  const context = getCompletionContext("<h1", 3);
  assert.equal(context.type, "tag");
  assert.equal(context.prefix, "h1");
  assert.equal(filterCompletions(context, "es")[0].name, "h1");
});

test("detects attribute context inside a tag", () => {
  const context = getCompletionContext('<img sr', 7);
  assert.equal(context.type, "attr");
  assert.equal(context.prefix, "sr");
  assert.ok(filterCompletions(context, "en").some((item) => item.name === "src"));
});

test("closing tags and comments do not suggest", () => {
  assert.equal(getCompletionContext("</h1", 4), null);
  assert.equal(getCompletionContext("<!-- <h1", 9), null);
});

test("explicit completion outside a tag adds the opening bracket", () => {
  const context = getCompletionContext("text ", 5, { explicit: true });
  const result = applyCompletion("text ", context, { name: "p", void: false });
  assert.equal(result.value, "text <p></p>");
  assert.equal(result.caret, 8);
});

test("tag completion inserts a closing tag and places the caret inside", () => {
  const context = getCompletionContext("<h1", 3);
  const result = applyCompletion("<h1", context, { name: "h1", void: false });
  assert.equal(result.value, "<h1></h1>");
  assert.equal(result.caret, 4);
});

test("void tags do not get a closing tag", () => {
  const context = getCompletionContext("<br", 3);
  const result = applyCompletion("<br", context, { name: "br", void: true });
  assert.equal(result.value, "<br>");
});

test("attribute completion inserts an empty value and caret", () => {
  const source = "<img sr";
  const context = getCompletionContext(source, source.length);
  const result = applyCompletion(source, context, { name: "src" });
  assert.equal(result.value, '<img src=""');
  assert.equal(result.caret, context.start + 5);
});

test("boolean attributes are inserted without quotes", () => {
  const source = "<input dis";
  const context = getCompletionContext(source, source.length);
  const result = applyCompletion(source, context, { name: "disabled", boolean: true });
  assert.equal(result.value, "<input disabled ");
  assert.equal(result.caret, context.start + 9);
});

test("filters are local and bounded", () => {
  const context = getCompletionContext("<", 1);
  const items = filterCompletions(context, "es");
  assert.ok(items.length <= 8);
  assert.ok(items.every((item) => item.description.length > 0));
});
