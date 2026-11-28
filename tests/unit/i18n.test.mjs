import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import es from "../../app/i18n/es.js";
import en from "../../app/i18n/en.js";
import { t, pick } from "../../app/i18n/i18n.js";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));

function flatten(object, prefix = "") {
  const entries = [];
  for (const [key, value] of Object.entries(object)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      entries.push(...flatten(value, full));
    } else {
      entries.push([full, value]);
    }
  }
  return entries;
}

const esFlat = new Map(flatten(es));
const enFlat = new Map(flatten(en));

test("Spanish and English dictionaries have identical keys", () => {
  assert.deepEqual([...esFlat.keys()].sort(), [...enFlat.keys()].sort());
});

test("no dictionary value is empty", () => {
  for (const [key, value] of [...esFlat, ...enFlat]) {
    assert.equal(typeof value, "string", `${key} must be a string`);
    assert.ok(value.trim().length > 0, `${key} must not be empty`);
  }
});

test("placeholders match between languages", () => {
  for (const [key, value] of esFlat) {
    const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(
      placeholders(value),
      placeholders(enFlat.get(key)),
      `placeholder mismatch in ${key}`
    );
  }
});

test("t interpolates values and falls back to the key", () => {
  assert.equal(t("common.minutes", { n: 5 }), "5 min");
  assert.equal(t("does.not.exist"), "does.not.exist");
});

test("pick supports strings and localized arrays", () => {
  assert.equal(pick({ es: "Hola", en: "Hello" }, "en"), "Hello");
  assert.deepEqual(pick({ es: ["Uno"], en: ["One"] }, "en"), ["One"]);
  assert.equal(pick({ es: "Solo" }, "en"), "Solo");
});

test("every literal t() key used in app code exists in both dictionaries", async () => {
  const files = [];
  async function walk(directory) {
    for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.name.endsWith(".js")) files.push(full);
    }
  }
  await walk(path.join(ROOT, "app"));

  const missing = new Set();
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    for (const match of source.matchAll(/\bt\(\s*["'`]([a-zA-Z0-9_.-]+)["'`]/g)) {
      const key = match[1];
      if (!esFlat.has(key) || !enFlat.has(key)) missing.add(`${key} (${path.basename(file)})`);
    }
  }

  assert.deepEqual([...missing], [], "Missing translation keys");
});
