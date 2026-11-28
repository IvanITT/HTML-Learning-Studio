/**
 * Local, deterministic search. No network, no fuzzy library; diacritics are
 * folded and title matches rank above body matches.
 */

export function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeSearch(query) {
  return normalizeSearchText(query).split(" ").filter(Boolean);
}

export function searchIndex(entries, query, lang = "es", { type = "all" } = {}) {
  const tokens = tokenizeSearch(query);
  if (!tokens.length) return [];
  return entries
    .filter((entry) => type === "all" || entry.type === type)
    .map((entry) => {
      const title = normalizeSearchText(entry.title?.[lang] ?? entry.title?.es ?? "");
      const summary = normalizeSearchText(entry.summary?.[lang] ?? entry.summary?.es ?? "");
      const body = normalizeSearchText(entry.text?.[lang] ?? entry.text?.es ?? "");
      const haystack = `${title} ${summary} ${body}`;
      if (!tokens.every((token) => haystack.includes(token))) return null;
      const score = tokens.reduce(
        (sum, token) =>
          sum +
          (title.includes(token) ? 10 : 0) +
          (summary.includes(token) ? 4 : 0) +
          (body.includes(token) ? 1 : 0),
        0
      );
      return { ...entry, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)))
    .slice(0, 60);
}

export function groupSearchResults(results) {
  const order = ["lesson", "exercise", "challenge", "reference"];
  const groups = new Map(order.map((type) => [type, []]));
  for (const result of results) {
    if (!groups.has(result.type)) groups.set(result.type, []);
    groups.get(result.type).push(result);
  }
  return [...groups.entries()]
    .filter(([, items]) => items.length)
    .map(([type, items]) => ({ type, items }));
}
