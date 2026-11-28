/**
 * Shared view helpers.
 */

import { h, icon, formatDuration, relativeTime } from "../core/dom.js";
import { t, getLang, pick } from "../i18n/i18n.js";

/** Render inline `code` spans from authored content without accepting HTML. */
export function inline(text) {
  const fragment = document.createDocumentFragment();
  const parts = String(text ?? "").split("`");
  parts.forEach((part, index) => {
    if (!part) return;
    if (index % 2 === 1) {
      fragment.appendChild(h("code", { class: "code-inline", text: part }));
    } else {
      fragment.appendChild(document.createTextNode(part));
    }
  });
  return fragment;
}

/** Split authored prose into paragraphs; inline code is supported. */
export function paragraphs(text, className = "prose") {
  const blocks = String(text ?? "")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  return h(
    "div",
    { class: className },
    ...blocks.map((block) => h("p", null, inline(block)))
  );
}

export function setDocumentTitle(title) {
  document.title = title ? `${title} · ${t("app.name")}` : t("app.title");
}

export function pageHead({ kicker = "", title, subtitle = "", actions = null }) {
  return h(
    "header",
    { class: "page-head" },
    kicker
      ? h("div", { class: "page-kicker" }, h("span", { class: "dot" }), kicker)
      : null,
    h("h1", { class: "page-title", text: title }),
    subtitle ? h("p", { class: "page-subtitle", text: subtitle }) : null,
    actions ? h("div", { class: "page-actions" }, actions) : null
  );
}

export function chip(label, { iconName = null, tone = "", title = "" } = {}) {
  return h(
    "span",
    { class: `chip ${tone}`.trim(), title },
    iconName ? icon(iconName) : null,
    h("span", { text: label })
  );
}

export function activityItem(activity, content) {
  const lesson = content.lessonById.get(activity.id);
  const exercise = content.exerciseById.get(activity.id);
  const item = lesson ?? exercise;

  let iconName = "check-circle";
  let label = "";
  let tone = "";

  if (activity.type === "lesson") {
    iconName = "book";
    label = t("dashboard.activityLesson");
  } else if (activity.type === "exercise") {
    iconName = "code";
    label = t("dashboard.activityExercise");
  } else if (activity.type === "hint") {
    iconName = "lightbulb";
    label = t("dashboard.activityHint");
    tone = "icon-tile-warning";
  } else if (activity.type === "solution") {
    iconName = "eye";
    label = t("dashboard.activitySolution");
    tone = "icon-tile-warning";
  }

  const title = item ? pick(item.title) : activity.id;
  const when = relativeTime(activity.at, getLang(), t);

  return h(
    "div",
    { class: "activity-item" },
    h("span", { class: `icon-tile ${tone}`.trim() }, icon(iconName)),
    h(
      "div",
      { class: "activity-copy" },
      h("div", { class: "activity-title", text: `${label} · ${title}` }),
      h("div", { class: "activity-time", text: when })
    ),
    activity.score != null
      ? h("span", { class: "chip chip-success", text: `${Math.round(activity.score * 100)}%` })
      : null
  );
}

export function durationLabel(ms) {
  return formatDuration(ms, t);
}

export function knowledgeStatusChip(completed) {
  return completed
    ? h("span", { class: "chip chip-success" }, icon("check"), h("span", { text: t("common.completed") }))
    : h("span", { class: "chip" }, h("span", { text: t("common.pending") }));
}

export function progressChip(status) {
  if (status === "completed") {
    return h(
      "span",
      { class: "chip chip-success" },
      icon("check"),
      h("span", { text: t("common.completed") })
    );
  }
  if (status === "in_progress") {
    return h("span", { class: "chip chip-accent", text: t("common.inProgress") });
  }
  return h("span", { class: "chip chip-muted", text: t("common.pending") });
}
