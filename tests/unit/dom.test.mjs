import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, slugify, formatDuration } from "../../app/core/dom.js";
import { t } from "../../app/i18n/i18n.js";

test("escapeHtml escapes every dangerous character", () => {
  assert.equal(
    escapeHtml('<a href="x">&\'</a>'),
    "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;"
  );
});

test("slugify removes accents and punctuation", () => {
  assert.equal(slugify("Anatomía, línea por línea"), "anatomia-linea-por-linea");
  assert.equal(slugify("!!!"), "section");
});

test("formatDuration formats minutes and hours", () => {
  assert.equal(formatDuration(0, t), "0 min");
  assert.equal(formatDuration(90_000, t), "2 min");
  assert.equal(formatDuration(90 * 60_000, t), "1 h 30 min");
});
