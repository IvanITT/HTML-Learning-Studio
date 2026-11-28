/**
 * Application shell: top bar, navigation, progress summary, save indicator.
 * The main view is rendered by the router into `viewRoot`.
 */

import { h, icon, formatClock } from "../core/dom.js";
import { t, getLang, formatNumber } from "../i18n/i18n.js";
import { lsGet, lsSet } from "../core/storage.js";
import {
  getResolvedTheme,
  onThemeChange,
  toggleTheme,
} from "../theme/theme.js";
import { subscribeSaveStatus } from "../core/status.js";

const SIDEBAR_KEY = "hls.sidebar";

function buildBrandMark() {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    '<path d="M22 20 12 32l10 12M42 20l10 12-10 12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="32" cy="32" r="3.2" fill="currentColor"></circle>';
  return svg;
}

function createSaveIndicator() {
  const element = h("span", {
    class: "save-indicator",
    "data-state": "idle",
    role: "status",
    "aria-live": "polite",
    "aria-label": t("topbar.saveStatus"),
  });

  const render = (state) => {
    element.replaceChildren();
    const textNode = h("span", { class: "save-text" });

    if (state.saving) {
      element.dataset.state = "saving";
      element.appendChild(h("span", { class: "save-spinner", "aria-hidden": "true" }));
      textNode.textContent = t("topbar.saving");
      element.setAttribute("aria-label", t("topbar.saving"));
    } else if (state.error) {
      element.dataset.state = "error";
      element.appendChild(icon("alert"));
      textNode.textContent = t("topbar.saveError");
      element.setAttribute("aria-label", t("topbar.saveError"));
    } else if (state.mode === "memory") {
      element.dataset.state = "memory";
      element.appendChild(icon("alert"));
      textNode.textContent = t("topbar.memory");
      element.setAttribute("aria-label", `${t("topbar.memory")}. ${t("topbar.memoryHint")}`);
      element.title = t("topbar.memoryHint");
    } else if (state.lastSavedAt) {
      element.dataset.state = "saved";
      element.appendChild(icon("check"));
      const time = formatClock(state.lastSavedAt, getLang());
      textNode.textContent = t("topbar.savedAt", { time });
      element.setAttribute("aria-label", t("topbar.savedAt", { time }));
    } else {
      element.dataset.state = "idle";
      element.appendChild(icon("check"));
      textNode.textContent = t("topbar.local");
      element.setAttribute("aria-label", t("topbar.local"));
    }

    element.appendChild(textNode);
  };

  const unsubscribe = subscribeSaveStatus(render);
  return { element, destroy: unsubscribe };
}

