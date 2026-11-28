import test from "node:test";
import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { validateModule, validateExercise, validateReferenceEntry, validateChallenge } from "../../app/content/loader.js";
import { isKnownCheck } from "../../app/evaluator/checks.js";

const ROOT = path.resolve(fileURLToPath(new URL("../..", import.meta.url)));
const read = async (relative) =>
  JSON.parse(await fs.readFile(path.join(ROOT, relative), "utf8"));

const manifest = await read("content/manifest.json");
const modules = [];
const lessons = [];
const exercises = [];

for (const file of manifest.course) {
  const data = await read(path.join("content", file));
  validateModule(data.module, `content/${file}`);
  modules.push(data.module);
  lessons.push(...data.module.lessons);
}

for (const file of manifest.exercises) {
  const data = await read(path.join("content", file));
  for (const exercise of data.exercises) {
    validateExercise(exercise, data.moduleId, `content/${file}`);
    exercises.push(exercise);
  }
}

const reference = [];
for (const file of manifest.reference ?? []) {
  const data = await read(path.join("content", file));
  reference.push(...data.entries);
}

const challenges = [];
for (const file of manifest.challenges ?? []) {
  const data = await read(path.join("content", file));
  challenges.push(...(Array.isArray(data) ? data : data.challenges ?? []));
}

const searchData = manifest.search ? await read(path.join("content", manifest.search)) : { entries: [] };

test("manifest lists the Phase 9 curriculum, reference, and challenges", () => {
  assert.equal(manifest.phase, 9);
  assert.equal(manifest.course.length, 20);
  assert.equal(manifest.exercises.length, 20);
  assert.deepEqual(manifest.reference, ["reference/core.json"]);
  assert.deepEqual(manifest.challenges, ["challenges/core.json"]);
});

test("lesson and exercise ids are unique", () => {
  assert.equal(new Set(lessons.map((lesson) => lesson.id)).size, lessons.length);
  assert.equal(new Set(exercises.map((exercise) => exercise.id)).size, exercises.length);
});

test("content counts reach the Phase 8 gate", () => {
  assert.equal(modules.length, 20);
  assert.equal(lessons.length, 69);
  assert.equal(exercises.length, 214);
  assert.ok(exercises.length >= 200);
});

test("prerequisites and related lessons point to existing lessons", () => {
  const ids = new Set(lessons.map((lesson) => lesson.id));
  for (const lesson of lessons) {
    for (const prerequisite of lesson.prerequisites) {
      assert.ok(ids.has(prerequisite), `${lesson.id}: unknown prerequisite ${prerequisite}`);
      assert.notEqual(prerequisite, lesson.id);
    }
    for (const related of lesson.relatedLessonIds) {
      assert.ok(ids.has(related), `${lesson.id}: unknown related lesson ${related}`);
      assert.notEqual(related, lesson.id);
    }
  }
});

test("pilot lessons are ordered in their modules", () => {
  for (const module of modules) {
    const orders = module.lessons.map((lesson) => lesson.order);
    assert.deepEqual(orders, [...orders].sort((a, b) => a - b));
  }
});

test("figures declare safe HTML and a caption", () => {
  const figures = lessons.flatMap((lesson) =>
    lesson.sections.filter((section) => section.type === "figure")
  );
  assert.ok(figures.length >= 2);
  for (const figure of figures) {
    assert.match(figure.html, /<svg/i);
    assert.ok(!/<script/i.test(figure.html));
    assert.ok(figure.caption.es && figure.caption.en);
  }
});

test("exercise requirements use implemented check types", () => {
  for (const exercise of exercises) {
    for (const requirement of exercise.requirements) {
      assert.ok(
        isKnownCheck(requirement.check.type),
        `${exercise.id}/${requirement.id}: unknown check ${requirement.check.type}`
      );
    }
  }
});

test("every requirement has a label, message, why, and hint", () => {
  for (const exercise of exercises) {
    for (const requirement of exercise.requirements) {
      for (const lang of ["es", "en"]) {
        for (const field of ["label", "message", "why", "hint"]) {
          assert.ok(
            requirement[field]?.[lang]?.trim(),
            `${exercise.id}/${requirement.id}: missing ${field}.${lang}`
          );
        }
      }
    }
  }
});

