/**
 * Content loader.
 *
 * Content is static JSON served from the same origin. The manifest lists the
 * files; each file is validated just enough to fail loudly on authoring errors
 * without taking down the whole application.
 */

import { validateCheckDefinition } from "../evaluator/checks.js";

export class ContentError extends Error {
  constructor(message, path = "") {
    super(path ? `${message} (${path})` : message);
    this.name = "ContentError";
    this.path = path;
  }
}

const manifestCache = new Map();

async function fetchJSON(path) {
  const url = new URL(path, document.baseURI);
  let response;
  try {
    response = await fetch(url, { cache: "no-store" });
  } catch (error) {
    throw new ContentError(`Network error while loading ${path}`, path);
  }
  if (!response.ok) {
    throw new ContentError(`HTTP ${response.status} while loading ${path}`, path);
  }
  try {
    return await response.json();
  } catch {
    throw new ContentError(`Invalid JSON in ${path}`, path);
  }
}

function assertLocalized(value, path) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ContentError("Expected a localized {es, en} object", path);
  }
  for (const lang of ["es", "en"]) {
    if (typeof value[lang] !== "string" || !value[lang].trim()) {
      throw new ContentError(`Missing localized "${lang}" text`, path);
    }
  }
}

function assertLocalizedArray(value, path) {
  if (!value || typeof value !== "object") {
    throw new ContentError("Expected a localized array {es: [], en: []}", path);
  }
  for (const lang of ["es", "en"]) {
    if (!Array.isArray(value[lang]) || value[lang].length === 0) {
      throw new ContentError(`Missing localized "${lang}" list`, path);
    }
    value[lang].forEach((item, index) => {
      if (typeof item !== "string" || !item.trim()) {
        throw new ContentError(`Empty "${lang}" list item at ${index}`, path);
      }
    });
  }
}

function assertLocalizedItems(items, path) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ContentError("Expected a non-empty localized list", path);
  }
  items.forEach((item, index) => assertLocalized(item, `${path}[${index}]`));
}