export function createShell(ctx) {
  const initialCollapsed = lsGet(SIDEBAR_KEY, "expanded") === "collapsed";
  const mobileQuery = window.matchMedia("(max-width: 900px)");

  const root = h("div", { class: "app-shell" });
  root.dataset.sidebar = initialCollapsed ? "collapsed" : "expanded";
  root.dataset.mobileNav = "closed";

  const skipLink = h("a", {
    class: "skip-link",
    href: "#main",
    text: t("topbar.skipToContent"),
    on: {
      click: (event) => {
        event.preventDefault();
        main.focus();
        main.scrollIntoView({ block: "start" });
      },
    },
  });

  const menuButton = h("button", {
    class: "btn-icon topbar-menu",
    type: "button",
    "aria-controls": "app-sidebar",
    "aria-expanded": String(!initialCollapsed),
    "aria-label": t("nav.collapse"),
    title: t("nav.collapse"),
  });
  menuButton.appendChild(icon("menu"));

  const brand = h(
    "a",
    { class: "brand", href: "#/", "aria-label": t("app.name") },
    h("span", { class: "brand-mark" }, buildBrandMark()),
    h(
      "span",
      { class: "brand-copy" },
      h("span", { class: "brand-name", text: t("app.name") }),
      h("span", { class: "brand-sub", text: t("app.tagline") })
    )
  );

  const contextLabel = h("strong", { text: "" });
  const context = h(
    "div",
    { class: "topbar-context", "aria-label": t("topbar.breadcrumb") },
    contextLabel
  );

  const saveIndicator = createSaveIndicator();

  const languageGroup = h("div", {
    class: "segmented",
    role: "group",
    "aria-label": t("topbar.language"),
  });

  for (const lang of ["es", "en"]) {
    const button = h("button", {
      type: "button",
      lang,
      "aria-pressed": String(getLang() === lang),
      text: lang.toUpperCase(),
      title: lang === "es" ? "Español" : "English",
      on: { click: () => ctx.setLanguage(lang) },
    });
    languageGroup.appendChild(button);
  }

  const themeButton = h("button", {
    class: "btn-icon",
    type: "button",
    title: "",
  });

  const updateThemeButton = () => {
    const dark = getResolvedTheme() === "dark";
    themeButton.replaceChildren(icon(dark ? "sun" : "moon"));
    const label = dark ? t("topbar.light") : t("topbar.dark");
    themeButton.setAttribute("aria-label", label);
    themeButton.title = label;
  };
  updateThemeButton();
  themeButton.addEventListener("click", () => {
    toggleTheme();
    updateThemeButton();
  });
  const unsubscribeTheme = onThemeChange(updateThemeButton);

  const settingsButton = h(
    "button",
    {
      class: "btn-icon topbar-settings",
      type: "button",
      "aria-label": t("nav.settingsLabel"),
      title: t("nav.settingsLabel"),
      on: { click: () => ctx.navigate("#/settings") },
    },
    icon("sliders")
  );

  const searchButton = h(
    "button",
    {
      class: "btn-icon topbar-search",
      type: "button",
      title: t("nav.search"),
      "aria-label": t("nav.search"),
      on: { click: () => ctx.navigate("#/search") },
    },
    icon("search")
  );

  const topbar = h(
    "header",
    { class: "topbar" },
    h(
      "div",
      { class: "topbar-left" },
      menuButton,
      brand,
      context
    ),
    h(
      "div",
      { class: "topbar-actions" },
      saveIndicator.element,
      h("span", { class: "topbar-divider", "aria-hidden": "true" }),
      languageGroup,
      themeButton,
      searchButton,
      settingsButton
    )
  );

  // Sidebar ---------------------------------------------------------------
  const navLinks = new Map();

  const makeNavLink = ({ routeId, href, iconName, label, phase = null }) => {
    if (phase) {
      const disabled = h(
        "span",
        {
          class: "nav-link is-disabled",
          "aria-disabled": "true",
          "aria-label": `${label}. ${t("common.phaseBadge", { n: phase })}`,
          title: t("common.phaseBadge", { n: phase }),
        },
        icon(iconName),
        h("span", { class: "nav-label", text: label }),
        h("span", { class: "nav-badge", text: `F${phase}` })
      );
      return disabled;
    }

    const link = h(
      "a",
      {
        class: "nav-link",
        href,
        dataset: { route: routeId },
        "aria-label": label,
        title: label,
        on: {
          click: () => {
            closeMobileNav();
          },
        },
      },
      icon(iconName),
      h("span", { class: "nav-label", text: label })
    );
    navLinks.set(routeId, link);
    return link;
  };

  const progressCard = h("div", { class: "sidebar-card" });
  const sidebarProgressValue = h("span", { class: "sidebar-card-value", text: "0%" });
  const sidebarProgressBar = h("span", { style: { width: "0%" } });
  const sidebarCounts = h("div", { class: "sidebar-card-counts", text: "" });

  progressCard.append(
    h(
      "div",
      { class: "sidebar-card-top" },
      h("span", { class: "sidebar-card-label", text: t("sidebar.progressTitle") }),
      sidebarProgressValue
    ),
    h("div", { class: "progress progress-sm" }, sidebarProgressBar),
    sidebarCounts,
    h("div", { class: "hint-text", style: { marginTop: "0.45rem" }, text: t("sidebar.sample") })
  );

  const sidebar = h(
    "aside",
    { class: "sidebar", id: "app-sidebar", "aria-label": t("nav.label") },
    h(
      "div",
      { class: "sidebar-scroll" },
      h(
        "div",
        { class: "nav-group" },
        h("div", { class: "nav-heading", text: t("nav.learnSection") }),
        h(
          "nav",
          { class: "nav-list" },
          makeNavLink({
            routeId: "home",
            href: "#/",
            iconName: "home",
            label: t("nav.home"),
          }),
          makeNavLink({
            routeId: "learn",
            href: "#/learn",
            iconName: "book",
            label: t("nav.learn"),
          }),
          makeNavLink({
            routeId: "exercises",
            href: "#/exercises",
            iconName: "code",
            label: t("nav.exercises"),
          })
        )
      ),
      h(
        "div",
        { class: "nav-group" },
        h("div", { class: "nav-heading", text: t("nav.exploreSection") }),
        h(
          "nav",
          { class: "nav-list" },
          makeNavLink({
            routeId: "challenges",
            href: "#/challenges",
            iconName: "trophy",
            label: t("nav.challenges"),
          }),
          makeNavLink({
            routeId: "reference",
            href: "#/reference",
            iconName: "library",
            label: t("nav.reference"),
          })
        )
      ),
      h(
        "div",
        { class: "nav-group" },
        h("div", { class: "nav-heading", text: t("nav.youSection") }),
        h(
          "nav",
          { class: "nav-list" },
          makeNavLink({
            routeId: "progress",
            href: "#/progress",
            iconName: "chart",
            label: t("nav.progress"),
          }),
          makeNavLink({
            routeId: "settings",
            href: "#/settings",
            iconName: "sliders",
            label: t("nav.settings"),
          })
        )
      )
    ),
    progressCard,
    h(
      "div",
      { class: "sidebar-footer" },
      h("span", { text: `${t("app.version")} · ${t("app.phaseShort")}` }),
      h("span", { text: t("sidebar.local") })
    )
  );

  const backdrop = h("button", {
    class: "sidebar-backdrop",
    type: "button",
    "aria-label": t("nav.closeMenu"),
    tabindex: "-1",
  });

  const viewRoot = h("div", { class: "content", id: "view" });
  const main = h("main", { class: "main", id: "main", tabindex: "-1" }, viewRoot);

  const routeProgress = h("div", {
    class: "route-progress",
    "aria-hidden": "true",
    dataset: { active: "false" },
  });
  topbar.appendChild(routeProgress);

  const liveRegion = h("div", {
    id: "app-live-region",
    class: "sr-only",
    "aria-live": "polite",
    "aria-atomic": "true",
  });

  root.append(skipLink, topbar, sidebar, backdrop, main, liveRegion);

  // Sidebar behavior ------------------------------------------------------
  function isMobile() {
    return mobileQuery.matches;
  }

  function updateMenuButton() {
    const mobile = isMobile();
    const open = root.dataset.mobileNav === "open";
    const collapsed = root.dataset.sidebar === "collapsed";
    const expanded = mobile ? open : !collapsed;
    menuButton.setAttribute("aria-expanded", String(expanded));
    const label = mobile
      ? open
        ? t("nav.closeMenu")
        : t("nav.openMenu")
      : collapsed
        ? t("nav.expand")
        : t("nav.collapse");
    menuButton.setAttribute("aria-label", label);
    menuButton.title = label;
  }

  function openMobileNav() {
    root.dataset.mobileNav = "open";
    syncSidebarState();
    updateMenuButton();
    const first = sidebar.querySelector(".nav-link:not(.is-disabled)");
    first?.focus();
  }

  function closeMobileNav({ restoreFocus = false } = {}) {
    const wasOpen = root.dataset.mobileNav === "open";
    root.dataset.mobileNav = "closed";
    syncSidebarState();
    updateMenuButton();
    if (wasOpen && restoreFocus) menuButton.focus({ preventScroll: true });
  }

  function syncSidebarState() {
    const mobile = isMobile();
    const open = root.dataset.mobileNav === "open";
    const sidebarInert = mobile && !open;
    sidebar.inert = sidebarInert;
    sidebar.toggleAttribute("inert", sidebarInert);
    main.inert = mobile && open;
    main.toggleAttribute("inert", mobile && open);
    document.body.classList.toggle("nav-locked", mobile && open);
  }

  function toggleSidebar() {
    if (isMobile()) {
      if (root.dataset.mobileNav === "open") closeMobileNav({ restoreFocus: true });
      else openMobileNav();
      return;
    }

    const collapsed = root.dataset.sidebar === "collapsed";
    root.dataset.sidebar = collapsed ? "expanded" : "collapsed";
    lsSet(SIDEBAR_KEY, root.dataset.sidebar);
    updateMenuButton();
    syncSidebarState();
  }

  menuButton.addEventListener("click", toggleSidebar);
  backdrop.addEventListener("click", () => closeMobileNav({ restoreFocus: true }));

  const onMediaChange = () => {
    if (!isMobile()) closeMobileNav();
    updateMenuButton();
    syncSidebarState();
  };
  mobileQuery.addEventListener("change", onMediaChange);

  const onKeydown = (event) => {
    if (!isMobile() || root.dataset.mobileNav !== "open") return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMobileNav({ restoreFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusables = Array.from(
      sidebar.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => !element.closest("[hidden]"));

    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  window.addEventListener("keydown", onKeydown);

  updateMenuButton();
  syncSidebarState();

  // Active route / context / stats ---------------------------------------
  const activeMap = {
    home: "home",
    learn: "learn",
    module: "learn",
    lesson: "learn",
    exercises: "exercises",
    exercise: "exercises",
    progress: "progress",
    settings: "settings",
  };

  function setActive(routeId) {
    for (const [id, link] of navLinks) {
      if (activeMap[routeId] === id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function setContext(text) {
    if (!text) {
      contextLabel.textContent = "";
      context.style.display = "none";
    } else {
      context.style.display = "";
      contextLabel.textContent = text;
    }
  }

  function updateStats(stats) {
    if (!stats) return;
    const percent = Math.round(stats.percent);
    sidebarProgressValue.textContent = `${percent}%`;
    sidebarProgressBar.style.width = `${percent}%`;
    sidebarCounts.textContent = `${t("sidebar.lessons", {
      done: formatNumber(stats.lessonsDone),
      total: formatNumber(stats.lessonsTotal),
    })} · ${t("sidebar.exercises", {
      done: formatNumber(stats.exercisesDone),
      total: formatNumber(stats.exercisesTotal),
    })}`;
    sidebarCounts.title = t("sidebar.local");

    topbarProgressButton.setAttribute(
      "aria-label",
      t("topbar.progress", { n: percent })
    );
    topbarProgressButton.title = t("topbar.progress", { n: percent });
    topbarRingText.textContent = `${percent}%`;
    topbarRing.style.setProperty("--ring-value", String(percent));
  }

  const topbarRingText = h("span", { text: "0%" });
  const topbarRing = h("div", { class: "ring ring-sm" }, topbarRingText);
  const topbarProgressButton = h(
    "button",
    {
      class: "btn-icon topbar-progress",
      type: "button",
      "aria-label": t("topbar.progress", { n: 0 }),
      on: { click: () => ctx.navigate("#/progress") },
    },
    topbarRing
  );
  // Insert before settings in the top bar actions.
  topbar.querySelector(".topbar-actions").insertBefore(topbarProgressButton, searchButton);

  function setBusy(busy) {
    const active = Boolean(busy);
    routeProgress.dataset.active = String(active);
    main.setAttribute("aria-busy", String(active));
    viewRoot.setAttribute("aria-busy", String(active));
  }

  function destroy() {
    saveIndicator.destroy();
    unsubscribeTheme();
    mobileQuery.removeEventListener("change", onMediaChange);
    window.removeEventListener("keydown", onKeydown);
    document.body.classList.remove("nav-locked");
    sidebar.inert = false;
    main.inert = false;
  }

  return {
    root,
    viewRoot,
    main,
    setActive,
    setContext,
    updateStats,
    setBusy,
    closeMobileNav,
    destroy,
  };
}
