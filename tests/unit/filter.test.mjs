import test from "node:test";
import assert from "node:assert/strict";
import { filterExercises, normalizeFilterText } from "../../app/content/filter.js";

const entries = [
  {
    item: {
      id: "ex-m01-01",
      moduleId: "m01",
      lessonId: "m01-l01",
      order: 1,
      type: "build",
      difficulty: 1,
      title: { es: "Página de Ada", en: "Ada's page" },
      brief: { es: "Una biografía con énfasis", en: "A bio with emphasis" },
      task: { es: ["Escribe un párrafo"], en: ["Write a paragraph"] },
      tags: ["document-structure"],
      concepts: ["h1", "strong"],
    },
    record: { status: "completed" },
    lessonTitle: { es: "Primera lección", en: "First lesson" },
  },
  {
    item: {
      id: "ex-m02-01",
      moduleId: "m02",
      lessonId: "m02-l01",
      order: 1,
      type: "fix",
      difficulty: 2,
      title: { es: "Formulario accesible", en: "Accessible form" },
      brief: { es: "Corrige las etiquetas", en: "Fix the labels" },
      task: { es: ["Asocia cada control"], en: ["Associate each control"] },
      tags: ["forms"],
      concepts: ["label", "input"],
    },
    record: { status: "in_progress" },
    lessonTitle: { es: "Formularios", en: "Forms" },
  },
];

test("normalizes accents and whitespace for searches", () => {
  assert.equal(normalizeFilterText("  Página   ACCESIBLE "), "pagina accesible");
});

test("filters by accent-insensitive text", () => {
  assert.deepEqual(
    filterExercises(entries, { query: "pagina" }).map(({ item }) => item.id),
    ["ex-m01-01"]
  );
  assert.deepEqual(
    filterExercises(entries, { query: "etiquetas" }).map(({ item }) => item.id),
    ["ex-m02-01"]
  );
});

test("filters by module, difficulty, type, and status together", () => {
  assert.deepEqual(
    filterExercises(entries, {
      moduleId: "m02",
      difficulty: "2",
      type: "fix",
      status: "in_progress",
    }).map(({ item }) => item.id),
    ["ex-m02-01"]
  );
  assert.deepEqual(
    filterExercises(entries, { moduleId: "m02", status: "completed" }),
    []
  );
});

test("searches lesson titles and keeps curriculum order", () => {
  assert.deepEqual(
    filterExercises(entries, { query: "primer" }).map(({ item }) => item.id),
    ["ex-m01-01"]
  );
  assert.deepEqual(
    filterExercises(entries, {}).map(({ item }) => item.id),
    ["ex-m01-01", "ex-m02-01"]
  );
});