export function validateModule(module, path) {
  if (!module || typeof module !== "object") {
    throw new ContentError("Missing module object", path);
  }
  if (!module.id || !/^m\d{2}$/.test(module.id)) {
    throw new ContentError("Invalid module id", `${path}.module.id`);
  }
  assertLocalized(module.title, `${path}.module.title`);
  assertLocalized(module.summary, `${path}.module.summary`);
  if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
    throw new ContentError("Module has no lessons", `${path}.module.lessons`);
  }

  for (const lesson of module.lessons) {
    const lessonPath = `${path}:lesson:${lesson.id ?? "?"}`;
    if (!lesson.id || !/^m\d{2}-l\d{2}$/.test(lesson.id)) {
      throw new ContentError("Invalid lesson id", lessonPath);
    }
    if (lesson.moduleId !== module.id) {
      throw new ContentError("Lesson moduleId does not match its file", lessonPath);
    }
    assertLocalized(lesson.title, `${lessonPath}.title`);
    assertLocalized(lesson.summary, `${lessonPath}.summary`);
    assertLocalizedItems(lesson.objectives, `${lessonPath}.objectives`);
    if (!Number.isFinite(lesson.estimatedMinutes) || lesson.estimatedMinutes <= 0) {
      throw new ContentError("Invalid estimatedMinutes", lessonPath);
    }
    if (!["beginner", "intermediate", "advanced"].includes(lesson.difficulty)) {
      throw new ContentError("Invalid difficulty", lessonPath);
    }
    if (!Array.isArray(lesson.sections) || lesson.sections.length === 0) {
      throw new ContentError("Lesson has no sections", lessonPath);
    }
    for (const section of lesson.sections) {
      if (!section.id || !/^[a-z0-9-]+$/.test(section.id)) {
        throw new ContentError("Section needs a stable kebab-case id", lessonPath);
      }
      if (!section.type) {
        throw new ContentError("Section has no type", lessonPath);
      }
      const sectionPath = `${lessonPath}.sections.${section.id}`;
      const sectionTypes = ["prose", "callout", "code", "demo", "compare", "checklist", "try", "figure"];
      if (!sectionTypes.includes(section.type)) {
        throw new ContentError(`Unknown section type "${section.type}"`, sectionPath);
      }
      if (section.type === "prose") {
        assertLocalized(section.body, `${sectionPath}.body`);
      } else if (section.type === "callout") {
        assertLocalized(section.body, `${sectionPath}.body`);
        if (
          section.tone &&
          !["info", "warning", "danger", "success"].includes(section.tone)
        ) {
          throw new ContentError("Invalid callout tone", sectionPath);
        }
      } else if (section.type === "code") {
        if (typeof section.code !== "string" || !section.code.trim()) {
          throw new ContentError("Code section has no code", sectionPath);
        }
      } else if (section.type === "demo") {
        if (typeof section.html !== "string" || !section.html.trim()) {
          throw new ContentError("Demo section has no html", sectionPath);
        }
      } else if (section.type === "figure") {
        if (typeof section.html !== "string" || !section.html.trim()) {
          throw new ContentError("Figure section has no html", sectionPath);
        }
        if (
          section.height !== undefined &&
          (!Number.isFinite(section.height) || section.height < 100 || section.height > 520)
        ) {
          throw new ContentError("Figure height must be between 100 and 520", sectionPath);
        }
        assertLocalized(section.caption, `${sectionPath}.caption`);
      } else if (section.type === "compare") {
        if (typeof section.bad !== "string" || typeof section.good !== "string") {
          throw new ContentError("Compare section needs bad and good code", sectionPath);
        }
        assertLocalized(section.why, `${sectionPath}.why`);
      } else if (section.type === "checklist") {
        assertLocalizedArray(section.items, `${sectionPath}.items`);
      } else if (section.type === "try") {
        assertLocalized(section.body, `${sectionPath}.body`);
        if (!section.exerciseId) {
          throw new ContentError("Try section needs an exerciseId", sectionPath);
        }
      }
    }
    assertLocalizedArray(lesson.keyTakeaways, `${lessonPath}.keyTakeaways`);
    if (!Array.isArray(lesson.knowledgeCheck)) {
      throw new ContentError("knowledgeCheck must be an array", lessonPath);
    }
    for (const question of lesson.knowledgeCheck) {
      assertLocalized(question.prompt, `${lessonPath}.knowledgeCheck.prompt`);
      assertLocalized(question.explanation, `${lessonPath}.knowledgeCheck.explanation`);
      if (!Array.isArray(question.options) || question.options.length < 2) {
        throw new ContentError("Knowledge check needs at least two options", lessonPath);
      }
      for (const option of question.options) {
        assertLocalized(option.text, `${lessonPath}.knowledgeCheck.option`);
      }
      if (!question.options.some((option) => option.id === question.answer)) {
        throw new ContentError("Knowledge check answer does not match an option", lessonPath);
      }
    }
    if (!Array.isArray(lesson.commonMistakes)) {
      throw new ContentError("commonMistakes must be an array", lessonPath);
    }
    for (const mistake of lesson.commonMistakes) {
      if (!mistake.bad || !mistake.good) {
        throw new ContentError("Common mistake needs bad and good code", lessonPath);
      }
      assertLocalized(mistake.why, `${lessonPath}.commonMistakes.why`);
    }
    if (!Array.isArray(lesson.exerciseIds)) {
      throw new ContentError("exerciseIds must be an array", lessonPath);
    }
    if (!Array.isArray(lesson.prerequisites)) {
      throw new ContentError("prerequisites must be an array", lessonPath);
    }
    if (!Array.isArray(lesson.relatedLessonIds)) {
      throw new ContentError("relatedLessonIds must be an array", lessonPath);
    }
    for (const id of [...lesson.prerequisites, ...lesson.relatedLessonIds]) {
      if (typeof id !== "string" || !/^m\d{2}-l\d{2}$/.test(id)) {
        throw new ContentError("Invalid lesson reference", lessonPath);
      }
      if (id === lesson.id) {
        throw new ContentError("Lesson cannot reference itself", lessonPath);
      }
    }
  }
}

