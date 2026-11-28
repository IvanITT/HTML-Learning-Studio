/**
 * Content statistics. Reports what actually exists — never planned totals as if
 * they were authored content.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));

const read = async (relative) =>
  JSON.parse(await fs.readFile(path.join(ROOT, relative), "utf8"));

const manifest = await read("content/manifest.json");
const lessons = [];
const exercises = [];
const reference = [];

for (const file of manifest.course) {
  const data = await read(path.join("content", file));
  lessons.push(...data.module.lessons);
}

for (const file of manifest.exercises) {
  const data = await read(path.join("content", file));
  exercises.push(...data.exercises);
}

for (const file of manifest.reference ?? []) {
  const data = await read(path.join("content", file));
  reference.push(...data.entries);
}

const challenges = [];
for (const file of manifest.challenges ?? []) {
  const data = await read(path.join("content", file));
  challenges.push(...(Array.isArray(data) ? data : data.challenges ?? []));
}

const byDifficulty = exercises.reduce((acc, exercise) => {
  acc[exercise.difficulty] = (acc[exercise.difficulty] ?? 0) + 1;
  return acc;
}, {});

const byType = exercises.reduce((acc, exercise) => {
  acc[exercise.type] = (acc[exercise.type] ?? 0) + 1;
  return acc;
}, {});

const target = 214;
const tests = exercises.reduce(
  (sum, exercise) => sum + exercise.requirements.length,
  0
);

console.log("HTML Learning Studio — real content statistics\n");
console.log(`Content version: ${manifest.contentVersion}`);
console.log(`Modules:         ${new Set(lessons.map((lesson) => lesson.moduleId)).size}`);
console.log(`Lessons:         ${lessons.length}`);
console.log(`Exercises:       ${exercises.length} / ${target} target`);
console.log(`Requirements:    ${tests}`);
console.log(`By difficulty:   ${JSON.stringify(byDifficulty)}`);
console.log(`By type:         ${JSON.stringify(byType)}`);
console.log(`Challenges:      ${challenges.length}`);
console.log(`Reference files: ${manifest.reference?.length ?? 0}`);
console.log(`Reference items: ${reference.length} (${reference.filter((entry) => entry.kind === "element").length} elements, ${reference.filter((entry) => entry.kind === "attribute").length} attributes, ${reference.filter((entry) => entry.kind === "term").length} terms)`);
console.log("");
console.log(
  exercises.length >= 200
    ? "✓ 200+ exercise gate can be evaluated."
    : `⚠ ${200 - exercises.length} more exercises are needed before the 200+ gate.`
);
