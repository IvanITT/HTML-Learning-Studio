import { h, icon } from "../core/dom.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import { filterExercises } from "../content/filter.js";
import { pageHead, progressChip, setDocumentTitle } from "./helpers.js";

export async function exercisesView(ctx) {
  const stats = await ctx.progress.getStats(ctx.content);
  const entries = stats.exercises.map(({ item, record }) => ({
    item,
    record,
    lessonTitle: ctx.content.lessonById.get(item.lessonId)?.title ?? null,
  }));

  ctx.setContext(t("nav.exercises"));
  ctx.shell.setActive("exercises");
  setDocumentTitle(t("nav.exercises"));

  const typeLabel = (type) => {
    const key = `exercise.type${String(type ?? "").charAt(0).toUpperCase()}${String(type ?? "").slice(1)}`;
    const translated = t(key);
    return translated === key ? type : translated;
  };

  const filters = {
    query: "",
    moduleId: "all",
    difficulty: "all",
    status: "all",
    type: "all",
  };

  const searchInput = h("input", {
    class: "input filter-search",
    type: "search",
    id: "exercise-filter-query",
    placeholder: t("exercise.filterSearchPlaceholder"),
    autocomplete: "off",
    spellcheck: "false",
  });

  const modules = new Map();
  for (const { item } of entries) {
    const module = ctx.content.moduleById.get(item.moduleId);
    if (module && !modules.has(module.id)) modules.set(module.id, module);
  }
  const moduleSelect = h(
    "select",
    { class: "select", id: "exercise-filter-module" },
    h("option", { value: "all", text: t("exercise.allModules") }),
    ...Array.from(modules.values()).map((module) =>
      h("option", {
        value: module.id,
        text: `${t("course.module")} ${String(module.number).padStart(2, "0")} · ${pick(
          module.title
        )}`,
      })
    )
  );

  const difficulties = [...new Set(entries.map(({ item }) => item.difficulty))].sort(
    (a, b) => a - b
  );
  const difficultySelect = h(
    "select",
    { class: "select", id: "exercise-filter-difficulty" },
    h("option", { value: "all", text: t("exercise.allDifficulties") }),
    ...difficulties.map((difficulty) =>
      h("option", {
        value: String(difficulty),
        text: t("exercise.difficulty", { n: difficulty }),
      })
    )
  );

  const statusSelect = h(
    "select",
    { class: "select", id: "exercise-filter-status" },
    h("option", { value: "all", text: t("exercise.allStatuses") }),
    h("option", { value: "not_started", text: t("common.notStarted") }),
    h("option", { value: "in_progress", text: t("common.inProgress") }),
    h("option", { value: "completed", text: t("common.completed") })
  );

  const types = [...new Set(entries.map(({ item }) => item.type))].sort();
  const typeSelect = h(
    "select",
    { class: "select", id: "exercise-filter-type" },
    h("option", { value: "all", text: t("exercise.allTypes") }),
    ...types.map((type) => h("option", { value: type, text: typeLabel(type) }))
  );

  const clearButton = h(
    "button",
    { class: "btn btn-ghost btn-sm", type: "button" },
    icon("x"),
    h("span", { text: t("exercise.clearFilters") })
  );

  const resultsCount = h("p", {
    class: "filter-count",
    "aria-live": "polite",
    text: "",
  });

  const cardsGrid = h("div", { class: "exercise-library-grid" });
  const emptyState = h(
    "div",
    { class: "empty-state", hidden: true },
    h("span", { class: "icon-tile" }, icon("search")),
    h("strong", { text: t("exercise.noResultsTitle") }),
    h("p", { text: t("exercise.noResultsText") }),
    h(
      "button",
      { class: "btn btn-secondary btn-sm", type: "button" },
      h("span", { text: t("exercise.clearFilters") })
    )
  );

  const filterCard = h(
    "section",
    { class: "card card-pad filter-card", "aria-labelledby": "exercise-library-title" },
    h(
      "div",
      { class: "card-head" },
      h(
        "div",
        null,
        h("h2", { class: "card-title", id: "exercise-library-title", text: t("exercise.libraryTitle") }),
        h("p", { class: "card-sub", text: t("exercise.libraryIntro") })
      )
    ),
    h(
      "div",
      { class: "filter-grid" },
      h(
        "div",
        { class: "filter-field filter-field-wide" },
        h("label", { for: "exercise-filter-query", text: t("exercise.filterSearch") }),
        searchInput
      ),
      h(
        "div",
        { class: "filter-field" },
        h("label", { for: "exercise-filter-module", text: t("exercise.filterModule") }),
        moduleSelect
      ),
      h(
        "div",
        { class: "filter-field" },
        h("label", { for: "exercise-filter-difficulty", text: t("exercise.filterDifficulty") }),
        difficultySelect
      ),
      h(
        "div",
        { class: "filter-field" },
        h("label", { for: "exercise-filter-status", text: t("exercise.filterStatus") }),
        statusSelect
      ),
      h(
        "div",
        { class: "filter-field" },
        h("label", { for: "exercise-filter-type", text: t("exercise.filterType") }),
        typeSelect
      )
    ),
    h("div", { class: "filter-foot" }, resultsCount, clearButton)
  );

  const cardFor = ({ item, record }) => {
    const lesson = ctx.content.lessonById.get(item.lessonId);
    return h(
      "article",
      { class: "card card-pad exercise-card", "aria-labelledby": `ex-title-${item.id}` },
      h(
        "div",
        { class: "card-head" },
        h(
          "div",
          null,
          h(
            "div",
            { class: "route-title-row" },
            h("span", { class: "icon-tile icon-tile-accent" }, icon("code")),
            h("h2", { class: "card-title", id: `ex-title-${item.id}`, text: pick(item.title) })
          ),
          h("p", { class: "card-sub", text: pick(item.brief) })
        ),
        progressChip(record?.status ?? "not_started")
      ),
      h(
        "div",
        { class: "exercise-meta", style: { marginTop: "0.4rem" } },
        h("span", { class: "chip", text: t("exercise.difficulty", { n: item.difficulty }) }),
        h("span", { class: "chip", text: t("common.minutes", { n: item.estimatedMinutes }) }),
        h("span", {
          class: "chip",
          text: t("exercise.requirementCount", {
            n: item.requirements.filter((requirement) => requirement.required !== false).length,
          }),
        }),
        h("span", { class: "chip", text: typeLabel(item.type) }),
        h("span", { class: "chip", text: pick(lesson.title) })
      ),
      h(
        "div",
        { class: "page-actions" },
        h(
          "a",
          { class: "btn btn-primary", href: `#/exercise/${item.id}` },
          icon("play"),
          h("span", { text: t("common.open") })
        ),
        h(
          "a",
          { class: "btn btn-ghost", href: `#/lesson/${item.lessonId}` },
          icon("book"),
          h("span", { text: t("dashboard.nextCtaLesson") })
        )
      )
    );
  };

  function syncFilterState() {
    filters.query = searchInput.value;
    filters.moduleId = moduleSelect.value;
    filters.difficulty = difficultySelect.value;
    filters.status = statusSelect.value;
    filters.type = typeSelect.value;
  }

  function render() {
    syncFilterState();
    const filtered = filterExercises(entries, filters, getLang());
    const total = entries.length;
    resultsCount.textContent =
      total === 1
        ? t("exercise.resultsCountOne", { shown: filtered.length, total })
        : t("exercise.resultsCount", { shown: filtered.length, total });

    cardsGrid.replaceChildren(...filtered.map(cardFor));
    emptyState.hidden = filtered.length > 0;
    cardsGrid.hidden = filtered.length === 0;

    const hasFilters =
      Boolean(filters.query.trim()) ||
      filters.moduleId !== "all" ||
      filters.difficulty !== "all" ||
      filters.status !== "all" ||
      filters.type !== "all";
    clearButton.disabled = !hasFilters;
  }

  function clearFilters() {
    searchInput.value = "";
    moduleSelect.value = "all";
    difficultySelect.value = "all";
    statusSelect.value = "all";
    typeSelect.value = "all";
    render();
    searchInput.focus();
  }

  searchInput.addEventListener("input", render);
  moduleSelect.addEventListener("change", render);
  difficultySelect.addEventListener("change", render);
  statusSelect.addEventListener("change", render);
  typeSelect.addEventListener("change", render);
  clearButton.addEventListener("click", clearFilters);
  emptyState.querySelector("button").addEventListener("click", clearFilters);

  render();

  const node = h(
    "div",
    null,
    pageHead({
      kicker: t("app.phase"),
      title: t("nav.exercises"),
      subtitle: t("course.sampleText"),
      actions: [
        h(
          "a",
          { class: "btn btn-secondary", href: "#/learn" },
          icon("book"),
          h("span", { text: t("nav.learn") })
        ),
      ],
    }),
    filterCard,
    cardsGrid,
    emptyState,
    h(
      "div",
      { class: "sample-notice" },
      icon("info"),
      h("span", { text: t("course.plannedText") })
    )
  );

  return { node };
}
