import { h, icon } from "../core/dom.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import { groupSearchResults, searchIndex } from "../search/search.js";
import { pageHead, setDocumentTitle } from "./helpers.js";

const TYPE_LABEL = {
  lesson: "search.typeLesson",
  exercise: "search.typeExercise",
  challenge: "search.typeChallenge",
  reference: "search.typeReference",
};
const TYPE_ICON = { lesson: "book", exercise: "code", challenge: "trophy", reference: "library" };

export async function searchView(ctx, { query = {} } = {}) {
  ctx.setContext(t("nav.search"));
  ctx.shell.setActive("search");
  setDocumentTitle(t("search.title"));

  const input = h("input", {
    class: "input",
    type: "search",
    id: "global-search",
    value: query.q ?? "",
    placeholder: t("search.placeholder"),
    autocomplete: "off",
    spellcheck: "false",
    "aria-label": t("search.placeholder"),
  });
  const typeSelect = h("select", { class: "select", id: "search-type" },
    h("option", { value: "all", text: t("search.allTypes") }),
    h("option", { value: "lesson", text: t("search.typeLesson") }),
    h("option", { value: "exercise", text: t("search.typeExercise") }),
    h("option", { value: "challenge", text: t("search.typeChallenge") }),
    h("option", { value: "reference", text: t("search.typeReference") })
  );
  const count = h("p", { class: "filter-count", "aria-live": "polite" });
  const results = h("div", { class: "search-results" });
  const empty = h("div", { class: "empty-state", hidden: true },
    h("span", { class: "icon-tile" }, icon("search")),
    h("strong", { text: t("search.noResults") }),
    h("p", { text: t("search.noResultsHint") })
  );

  const next = await ctx.progress.getNextStep(ctx.content);
  const recommendation = next
    ? h("section", { class: "card card-pad search-recommendation" },
        h("div", { class: "route-title-row" },
          h("span", { class: "icon-tile icon-tile-accent" }, icon("target")),
          h("h2", { class: "card-title", text: t("search.recommended") })
        ),
        h("p", { text: t("search.recommendedText") }),
        h("a", { class: "btn btn-primary btn-sm", href: next.type === "lesson" ? `#/lesson/${next.item.id}` : `#/exercise/${next.item.id}` },
          h("span", { text: next.type === "lesson" ? t("search.openLesson") : t("search.openExercise") }),
          icon("arrow-right"))
      )
    : null;

  function hrefFor(entry) {
    return entry.href;
  }

  function render() {
    const queryText = input.value;
    const type = typeSelect.value;
    const items = searchIndex(ctx.content.searchIndex, queryText, getLang(), { type });
    count.textContent = queryText
      ? t("search.results", { shown: items.length, total: ctx.content.searchIndex.length })
      : t("search.startHint");
    results.replaceChildren();
    empty.hidden = Boolean(items.length) || !queryText;
    if (!queryText) return;

    for (const group of groupSearchResults(items)) {
      results.appendChild(
        h("section", { class: "search-group", "aria-labelledby": `search-${group.type}` },
          h("h2", { id: `search-${group.type}`, text: t(TYPE_LABEL[group.type]) }),
          ...group.items.map((item) =>
            h("a", { class: "search-result", href: hrefFor(item) },
              h("span", { class: "icon-tile" }, icon(TYPE_ICON[item.type] ?? "search")),
              h("span", { class: "search-result-copy" },
                h("strong", { text: pick(item.title) }),
                h("span", { text: pick(item.summary) }),
                h("small", { text: t(TYPE_LABEL[item.type]) })
              ),
              icon("arrow-right")
            )
          )
        )
      );
    }
    history.replaceState(null, "", `#/search?q=${encodeURIComponent(queryText)}`);
  }

  input.addEventListener("input", render);
  typeSelect.addEventListener("change", render);
  render();

  return {
    node: h("div", null,
      pageHead({
        kicker: t("app.phase"),
        title: t("search.title"),
        subtitle: t("search.subtitle"),
        actions: [h("a", { class: "btn btn-secondary", href: "#/learn" }, icon("book"), h("span", { text: t("nav.learn") }))],
      }),
      h("section", { class: "card card-pad filter-card" },
        h("div", { class: "filter-grid search-filters" },
          h("div", { class: "filter-field" }, h("label", { for: "global-search", text: t("search.title") }), input),
          h("div", { class: "filter-field" }, h("label", { for: "search-type", text: t("search.type") }), typeSelect)
        ),
        count
      ),
      recommendation,
      results,
      empty
    ),
    onMount() {
      input.focus();
      input.select();
    },
  };
}
