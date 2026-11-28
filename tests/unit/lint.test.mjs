import test from "node:test";
import assert from "node:assert/strict";
import { lintHTML } from "../../app/evaluator/lint.js";

const codes = (source) => lintHTML(source).map((warning) => warning.code);

test("reports missing document basics", () => {
  const result = codes("<html><body><h1>Hi</h1></body></html>");
  assert.ok(result.includes("missing-doctype"));
  assert.ok(result.includes("missing-lang"));
  assert.ok(result.includes("missing-title"));
});

test("a clean document has no warnings", () => {
  const source = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Hola</title></head>
<body><h1>Hola</h1><p>Texto suficiente para la página.</p></body>
</html>`;
  assert.deepEqual(codes(source), []);
});

test("reports obsolete tags and duplicate ids", () => {
  const source = `<!DOCTYPE html>
<html lang="es"><head><title>T</title></head>
<body><font>old</font><div id="x"></div><span id="x"></span></body></html>`;
  const result = codes(source);
  assert.ok(result.includes("obsolete"));
  assert.ok(result.includes("duplicate-id"));
});

test("reports scripts, inline handlers, and external resources", () => {
  const source = `<!DOCTYPE html>
<html lang="es"><head><title>T</title></head>
<body><button onclick="alert(1)">Go</button><script>1</script><img src="https://example.com/x.png" alt="x"></body></html>`;
  const result = codes(source);
  assert.ok(result.includes("script"));
  assert.ok(result.includes("inline-handler"));
  assert.ok(result.includes("external"));
});

test("reports unclosed non-optional elements", () => {
  const source = "<div><p>text</p>";
  assert.ok(codes(source).includes("unclosed"));
});
