import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

const tokens = await fs.readFile(path.join(ROOT, "assets/css/tokens.css"), "utf8");
const views = await fs.readFile(path.join(ROOT, "assets/css/views.css"), "utf8");
const components = await fs.readFile(path.join(ROOT, "assets/css/components.css"), "utf8");

test("core semantic tokens exist", () => {
  for (const token of [
    "--accent",
    "--accent-2",
    "--on-accent",
    "--on-danger",
    "--surface-raised",
    "--surface-sunken",
    "--preview-bg",
    "--preview-chrome",
    "--rail-w",
    "--splitter-w",
    "--focus-width",
    "--editor-bg",
    "--editor-tag",
    "--editor-string",
  ]) {
    assert.ok(tokens.includes(`${token}:`), `missing ${token}`);
  }
});

test("dark theme overrides critical status/accent tokens", () => {
  const darkStart = tokens.indexOf('[data-theme="dark"]');
  assert.ok(darkStart > -1);
  const darkBlock = tokens.slice(darkStart, darkStart + 3500);
  for (const token of ["--accent:", "--accent-2:", "--on-accent:", "--on-danger:", "--surface-raised:"]) {
    assert.ok(darkBlock.includes(token), `dark theme missing ${token}`);
  }
});

test("editor light theme is defined for explicit and app-following modes", () => {
  assert.ok(tokens.includes('.editor-card[data-editor-theme="light"]'));
  assert.ok(tokens.includes('.editor-card[data-editor-theme="app"]'));
  assert.ok(tokens.includes("--editor-caret"));
});

test("three-zone and split-pane styles are present", () => {
  for (const selector of [
    ".exercise-layout",
    ".exercise-rail",
    ".pane-resizer",
    ".route-progress",
    ".rail-req",
  ]) {
    assert.ok(views.includes(selector), `missing ${selector}`);
  }
  assert.ok(views.includes("--editor-ratio"));
  assert.ok(views.includes("@media (min-width: 1240px)"));
});

test("components use semantic danger and editor colors", () => {
  assert.ok(!components.includes("--btn-ink: #fff"));
  assert.ok(components.includes("var(--on-danger)"));
  assert.ok(components.includes("var(--dot-amber)"));
});