export function validateExercise(exercise, moduleId, path) {
  if (!exercise || typeof exercise !== "object") {
    throw new ContentError("Missing exercise object", path);
  }
  if (!exercise.id || !/^ex-m\d{2}-\d{2}$/.test(exercise.id)) {
    throw new ContentError("Invalid exercise id", path);
  }
  if (exercise.moduleId !== moduleId) {
    throw new ContentError("Exercise moduleId does not match its file", path);
  }
  if (!exercise.lessonId || !/^m\d{2}-l\d{2}$/.test(exercise.lessonId)) {
    throw new ContentError("Exercise needs a valid lessonId", path);
  }
  if (!Number.isInteger(exercise.order) || exercise.order < 1) {
    throw new ContentError("Exercise order must be a positive integer", path);
  }
  if (!["build", "fix", "complete", "review"].includes(exercise.type)) {
    throw new ContentError("Exercise type is not supported", path);
  }
  if (!Number.isInteger(exercise.difficulty) || exercise.difficulty < 1 || exercise.difficulty > 5) {
    throw new ContentError("Exercise difficulty must be an integer from 1 to 5", path);
  }
  if (!Number.isFinite(exercise.estimatedMinutes) || exercise.estimatedMinutes <= 0) {
    throw new ContentError("Exercise estimatedMinutes must be positive", path);
  }
  assertLocalized(exercise.title, `${path}.title`);
  assertLocalized(exercise.brief, `${path}.brief`);
  assertLocalizedArray(exercise.task, `${path}.task`);
  if (typeof exercise.starter !== "string" || !exercise.starter.trim()) {
    throw new ContentError("Exercise starter is empty", path);
  }
  if (typeof exercise.solution !== "string" || !exercise.solution.trim()) {
    throw new ContentError("Exercise solution is empty", path);
  }
  if (!Array.isArray(exercise.requirements) || exercise.requirements.length === 0) {
    throw new ContentError("Exercise has no requirements", path);
  }
  const requirementIds = new Set();
  let requiredCount = 0;
  for (const requirement of exercise.requirements) {
    if (!requirement.id || requirementIds.has(requirement.id)) {
      throw new ContentError("Requirement ids must be unique", path);
    }
    requirementIds.add(requirement.id);
    if (requirement.required !== undefined && typeof requirement.required !== "boolean") {
      throw new ContentError("Requirement required must be a boolean", path);
    }
    if (requirement.required !== false) requiredCount += 1;
    if (!requirement.check || typeof requirement.check.type !== "string") {
      throw new ContentError("Requirement has no check type", path);
    }
    const checkIssues = validateCheckDefinition(requirement.check);
    if (checkIssues.length) {
      throw new ContentError(
        `Requirement ${requirement.id} check is invalid: ${checkIssues.join("; ")}`,
        path
      );
    }
    assertLocalized(requirement.label, `${path}.requirements.${requirement.id}.label`);
    assertLocalized(requirement.message, `${path}.requirements.${requirement.id}.message`);
    assertLocalized(requirement.why, `${path}.requirements.${requirement.id}.why`);
    if (requirement.hint) {
      assertLocalized(requirement.hint, `${path}.requirements.${requirement.id}.hint`);
    }
  }
  if (requiredCount === 0) {
    throw new ContentError("Exercise needs at least one required requirement", path);
  }
  if (!Array.isArray(exercise.hints) || exercise.hints.length < 1) {
    throw new ContentError("Exercise needs at least one hint", path);
  }
  exercise.hints.forEach((hint, index) =>
    assertLocalized(hint, `${path}.hints[${index}]`)
  );
  assertLocalized(exercise.successMessage, `${path}.successMessage`);
  if (!Array.isArray(exercise.tags) || !Array.isArray(exercise.concepts)) {
    throw new ContentError("Exercise needs tags and concepts arrays", path);
  }
  for (const [name, values] of [
    ["tags", exercise.tags],
    ["concepts", exercise.concepts],
  ]) {
    if (!values.length || values.some((value) => typeof value !== "string" || !value.trim())) {
      throw new ContentError(`Exercise ${name} must contain non-empty strings`, path);
    }
  }
}

