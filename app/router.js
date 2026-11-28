import { h, icon, clear, announce, scrollToTop } from "./core/dom.js";
import { t } from "./i18n/i18n.js";
import { dashboardView } from "./views/dashboard.js";
import { courseView } from "./views/course.js";
import { moduleView } from "./views/module.js";
import { lessonView } from "./views/lesson.js";
import { exercisesView } from "./views/exercises.js";
import { referenceView } from "./views/reference.js";
import { searchView } from "./views/search.js";
import { challengesView, challengeView } from "./views/challenges.js";
import { exerciseView } from "./views/exercise.js";
import { progressView } from "./views/progress.js";
import { settingsView } from "./views/settings.js";
import { notFoundView } from "./views/notfound.js";

const ROUTES = [
  { id: "home", pattern: /^\/?$/, view: dashboardView },
  { id: "learn", pattern: /^\/learn\/?$/, view: courseView },
  { id: "module", pattern: /^\/learn\/([\w-]+)\/?$/, view: moduleView, keys: ["moduleId"] },
  { id: "lesson", pattern: /^\/lesson\/([\w-]+)\/?$/, view: lessonView, keys: ["lessonId"] },
  { id: "exercises", pattern: /^\/exercises\/?$/, view: exercisesView },
  { id: "reference", pattern: /^\/reference\/?$/, view: referenceView },
  { id: "search", pattern: /^\/search\/?$/, view: searchView },
  { id: "challenges", pattern: /^\/challenges\/?$/, view: challengesView },
  { id: "challenge", pattern: /^\/challenges\/([\w-]+)\/?$/, view: challengeView, keys: ["challengeId"] },
  { id: "exercise", pattern: /^\/exercise\/([\w-]+)\/?$/, view: exerciseView, keys: ["exerciseId"] },
  { id: "progress", pattern: /^\/progress\/?$/, view: progressView },
  { id: "settings", pattern: /^\/settings\/?$/, view: settingsView },
];

function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#/, "");
  const [pathPart, queryPart = ""] = raw.split("?");
  const withSlash = pathPart ? (pathPart.startsWith("/") ? pathPart : `/${pathPart}`) : "/";
  let path = withSlash;
  try {
    path = decodeURIComponent(withSlash);
  } catch {
    // Keep the raw path; the router will fall through to 404.
  }
  const query = {};
  for (const [key, value] of new URLSearchParams(queryPart)) {
    query[key] = value;
  }
  return { path, query };
}

function matchRoute(hash) {
  const { path, query } = parseHash(hash);
  for (const route of ROUTES) {
    const match = route.pattern.exec(path);
    if (!match) continue;
    const params = { query };
    route.keys?.forEach((key, index) => {
      params[key] = match[index + 1];
    });
    return { route, params, query, path };
  }
  return null;
}

export function createRouter({ ctx, shell: initialShell }) {
  let shell = initialShell;
  let current = null;

  function renderError(error) {
    console.error(error);
    clear(shell.viewRoot);
    shell.viewRoot.dataset.view = "error";
    const panel = h(
      "div",
      { class: "fatal-panel" },
      h("span", { class: "icon-tile icon-tile-warning" }, icon("alert")),
      h("h1", { text: t("errors.viewTitle") }),
      h("p", { text: t("errors.viewText") }),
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
        ),
        h(
          "a",
          { class: "btn btn-secondary", href: "#/" },
          icon("home"),
          h("span", { text: t("errors.home") })
        )
      )
    );
    shell.viewRoot.appendChild(panel);
    shell.setActive("notfound");
    shell.setContext(t("errors.viewTitle"));
    document.title = `${t("errors.viewTitle")} · ${t("app.name")}`;
  }

  async function destroyCurrent() {
    if (!current?.destroy) {
      current = null;
      return;
    }
    try {
      await current.destroy();
    } catch (error) {
      console.error("View destroy failed", error);
    }
    current = null;
  }

  async function render({ focus = true } = {}) {
    shell.closeMobileNav();
    shell.setBusy(true);

    try {
      await destroyCurrent();
      clear(shell.viewRoot);

      const matched = matchRoute(location.hash);

      if (!matched) {
        try {
          shell.viewRoot.dataset.view = "notfound";
          const view = notFoundView(ctx);
          current = view;
          shell.viewRoot.appendChild(view.node);
          shell.setActive("notfound");
        } catch (error) {
          renderError(error);
        }
        if (focus) {
          scrollToTop();
          shell.main.focus({ preventScroll: true });
        }
        return;
      }

      const { route, params } = matched;

      try {
        const view = await route.view(ctx, params);
        if (!view?.node) {
          shell.viewRoot.dataset.view = "notfound";
          const fallback = notFoundView(ctx);
          current = fallback;
          shell.viewRoot.appendChild(fallback.node);
          shell.setActive("notfound");
          return;
        }

        shell.viewRoot.dataset.view = route.id;
        current = view;
        shell.viewRoot.appendChild(view.node);
        shell.setActive(route.id);
        ctx.progress
          .setLastRoute(location.hash || "#/")
          .catch(() => {});

        if (focus) {
          scrollToTop();
          const heading = shell.viewRoot.querySelector("h1");
          if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
            announce(heading.textContent);
          } else {
            shell.main.focus({ preventScroll: true });
          }
        }

        if (typeof view.onMount === "function") {
          await view.onMount();
        }
      } catch (error) {
        await destroyCurrent();
        renderError(error);
      }
    } finally {
      shell.setBusy(false);
    }
  }

  async function start() {
    if (!location.hash) {
      try {
        const last = await ctx.progress.getLastRoute();
        if (last && last !== "#/" && matchRoute(last)) {
          history.replaceState(null, "", last);
        }
      } catch {
        // Ignore a missing last route; start at home.
      }
    }
    await render({ focus: false });
    window.addEventListener("hashchange", () => {
      render({ focus: true });
    });
  }

  function setShell(nextShell) {
    shell = nextShell;
  }

  return {
    start,
    render,
    destroyCurrent,
    setShell,
    getPath: () => location.hash || "#/",
  };
}
