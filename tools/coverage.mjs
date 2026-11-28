/**
 * Phase 8 coverage report. Reads the real manifest and writes a machine-readable
 * report without treating planned targets as authored content.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = async (relative) =>
  JSON.parse(await fs.readFile(path.join(ROOT, relative), "utf8"));

const manifest = await read("content/manifest.json");
const modules = [];
const exercises = [];
const reference = [];
for (const file of manifest.course) {
  const data = await read(path.join("content", file));
  modules.push(data.module);
}
for (const file of manifest.exercises) {
  const data = await read(path.join("content", file));
  exercises.push(...data.exercises);
}
for (const file of manifest.reference ?? []) {
  const data = await read(path.join("content", file));
  reference.push(...data.entries);
}

const byModule = Object.fromEntries(
  modules.map((module) => [
    module.id,
    {
      title: module.title.es,
      lessons: module.lessons.length,
      exercises: module.exercises?.length ?? exercises.filter((exercise) => exercise.moduleId === module.id).length,
    },
  ])
);
const count = (key) =>
  exercises.reduce((acc, exercise) => {
    acc[exercise[key]] = (acc[exercise[key]] ?? 0) + 1;
    return acc;
  }, {});

const report = {
  generatedAt: new Date().toISOString(),
  contentVersion: manifest.contentVersion,
  phase: manifest.phase,
  totals: {
    modules: modules.length,
    lessons: modules.reduce((sum, module) => sum + module.lessons.length, 0),
    exercises: exercises.length,
    requirements: exercises.reduce((sum, exercise) => sum + exercise.requirements.length, 0),
    reference: reference.length,
  },
  byModule,
  byType: count("type"),
  byDifficulty: count("difficulty"),
  gate: {
    exercisesTarget: 214,
    exercisesAuthored: exercises.length,
    passes200Plus: exercises.length >= 200,
    reaches214: exercises.length === 214,
  },
};

const reportDir = path.join(ROOT, "reports");
await fs.mkdir(reportDir, { recursive: true });
await fs.writeFile(
  path.join(reportDir, "phase8-coverage.json"),
  JSON.stringify(report, null, 2) + "\n",
  "utf8"
);
console.log(JSON.stringify(report, null, 2));
