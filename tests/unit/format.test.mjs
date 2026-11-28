import test from "node:test";
import assert from "node:assert/strict";
import { formatHTML } from "../../app/simulator/format.js";

test("formats block indentation conservatively", () => {
  const source = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>T</title>
</head>
<body>
<div>
<p>Hello <strong>world</strong></p>
</div>
</body>
</html>`;

  const expected = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>T</title>
  </head>
  <body>
    <div>
      <p>Hello <strong>world</strong></p>
    </div>
  </body>
</html>`;

  assert.equal(formatHTML(source), expected);
});

test("formatting is idempotent", () => {
  const source = "<!DOCTYPE html>\n<html>\n<head>\n<title>T</title>\n</head>\n<body>\n<p>Hi</p>\n</body>\n</html>";
  const once = formatHTML(source);
  assert.equal(formatHTML(once), once);
});

test("text lines keep their leading whitespace", () => {
  const source = "<div>\n  texto con sangría propia\n</div>";
  assert.ok(formatHTML(source).includes("  texto con sangría propia"));
});

test("raw text content is preserved exactly", () => {
  const source = "<pre>\n  const x = 1;\n    <div>not markup</div>\n</pre>\n<p>after</p>";
  const formatted = formatHTML(source);
  assert.ok(formatted.includes("  const x = 1;"));
  assert.ok(formatted.includes("    <div>not markup</div>"));
  assert.ok(formatted.includes("<p>after</p>"));
});

test("inline-only lines are not re-indented", () => {
  const source = "<p>Hello <span>world</span></p>";
  assert.equal(formatHTML(source), source);
});