test("starter differs from solution and solutions are complete documents", () => {
  for (const exercise of exercises) {
    assert.notEqual(exercise.starter, exercise.solution, `${exercise.id}: starter equals solution`);
    assert.match(exercise.solution, /^<!DOCTYPE html>/);
    assert.match(exercise.solution, /<html lang="[a-z-]+"/);
    assert.match(exercise.solution, /<title>[^<]+<\/title>/);
    assert.match(exercise.solution, /<meta charset="utf-8">/);
  }
});

test("starter and solution do not reference remote resources", () => {
  for (const exercise of exercises) {
    for (const field of ["starter", "solution"]) {
      assert.ok(!/https?:\/\//i.test(exercise[field]), `${exercise.id}.${field} has a remote URL`);
    }
  }
});

test("knowledge checks have a valid answer and bilingual explanations", () => {
  for (const lesson of lessons) {
    for (const question of lesson.knowledgeCheck) {
      assert.ok(question.options.some((option) => option.id === question.answer));
      assert.ok(question.explanation.es.trim());
      assert.ok(question.explanation.en.trim());
    }
  }
});

test("lesson records what it was reviewed against", () => {
  for (const lesson of lessons) {
    assert.ok(lesson.reviewedAgainst?.source);
    assert.ok(lesson.reviewedAgainst?.date);
  }
});

test("every try section points to a registered exercise", () => {
  const ids = new Set(exercises.map((exercise) => exercise.id));
  for (const lesson of lessons) {
    for (const section of lesson.sections) {
      if (section.type === "try") assert.ok(ids.has(section.exerciseId));
    }
  }
});

test("curriculum covers the expected exercise types and difficulties", () => {
  assert.deepEqual(
    [...new Set(exercises.map((exercise) => exercise.type))].sort(),
    ["build", "complete", "fix", "review"]
  );
  assert.ok(new Set(exercises.map((exercise) => exercise.difficulty)).size >= 4);
  for (const module of modules) {
    assert.ok(module.lessons.length >= 1);
  }
});

test("challenge content has 26 valid challenges", () => {
  assert.equal(challenges.length, 26);
  for (const challenge of challenges) validateChallenge(challenge, "test");
  assert.equal(challenges.filter((challenge) => challenge.type === "short").length, 8);
  assert.equal(challenges.filter((challenge) => challenge.type === "review").length, 6);
  assert.equal(challenges.filter((challenge) => challenge.type === "multi").length, 5);
  assert.equal(challenges.filter((challenge) => challenge.type === "project").length, 6);
  assert.equal(challenges.filter((challenge) => challenge.type === "capstone").length, 1);
});

test("search index covers all authored content with bilingual fields", () => {
  assert.equal(searchData.entries.length, 499);
  for (const entry of searchData.entries) {
    assert.ok(entry.id && entry.type && entry.href);
    assert.ok(entry.title.es && entry.title.en);
    assert.ok(entry.text.es && entry.text.en);
  }
});

test("reference has 84 elements, 46 attributes, and 60 terms", () => {
  assert.equal(reference.length, 190);
  assert.equal(reference.filter((entry) => entry.kind === "element").length, 84);
  assert.equal(reference.filter((entry) => entry.kind === "attribute").length, 46);
  assert.equal(reference.filter((entry) => entry.kind === "term").length, 60);
  for (const entry of reference) {
    validateReferenceEntry(entry, "test");
    assert.ok(entry.purpose.es && entry.purpose.en);
    assert.ok(entry.notes.es && entry.notes.en);
    assert.ok(entry.a11y.es && entry.a11y.en);
  }
});

test("reference related ids point to registered content", () => {
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const exerciseIds = new Set(exercises.map((exercise) => exercise.id));
  for (const entry of reference) {
    for (const id of entry.relatedLessonIds) assert.ok(lessonIds.has(id), `${entry.id}: ${id}`);
    for (const id of entry.relatedExerciseIds) assert.ok(exerciseIds.has(id), `${entry.id}: ${id}`);
  }
});
