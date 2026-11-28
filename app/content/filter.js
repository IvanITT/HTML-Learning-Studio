/**
 * Pure exercise-library filtering. Kept outside the view so it can be tested
 * without a DOM and reused by future search/recommendation phases.
 */

const ALL = "all";

function localized(value, lang) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object") return "";
  return value[lang] ?? value.es ?? value.en ?? "";
}

export function normalizeFilterText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function searchText(entry, lang) {
  const { item, lessonTitle } = entry;
  const pieces = [
    localized(item.title, lang),
    localized(item.brief, lang),
    ...(Array.isArray(item.task?.[lang]) ? item.task[lang] : []),
    ...(item.tags ?? []),
    ...(item.concepts ?? []),
    lessonTitle ? localized(lessonTitle, lang) : "",
  ];
  return normalizeFilterText(pieces.join(" "));
}

export function filterExercises(entries, filters = {}, lang = "es") {
  const query = normalizeFilterText(filters.query);
  const moduleId = filters.moduleId || ALL;
  const difficulty = filters.difficulty || ALL;
  const status = filters.status || ALL;
  const type = filters.type || ALL;

  return entries
    .filter((entry) => {
      const { item, record } = entry;
      if (query && !searchText(entry, lang).includes(query)) {
        return false;
      }
      if (moduleId !== ALL && item.moduleId !== moduleId) return false;
      if (difficulty !== ALL && Number(item.difficulty) !== Number(difficulty)) return false;
      if (type !== ALL && item.type !== type) return false;
      if (status !== ALL) {
        const current = record?.status ?? "not_started";
        if (current !== status) return false;
      }
      return true;
    })
    .sort((left, right) => {
      const moduleCompare = String(left.item.moduleId).localeCompare(String(right.item.moduleId));
      if (moduleCompare) return moduleCompare;
      return (left.item.order ?? 0) - (right.item.order ?? 0);
    });
}