export function validateReferenceEntry(entry, path = "reference") {
  if (!entry || typeof entry !== "object") {
    throw new ContentError("Missing reference entry", path);
  }
  if (!entry.id || !/^(element|attribute|term)-[a-z0-9-]+$/.test(entry.id)) {
    throw new ContentError("Invalid reference id", path);
  }
  if (!["element", "attribute", "term"].includes(entry.kind)) {
    throw new ContentError("Invalid reference kind", `${path}.${entry.id}`);
  }
  if (!["current", "obsolete", "deprecated"].includes(entry.status)) {
    throw new ContentError("Invalid reference status", `${path}.${entry.id}`);
  }
  if (typeof entry.name !== "string" || !entry.name.trim()) {
    throw new ContentError("Reference needs a name", `${path}.${entry.id}`);
  }
  assertLocalized(entry.purpose, `${path}.${entry.id}.purpose`);
  assertLocalized(entry.notes, `${path}.${entry.id}.notes`);
  assertLocalized(entry.a11y, `${path}.${entry.id}.a11y`);
  if (typeof entry.syntax !== "string" || typeof entry.example !== "string") {
    throw new ContentError("Reference needs syntax and example strings", `${path}.${entry.id}`);
  }
  if (!Array.isArray(entry.relatedLessonIds) || !Array.isArray(entry.relatedExerciseIds)) {
    throw new ContentError("Reference needs related id arrays", `${path}.${entry.id}`);
  }
}

export function validateChallenge(challenge, path = "challenge") {
  if (!challenge || typeof challenge !== "object") {
    throw new ContentError("Missing challenge object", path);
  }
  if (!/^ch-\d{2}$/.test(challenge.id ?? "")) {
    throw new ContentError("Invalid challenge id", path);
  }
  if (!/^m\d{2}$/.test(challenge.moduleId ?? "")) {
    throw new ContentError("Invalid challenge moduleId", path);
  }
  if (!["short", "review", "multi", "project", "capstone"].includes(challenge.type)) {
    throw new ContentError("Invalid challenge type", path);
  }
  if (!Number.isInteger(challenge.difficulty) || challenge.difficulty < 1 || challenge.difficulty > 5) {
    throw new ContentError("Invalid challenge difficulty", path);
  }
  if (!Number.isFinite(challenge.estimatedMinutes) || challenge.estimatedMinutes <= 0) {
    throw new ContentError("Invalid challenge estimatedMinutes", path);
  }
  assertLocalized(challenge.title, `${path}.${challenge.id}.title`);
  assertLocalized(challenge.brief, `${path}.${challenge.id}.brief`);
  assertLocalizedArray(challenge.task, `${path}.${challenge.id}.task`);
  if (!Array.isArray(challenge.files) || challenge.files.length === 0) {
    throw new ContentError("Challenge needs files", `${path}.${challenge.id}`);
  }
  const names = new Set();
  for (const file of challenge.files) {
    if (!file?.name || names.has(file.name) || typeof file.content !== "string") {
      throw new ContentError("Invalid or duplicate challenge file", `${path}.${challenge.id}`);
    }
    names.add(file.name);
  }
  if (!names.has("index.html")) {
    throw new ContentError("Challenge needs index.html", `${path}.${challenge.id}`);
  }
  if (!Array.isArray(challenge.requirements) || challenge.requirements.length === 0) {
    throw new ContentError("Challenge needs requirements", `${path}.${challenge.id}`);
  }
  const requirementIds = new Set();
  for (const requirement of challenge.requirements) {
    if (!requirement.id || requirementIds.has(requirement.id)) {
      throw new ContentError("Challenge requirement ids must be unique", `${path}.${challenge.id}`);
    }
    requirementIds.add(requirement.id);
    const issues = validateCheckDefinition(requirement.check);
    if (issues.length) {
      throw new ContentError(`Invalid challenge check: ${issues.join("; ")}`, `${path}.${challenge.id}`);
    }
    for (const field of ["label", "message", "why", "hint"]) {
      assertLocalized(requirement[field], `${path}.${challenge.id}.${requirement.id}.${field}`);
    }
  }
  if (!Array.isArray(challenge.checklist)) {
    throw new ContentError("Challenge checklist must be an array", `${path}.${challenge.id}`);
  }
  for (const item of challenge.checklist) {
    if (!item?.id || !item.text || !requirementIds.has(item.requirementId)) {
      throw new ContentError("Checklist item must reference a requirement", `${path}.${challenge.id}`);
    }
    assertLocalized(item.text, `${path}.${challenge.id}.${item.id}`);
  }
  if (!Array.isArray(challenge.hints) || challenge.hints.length === 0) {
    throw new ContentError("Challenge needs hints", `${path}.${challenge.id}`);
  }
  challenge.hints.forEach((hint, index) => assertLocalized(hint, `${path}.${challenge.id}.hints.${index}`));
  if (!Array.isArray(challenge.solutionFiles) || challenge.solutionFiles.length === 0) {
    throw new ContentError("Challenge needs solutionFiles", `${path}.${challenge.id}`);
  }
  if (!challenge.solutionFiles.some((file) => file.name === "index.html")) {
    throw new ContentError("Challenge solution needs index.html", `${path}.${challenge.id}`);
  }
  assertLocalized(challenge.successMessage, `${path}.${challenge.id}.successMessage`);
}

