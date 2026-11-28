/**
 * Application bootstrap.
 */

import { h, icon, announce, scrollToY } from "./core/dom.js";
import { initI18n, t, getLang, setLang } from "./i18n/i18n.js";
import { initTheme } from "./theme/theme.js";
import { initDB } from "./persistence/db.js";
import * as progress from "./persistence/progress.js";
import { loadContent } from "./content/loader.js";
import { createShell } from "./components/shell.js";
import { createRouter } from "./router.js";

const appElement = document.getElementById("app");

let shell = null;
let router = null;
let statsRequest = 0;

const ctx = {
  content: null,
  progress,
  get shell() {
    return shell;
  },
  setContext(text) {
    shell?.setContext(text);
  },
  setLanguage(next) {
    return changeLanguage(next);
  },
  navigate(hash) {
    if (location.hash === hash) router?.render({ focus: true });
    else location.hash = hash;
  },
  refreshStats() {
    return refreshStats();
  },
};

async function refreshStats() {
  if (!ctx.content || !shell) return;
  const request = ++statsRequest;
  try {
    const stats = await progress.getStats(ctx.content);
    if (request === statsRequest && shell) shell.updateStats(stats);
  } catch (error) {
    console.warn("Could not refresh progress summary", error);
  }
}

async function changeLanguage(next) {
  if (!shell || !router || next === getLang()) return;

  const scrollY = window.scrollY;

  // Flush the current view (including editor drafts) before replacing the shell.
  await router.destroyCurrent();
  setLang(next);
  shell.destroy();

  shell = createShell(ctx);
  appElement.replaceChildren(shell.root);
  router.setShell(shell);

  await router.render({ focus: false });
  await refreshStats();
  scrollToY(scrollY);

  const heading = shell.viewRoot.querySelector("h1");
  heading?.setAttribute("tabindex", "-1");
  heading?.focus({ preventScroll: true });
}

function showFatal(error, { titleKey = "errors.viewTitle", textKey = "errors.viewText" } = {}) {
  console.error(error);
  const panel = h(
    "div",
    { class: "fatal-panel" },
    h("span", { class: "icon-tile icon-tile-warning" }, icon("alert")),
    h("h1", { text: t(titleKey) }),
    h("p", { text: t(textKey) }),
    error?.message
      ? h("p", {
          class: "hint-text",
          style: { marginTop: "0.5rem", wordBreak: "break-word" },
          text: error.message,
        })
      : null,
    h(
      "div",
      { class: "page-actions", style: { justifyContent: "center" } },
      h(
        "button",
        {
          class: "btn btn-primary",
          type: "button",
          on: { click: () => location.reload() },
        },
        icon("refresh"),
        h("span", { text: t("errors.reload") })
      )
    )
  );
  appElement.replaceChildren(panel);
}

async function boot() {
  initI18n();
  initTheme();

  const storageMode = await initDB();
  ctx.content = await loadContent();

  shell = createShell(ctx);
  appElement.replaceChildren(shell.root);

  router = createRouter({ ctx, shell });
  await router.start();
  await refreshStats();

  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      ctx.navigate("#/search");
    }
  });

  progress.onProgressChange(() => {
    refreshStats();
  });

  if (storageMode === "memory") {
    announce(t("errors.storageText"));
  }
}

boot().catch((error) => {
  const titleKey =
    error?.name === "ContentError" ? "errors.contentTitle" : "errors.viewTitle";
  const textKey =
    error?.name === "ContentError" ? "errors.contentText" : "errors.viewText";
  showFatal(error, { titleKey, textKey });
});
