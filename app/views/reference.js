import { h, icon } from "../core/dom.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import { normalizeFilterText } from "../content/filter.js";
import { createCodeBlock } from "../components/code-block.js";
import { inline, pageHead, setDocumentTitle } from "./helpers.js";

const KIND_LABEL = {
  element: "reference.kindElement",
  attribute: "reference.kindAttribute",
  term: "reference.kindTerm",
};

export async function referenceView(ctx, { query = {} } = {}) {
  const entries = ctx.content.reference ?? [];
  ctx.setContext(t("nav.reference"));
  ctx.shell.setActive("reference");
  setDocumentTitle(t("nav.reference"));

  let selected = entries.find((entry) => entry.id === query.entry) ?? entries[0] ?? null;
  const filters = { query: "", kind: "all", status: "all" };

  const searchInput = h("input", {
    class: "input",
    type: "search",
    id: "reference-search",
    placeholder: t("reference.searchPlaceholder"),
    autocomplete: "off",
    spellcheck: "false",
  });
  const kindSelect = h(
    "select",
    { class: "select", id: "reference-kind" },
    h("option", { value: "all", text: t("reference.allKinds") }),
    h("option", { value: "element", text: t("reference.elements") }),
    h("option", { value: "attribute", text: t("reference.attributes") }),
    h("option", { value: "term", text: t("reference.terms") })
  );
  const statusSelect = h(
    "select",
    { class: "select", id: "reference-status" },
    h("option", { value: "all", text: t("reference.allStatuses") }),
    h("option", { value: "current", text: t("reference.current") }),
    h("option", { value: "obsolete", text: t("reference.obsolete") }),
    h("option", { value: "deprecated", text: t("reference.deprecated") })
  );
  const count = h("p", { class: "filter-count", "aria-live": "polite" });
  const list = h("div", { class: "reference-list", role: "list" });
  const detail = h("div", { class: "reference-detail", "aria-live": "polite" });
  const empty = h(
    "div",
    { class: "empty-state", hidden: true },
    h("span", { class: "icon-tile" }, icon("search")),
    h("strong", { text: t("reference.noResults") }),
    h("p", { text: t("reference.noResultsHint") })
  );

  const statusChip = (entry) =>
    h(
      "span",
      {
        class:
          entry.status === "current"
            ? "chip chip-success"
            : entry.status === "obsolete"
              ? "chip chip-warning"
              : "chip chip-muted",
        text: t(`reference.${entry.status}`),
      }
    );

  function renderDetail(entry) {
    detail.replaceChildren();
    if (!entry) {
      detail.appendChild(
        h(
          "div",
          { class: "reference-empty" },
          h("span", { class: "icon-tile" }, icon("library")),
          h("strong", { text: t("reference.selectTitle") }),
          h("p", { text: t("reference.selectText") })
        )
      );
      return;
    }

    const lessons = entry.relatedLessonIds
      .map((id) => ctx.content.lessonById.get(id))
      .filter(Boolean);
    const exercises = entry.relatedExerciseIds
      .map((id) => ctx.content.exerciseById.get(id))
      .filter(Boolean);

    detail.appendChild(
      h(
        "article",
        { class: "reference-entry" },
        h(
          "header",
          { class: "reference-entry-head" },
          h("div", null,
            h("div", { class: "lesson-kicker", text: t(KIND_LABEL[entry.kind]) }),
            h("h2", { text: entry.name })
          ),
          h("div", { class: "reference-chips" },
            h("span", { class: "chip", text: t(KIND_LABEL[entry.kind]) }),
            statusChip(entry)
          )
        ),
        h("h3", { text: t("reference.purpose") }),
        h("p", null, inline(pick(entry.purpose))),
        h("h3", { text: t("reference.syntax") }),
        h("pre", { class: "reference-syntax" }, h("code", { text: entry.syntax })),
        h("h3", { text: t("reference.notes") }),
        h("p", null, inline(pick(entry.notes))),
        h("h3", { text: t("reference.a11y") }),
        h("p", null, inline(pick(entry.a11y))),
        h("h3", { text: t("reference.example") }),
        createCodeBlock({
          code: entry.example,
          filename: "index.html",
          language: "HTML",
          copyLabel: t("common.copy"),
          copiedLabel: t("common.copied"),
        }),
        h(
          "div",
          { class: "reference-relations" },
          h("h3", { text: t("reference.relatedLessons") }),
          lessons.length
            ? h("ul", null, ...lessons.map((lesson) =>
                h("li", null, h("a", { href: `#/lesson/${lesson.id}` }, pick(lesson.title)))
              ))
            : h("p", { class: "hint-text", text: t("reference.noRelations") }),
          h("h3", { text: t("reference.relatedExercises") }),
          exercises.length
            ? h("ul", null, ...exercises.map((exercise) =>
                h("li", null, h("a", { href: `#/exercise/${exercise.id}` }, pick(exercise.title)))
              ))
            : h("p", { class: "hint-text", text: t("reference.noRelations") })
        )
      )
    );
  }

  function filtered() {
    const queryText = normalizeFilterText(filters.query);
    return entries.filter((entry) => {
      if (filters.kind !== "all" && entry.kind !== filters.kind) return false;
      if (filters.status !== "all" && entry.status !== filters.status) return false;
      if (!queryText) return true;
      return normalizeFilterText(
        [entry.name, pick(entry.purpose, getLang()), pick(entry.notes, getLang())].join(" ")
      ).includes(queryText);
    });
  }

  function render() {
    filters.query = searchInput.value;
    filters.kind = kindSelect.value;
    filters.status = statusSelect.value;
    const items = filtered();
    count.textContent = t("reference.results", { shown: items.length, total: entries.length });
    list.replaceChildren(
      ...items.map((entry) =>
        h(
          "button",
          {
            class: "reference-item",
            type: "button",
            role: "listitem",
            "aria-current": selected?.id === entry.id ? "true" : "false",
            dataset: { kind: entry.kind, status: entry.status },
            on: {
              click: () => {
                selected = entry;
                renderDetail(entry);
                render();
                detail.scrollIntoView({ block: "nearest", behavior: "smooth" });
              },
            },
          },
          icon(entry.kind === "element" ? "code" : entry.kind === "attribute" ? "sliders" : "book"),
          h("span", { class: "reference-item-name", text: entry.name }),
          h("span", { class: "reference-item-kind", text: t(KIND_LABEL[entry.kind]) })
        )
      )
    );
    list.hidden = items.length === 0;
    empty.hidden = items.length > 0;
    if (!selected || !items.some((entry) => entry.id === selected.id)) {
      selected = items[0] ?? null;
      renderDetail(selected);
    }
  }

  searchInput.addEventListener("input", render);
  kindSelect.addEventListener("change", render);
  statusSelect.addEventListener("change", render);
  renderDetail(selected);
  render();

  const node = h(
    "div",
    null,
    pageHead({
      kicker: t("app.phase"),
      title: t("reference.title"),
      subtitle: t("reference.subtitle"),
      actions: [
        h("a", { class: "btn btn-secondary", href: "#/learn" }, icon("book"), h("span", { text: t("nav.learn") })),
      ],
    }),
    h(
      "section",
      { class: "card card-pad filter-card", "aria-labelledby": "reference-filters-title" },
      h("h2", { class: "card-title", id: "reference-filters-title", text: t("reference.search") }),
      h(
        "div",
        { class: "filter-grid reference-filters" },
        h("div", { class: "filter-field" },
          h("label", { for: "reference-search", text: t("reference.search") }),
          searchInput
        ),
        h("div", { class: "filter-field" },
          h("label", { for: "reference-kind", text: t("reference.kind") }),
          kindSelect
        ),
        h("div", { class: "filter-field" },
          h("label", { for: "reference-status", text: t("reference.status") }),
          statusSelect
        )
      ),
      count
    ),
    h("div", { class: "reference-layout" }, list, empty, detail)
  );

  return { node };
}
