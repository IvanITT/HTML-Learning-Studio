import { h, icon } from "../core/dom.js";
import { t } from "../i18n/i18n.js";
import { setDocumentTitle } from "./helpers.js";

export function notFoundView(ctx) {
  ctx.setContext(t("errors.notFoundTitle"));
  ctx.shell.setActive("notfound");
  setDocumentTitle(t("errors.notFoundTitle"));

  return {
    node: h(
      "div",
      { class: "notfound" },
      h("div", { class: "code-mark", text: t("notFound.code") }),
      h("h1", { text: t("notFound.title") }),
      h("p", { text: t("notFound.text") }),
      h(
        "div",
        { class: "page-actions" },
        h(
          "a",
          { class: "btn btn-primary", href: "#/" },
          icon("home"),
          h("span", { text: t("notFound.cta") })
        )
      )
    ),
  };
}
