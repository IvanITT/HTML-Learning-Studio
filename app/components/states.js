/**
 * Shared state panels: empty, loading, and bounded error.
 * Keeps the state markup consistent across views.
 */

import { h, icon } from "../core/dom.js";

export function emptyState({ iconName = "clock", title, text, action = null }) {
  return h(
    "div",
    { class: "empty-state" },
    h("span", { class: "icon-tile" }, icon(iconName)),
    h("strong", { text: title }),
    text ? h("p", { text }) : null,
    action
  );
}

export function loadingPanel(label) {
  return h(
    "div",
    { class: "empty-state", role: "status", "aria-live": "polite" },
    h("span", { class: "spinner", "aria-hidden": "true" }),
    h("strong", { text: label })
  );
}

export function errorPanel({ title, text, actions = null }) {
  return h(
    "div",
    { class: "fatal-panel" },
    h("span", { class: "icon-tile icon-tile-warning" }, icon("alert")),
    h("h1", { text: title }),
    h("p", { text }),
    actions
  );
}
