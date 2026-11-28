import test from "node:test";
import assert from "node:assert/strict";
import {
  groupSearchResults,
  normalizeSearchText,
  searchIndex,
  tokenizeSearch,
} from "../../app/search/search.js";

const entries = [
  {
    id: "lesson:1",
    type: "lesson",
    href: "#/lesson/1",
    title: { es: "Página y estructura", en: "Page and structure" },
    summary: { es: "Introducción a HTML", en: "HTML introduction" },
    text: { es: "documento raíz head body", en: "root document head body" },
  },
  {
    id: "reference:img",
    type: "reference",
    href: "#/reference",
    title: { es: "img", en: "img" },
    summary: { es: "Imagen con texto alternativo", en: "Image with alternative text" },
    text: { es: "src alt imagen", en: "src alt image" },
  },
  {
    id: "exercise:2",
    type: "exercise",
    href: "#/exercise/2",
    title: { es: "Texto alternativo", en: "Alternative text" },
    summary: { es: "Añade alt a una imagen", en: "Add alt to an image" },
    text: { es: "imagen accesible", en: "accessible image" },
  },
];

test("folds diacritics and tokenizes", () => {
  assert.equal(normalizeSearchText("  Página  ACCESIBLE "), "pagina accesible");
  assert.deepEqual(tokenizeSearch("Página accesible"), ["pagina", "accesible"]);
});

test("ranks title matches above body matches", () => {
  const pageResults = searchIndex(entries, "pagina", "es");
  assert.equal(pageResults[0].id, "lesson:1");
  const results = searchIndex(entries, "imagen", "es");
  assert.ok(results.some((item) => item.id === "reference:img"));
  assert.ok(results.some((item) => item.id === "exercise:2"));
});

test("requires all query tokens and respects type filter", () => {
  assert.equal(searchIndex(entries, "imagen inaccesible", "es").length, 0);
  const onlyExercises = searchIndex(entries, "imagen", "es", { type: "exercise" });
  assert.deepEqual(onlyExercises.map((item) => item.id), ["exercise:2"]);
});

test("groups results in a stable order", () => {
  const groups = groupSearchResults(searchIndex(entries, "imagen", "es"));
  assert.deepEqual(groups.map((group) => group.type), ["exercise", "reference"]);
});