export async function loadContent() {
  const manifest = await fetchJSON("content/manifest.json");

  if (!manifest || typeof manifest !== "object") {
    throw new ContentError("Invalid manifest", "content/manifest.json");
  }
  if (!Array.isArray(manifest.course) || !Array.isArray(manifest.exercises)) {
    throw new ContentError("Manifest needs course and exercises arrays", "content/manifest.json");
  }

  const modules = [];
  const lessons = [];
  const exercises = [];
  const moduleById = new Map();
  const lessonById = new Map();
  const exerciseById = new Map();

  for (const file of manifest.course) {
    const path = `content/${file}`;
    const data = await fetchJSON(path);
    const module = data.module;
    validateModule(module, path);

    if (moduleById.has(module.id)) {
      throw new ContentError(`Duplicate module id ${module.id}`, path);
    }

    const moduleRecord = {
      id: module.id,
      number: module.number ?? Number(module.id.slice(1)),
      title: module.title,
      summary: module.summary,
      lessons: [],
      exercises: [],
    };

    for (const lesson of module.lessons) {
      if (lessonById.has(lesson.id)) {
        throw new ContentError(`Duplicate lesson id ${lesson.id}`, path);
      }
      const record = { ...lesson, moduleId: module.id };
      lessonById.set(record.id, record);
      lessons.push(record);
      moduleRecord.lessons.push(record);
    }

    moduleRecord.lessons.sort((a, b) => a.order - b.order);

    modules.push(moduleRecord);
    moduleById.set(moduleRecord.id, moduleRecord);
  }

  for (const file of manifest.exercises) {
    const path = `content/${file}`;
    const data = await fetchJSON(path);
    if (!data || !Array.isArray(data.exercises)) {
      throw new ContentError("Exercise file needs an exercises array", path);
    }

    for (const exercise of data.exercises) {
      validateExercise(exercise, data.moduleId, path);
      if (exerciseById.has(exercise.id)) {
        throw new ContentError(`Duplicate exercise id ${exercise.id}`, path);
      }
      const lesson = lessonById.get(exercise.lessonId);
      if (!lesson) {
        throw new ContentError(
          `Exercise references unknown lesson ${exercise.lessonId}`,
          exercise.id
        );
      }
      if (!lesson.exerciseIds.includes(exercise.id)) {
        throw new ContentError(
          `Lesson ${lesson.id} does not list exercise ${exercise.id}`,
          exercise.id
        );
      }

      const record = { ...exercise };
      exerciseById.set(record.id, record);
      exercises.push(record);
      moduleById.get(record.moduleId)?.exercises.push(record);
    }
  }

  // Stable curriculum order.
  modules.sort((a, b) => a.number - b.number);
  lessons.sort((a, b) => {
    const mod = a.moduleId.localeCompare(b.moduleId);
    return mod !== 0 ? mod : a.order - b.order;
  });
  exercises.sort((a, b) => {
    const mod = a.moduleId.localeCompare(b.moduleId);
    return mod !== 0 ? mod : a.order - b.order;
  });

  // Map lesson -> exercise records for navigation.
  for (const exercise of exercises) {
    const lesson = lessonById.get(exercise.lessonId);
    if (lesson) {
      lesson.exercises = lesson.exercises ?? [];
      lesson.exercises.push(exercise);
    }
  }

  // Cross-check lesson.exerciseIds now that all exercises are registered.
  for (const lesson of lessons) {
    for (const exerciseId of lesson.exerciseIds) {
      if (!exerciseById.has(exerciseId)) {
        throw new ContentError(
          `Lesson ${lesson.id} references unknown exercise ${exerciseId}`,
          lesson.id
        );
      }
    }
    for (const prerequisite of lesson.prerequisites) {
      if (!lessonById.has(prerequisite)) {
        throw new ContentError(
          `Lesson ${lesson.id} has unknown prerequisite ${prerequisite}`,
          lesson.id
        );
      }
    }
    for (const relatedId of lesson.relatedLessonIds) {
      if (!lessonById.has(relatedId)) {
        throw new ContentError(
          `Lesson ${lesson.id} has unknown related lesson ${relatedId}`,
          lesson.id
        );
      }
    }
    for (const section of lesson.sections) {
      if (section.type === "try" && !exerciseById.has(section.exerciseId)) {
        throw new ContentError(
          `Try section references unknown exercise ${section.exerciseId}`,
          lesson.id
        );
      }
    }
  }

  const reference = [];
  const referenceById = new Map();
  for (const file of manifest.reference ?? []) {
    const path = `content/${file}`;
    const data = await fetchJSON(path);
    if (!data || !Array.isArray(data.entries)) {
      throw new ContentError("Reference file needs an entries array", path);
    }
    for (const entry of data.entries) {
      validateReferenceEntry(entry, path);
      if (referenceById.has(entry.id)) {
        throw new ContentError(`Duplicate reference id ${entry.id}`, path);
      }
      for (const lessonId of entry.relatedLessonIds) {
        if (!lessonById.has(lessonId)) {
          throw new ContentError(
            `Reference ${entry.id} references unknown lesson ${lessonId}`,
            path
          );
        }
      }
      for (const exerciseId of entry.relatedExerciseIds) {
        if (!exerciseById.has(exerciseId)) {
          throw new ContentError(
            `Reference ${entry.id} references unknown exercise ${exerciseId}`,
            path
          );
        }
      }
      referenceById.set(entry.id, entry);
      reference.push(entry);
    }
  }

  const challenges = [];
  const challengeById = new Map();
  for (const file of manifest.challenges ?? []) {
    const path = `content/${file}`;
    const data = await fetchJSON(path);
    const entries = Array.isArray(data) ? data : data?.challenges;
    if (!Array.isArray(entries)) {
      throw new ContentError("Challenge file needs a challenge array", path);
    }
    for (const challenge of entries) {
      validateChallenge(challenge, path);
      if (!moduleById.has(challenge.moduleId)) {
        throw new ContentError(`Challenge ${challenge.id} references unknown module ${challenge.moduleId}`, path);
      }
      if (challengeById.has(challenge.id)) {
        throw new ContentError(`Duplicate challenge id ${challenge.id}`, path);
      }
      challengeById.set(challenge.id, challenge);
      challenges.push(challenge);
    }
  }

  const searchIndex = [];
  if (manifest.search) {
    const path = `content/${manifest.search}`;
    const data = await fetchJSON(path);
    if (!data || !Array.isArray(data.entries)) {
      throw new ContentError("Search index needs an entries array", path);
    }
    searchIndex.push(...data.entries);
  }

  return {
    manifest,
    modules,
    lessons,
    exercises,
    reference,
    challenges,
    searchIndex,
    moduleById,
    lessonById,
    exerciseById,
    referenceById,
    challengeById,
    counts: {
      modules: modules.length,
      lessons: lessons.length,
      exercises: exercises.length,
      reference: reference.length,
      elements: reference.filter((entry) => entry.kind === "element").length,
      attributes: reference.filter((entry) => entry.kind === "attribute").length,
      terms: reference.filter((entry) => entry.kind === "term").length,
      challenges: challenges.length,
      search: searchIndex.length,
    },
    version: manifest.contentVersion ?? "unknown",
  };
}

export async function loadManifest() {
  if (manifestCache.has("manifest")) return manifestCache.get("manifest");
  const manifest = await fetchJSON("content/manifest.json");
  manifestCache.set("manifest", manifest);
  return manifest;
}
