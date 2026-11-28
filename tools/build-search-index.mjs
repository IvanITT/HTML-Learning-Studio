/**
 * Build the local search index from authored content. Runs in development;
 * runtime only reads the static JSON. The index contains no remote URLs.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const read = async (relative) => JSON.parse(await fs.readFile(path.join(ROOT, relative), "utf8"));
const pick = (value, lang) => (typeof value === "string" ? value : value?.[lang] ?? "");
const strip = (value) => String(value ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function localizedText(values, lang) {
  const parts = [];
  const visit = (value) => {
    if (typeof value === "string") parts.push(value);
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") {
      if (typeof value[lang] === "string") parts.push(value[lang]);
      for (const [key, child] of Object.entries(value)) {
        if (key !== "es" && key !== "en") visit(child);
      }
    }
  };
  values.forEach(visit);
  return strip(parts.join(" "));
}

const modules = [];
const lessons = [];
const exercises = [];
const challenges = [];
const reference = [];
const manifest = await read("content/manifest.json");

for (const file of manifest.course) {
  const data = await read(path.join("content", file));
  modules.push(data.module);
  lessons.push(...data.module.lessons);
}
for (const file of manifest.exercises) {
  const data = await read(path.join("content", file));
  exercises.push(...data.exercises);
}
for (const file of manifest.challenges ?? []) {
  const data = await read(path.join("content", file));
  challenges.push(...(Array.isArray(data) ? data : data.challenges ?? []));
}
for (const file of manifest.reference ?? []) {
  const data = await read(path.join("content", file));
  reference.push(...data.entries);
}

const moduleById = new Map(modules.map((module) => [module.id, module]));
const entries = [];

for (const lesson of lessons) {
  entries.push({
    id: `lesson:${lesson.id}`,
    type: "lesson",
    href: `#/lesson/${lesson.id}`,
    moduleId: lesson.moduleId,
    title: { es: pick(lesson.title, "es"), en: pick(lesson.title, "en") },
    summary: { es: pick(lesson.summary, "es"), en: pick(lesson.summary, "en") },
    text: {
      es: localizedText([lesson.objectives, lesson.keyTakeaways, lesson.sections], "es"),
      en: localizedText([lesson.objectives, lesson.keyTakeaways, lesson.sections], "en"),
    },
    tags: [],
    concepts: [],
  });
}

for (const exercise of exercises) {
  entries.push({
    id: `exercise:${exercise.id}`,
    type: "exercise",
    href: `#/exercise/${exercise.id}`,
    moduleId: exercise.moduleId,
    title: { es: pick(exercise.title, "es"), en: pick(exercise.title, "en") },
    summary: { es: pick(exercise.brief, "es"), en: pick(exercise.brief, "en") },
    text: {
      es: localizedText([exercise.task, exercise.requirements, exercise.concepts], "es"),
      en: localizedText([exercise.task, exercise.requirements, exercise.concepts], "en"),
    },
    tags: exercise.tags,
    concepts: exercise.concepts,
  });
}

for (const challenge of challenges) {
  entries.push({
    id: `challenge:${challenge.id}`,
    type: "challenge",
    href: `#/challenges/${challenge.id}`,
    moduleId: challenge.moduleId,
    title: { es: pick(challenge.title, "es"), en: pick(challenge.title, "en") },
    summary: { es: pick(challenge.brief, "es"), en: pick(challenge.brief, "en") },
    text: {
      es: localizedText([challenge.task, challenge.requirements, challenge.hints, challenge.checklist], "es"),
      en: localizedText([challenge.task, challenge.requirements, challenge.hints, challenge.checklist], "en"),
    },
    tags: challenge.tags,
    concepts: challenge.concepts,
  });
}

for (const entry of reference) {
  entries.push({
    id: `reference:${entry.id}`,
    type: "reference",
    href: "#/reference",
    title: { es: entry.name, en: entry.name },
    summary: { es: pick(entry.purpose, "es"), en: pick(entry.purpose, "en") },
    text: {
      es: localizedText([entry.purpose, entry.notes, entry.a11y], "es"),
      en: localizedText([entry.purpose, entry.notes, entry.a11y], "en"),
    },
    tags: [entry.kind, entry.status],
    concepts: [],
  });
}

const index = {
  generatedAt: new Date().toISOString(),
  contentVersion: manifest.contentVersion,
  counts: { total: entries.length, lessons: lessons.length, exercises: exercises.length, challenges: challenges.length, reference: reference.length },
  entries,
};

await fs.writeFile(
  path.join(ROOT, "content/search-index.json"),
  JSON.stringify(index, null, 2) + "\n",
  "utf8"
);
console.log(`Search index: ${entries.length} entries`);
