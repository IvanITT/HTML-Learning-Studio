/**
 * Content validator (development CLI).
 *
 * Reads the manifest and every content file, reuses the runtime schema checks,
 * and verifies IDs, cross-references, and bilingual completeness. Exits with a
 * non-zero code if anything is wrong.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateModule, validateExercise, validateReferenceEntry, validateChallenge, ContentError } from "../app/content/loader.js";
import { validateCheckDefinition } from "../app/evaluator/checks.js";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const errors = [];

function fail(message) {
  errors.push(message);
}

async function readJSON(relativePath) {
  const absolute = path.join(ROOT, relativePath);
  try {
    const raw = await fs.readFile(absolute, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${relativePath}: ${error.message}`);
  }
}

function assertUnique(map, id, kind) {
  if (map.has(id)) fail(`Duplicate ${kind} id: ${id}`);
  map.set(id, true);
}

async function main() {
  console.log("HTML Learning Studio — content validation\n");

  let manifest;
  try {
    manifest = await readJSON("content/manifest.json");
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }

  if (!manifest || !Array.isArray(manifest.course) || !Array.isArray(manifest.exercises)) {
    console.error("Manifest must contain course and exercises arrays.");
    process.exit(1);
  }

  const moduleIds = new Map();
  const lessonIds = new Map();
  const exerciseIds = new Map();
  const referenceIds = new Map();
  const challengeIds = new Map();
  const lessons = [];
  const exercises = [];
  let referenceCount = 0;

  for (const file of manifest.course) {
    const relative = path.join("content", file);
    let data;
    try {
      data = await readJSON(relative);
      validateModule(data.module, relative);
    } catch (error) {
      fail(error instanceof ContentError ? error.message : `${relative}: ${error.message}`);
      continue;
    }

    const module = data.module;
    if (moduleIds.has(module.id)) fail(`Duplicate module id: ${module.id}`);
    moduleIds.set(module.id, true);

    for (const lesson of module.lessons) {
      if (lessonIds.has(lesson.id)) fail(`Duplicate lesson id: ${lesson.id}`);
      lessonIds.set(lesson.id, true);
      lessons.push({ lesson, moduleId: module.id, file: relative });
    }
  }

  for (const file of manifest.exercises) {
    const relative = path.join("content", file);
    let data;
    try {
      data = await readJSON(relative);
      if (!Array.isArray(data.exercises)) {
        fail(`${relative}: exercises must be an array`);
        continue;
      }
      for (const exercise of data.exercises) {
        validateExercise(exercise, data.moduleId, relative);
      }
    } catch (error) {
      fail(error instanceof ContentError ? error.message : `${relative}: ${error.message}`);
      continue;
    }

    for (const exercise of data.exercises) {
      if (exerciseIds.has(exercise.id)) fail(`Duplicate exercise id: ${exercise.id}`);
      exerciseIds.set(exercise.id, true);
      exercises.push({ exercise, file: relative });

      if (!moduleIds.has(exercise.moduleId)) {
        fail(`Exercise ${exercise.id} references unknown module ${exercise.moduleId}`);
      }
      if (!lessonIds.has(exercise.lessonId)) {
        fail(`Exercise ${exercise.id} references unknown lesson ${exercise.lessonId}`);
      }

      for (const requirement of exercise.requirements) {
        const issues = validateCheckDefinition(requirement.check);
        if (issues.length) {
          fail(
            `Exercise ${exercise.id} requirement ${requirement.id}: ${issues.join("; ")}`
          );
        }
      }
    }
  }

  for (const file of manifest.reference ?? []) {
    const relative = path.join("content", file);
    let data;
    try {
      data = await readJSON(relative);
      if (!Array.isArray(data.entries)) {
        fail(`${relative}: reference file needs an entries array`);
        continue;
      }
      for (const entry of data.entries) {
        validateReferenceEntry(entry, relative);
        if (referenceIds.has(entry.id)) {
          fail(`Duplicate reference id: ${entry.id}`);
        }
        referenceIds.set(entry.id, entry);
        referenceCount += 1;
        for (const lessonId of entry.relatedLessonIds) {
          if (!lessonIds.has(lessonId)) {
            fail(`Reference ${entry.id} references unknown lesson ${lessonId}`);
          }
        }
        for (const exerciseId of entry.relatedExerciseIds) {
          if (!exerciseIds.has(exerciseId)) {
            fail(`Reference ${entry.id} references unknown exercise ${exerciseId}`);
          }
        }
      }
    } catch (error) {
      fail(error instanceof ContentError ? error.message : `${relative}: ${error.message}`);
    }
  }

  for (const file of manifest.challenges ?? []) {
    const relative = path.join("content", file);
    let data;
    try {
      data = await readJSON(relative);
      const entries = Array.isArray(data) ? data : data.challenges;
      if (!Array.isArray(entries)) {
        fail(`${relative}: challenge file needs a challenge array`);
        continue;
      }
      for (const challenge of entries) {
        validateChallenge(challenge, relative);
        if (challengeIds.has(challenge.id)) fail(`Duplicate challenge id: ${challenge.id}`);
        challengeIds.set(challenge.id, challenge);
        if (!moduleIds.has(challenge.moduleId)) {
          fail(`Challenge ${challenge.id} references unknown module ${challenge.moduleId}`);
        }
      }
    } catch (error) {
      fail(error instanceof ContentError ? error.message : `${relative}: ${error.message}`);
    }
  }

  // Reference both directions.
  const normalize = (value) =>
    String(value ?? "")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const signatures = new Map();
  for (const { exercise } of exercises) {
    const signature = [
      normalize(exercise.title.es),
      normalize(exercise.title.en),
      normalize(exercise.brief.es),
      normalize(exercise.brief.en),
      normalize(exercise.solution),
    ].join("|");
    if (signatures.has(signature)) {
      fail(`Duplicate normalized exercise content: ${signatures.get(signature)} and ${exercise.id}`);
    } else {
      signatures.set(signature, exercise.id);
    }
  }

  for (const { lesson } of lessons) {
    for (const exerciseId of lesson.exerciseIds) {
      if (!exerciseIds.has(exerciseId)) {
        fail(`Lesson ${lesson.id} lists unknown exercise ${exerciseId}`);
      }
    }
    for (const prerequisite of lesson.prerequisites) {
      if (!lessonIds.has(prerequisite)) {
        fail(`Lesson ${lesson.id} has unknown prerequisite ${prerequisite}`);
      }
    }
    for (const related of lesson.relatedLessonIds) {
      if (!lessonIds.has(related)) {
        fail(`Lesson ${lesson.id} has unknown related lesson ${related}`);
      }
    }
    for (const section of lesson.sections) {
      if (section.type === "try" && !exerciseIds.has(section.exerciseId)) {
        fail(`Lesson ${lesson.id} try section references unknown exercise ${section.exerciseId}`);
      }
    }
  }

  for (const { exercise } of exercises) {
    const lesson = lessons.find(({ lesson }) => lesson.id === exercise.lessonId)?.lesson;
    if (lesson && !lesson.exerciseIds.includes(exercise.id)) {
      fail(`Lesson ${lesson.id} does not list exercise ${exercise.id}`);
    }
  }

  if (manifest.contentVersion !== "0.1.0-phase1" && manifest.phase === 1) {
    console.log(`Note: manifest contentVersion is ${manifest.contentVersion}.`);
  }

  console.log(`Modules:   ${moduleIds.size}`);
  console.log(`Lessons:   ${lessonIds.size}`);
  console.log(`Exercises: ${exerciseIds.size}`);
  console.log(`Checks:    ${exercises.reduce((sum, item) => sum + item.exercise.requirements.length, 0)}`);
  console.log(`Reference: ${referenceCount} entries`);
  console.log(`Challenges: ${challengeIds.size}`);

  if (errors.length) {
    console.error(`\n✗ ${errors.length} problem(s) found:\n`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exit(1);
  }

  console.log("\n✓ Content structure, IDs, references, and bilingual fields are valid.");
  console.log("  (Evaluator correctness is verified by tests/browser/index.html)");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
