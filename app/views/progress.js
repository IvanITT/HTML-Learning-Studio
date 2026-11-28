import { h, icon, formatDuration } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import {
  activityItem,
  pageHead,
  progressChip,
  setDocumentTitle,
} from "./helpers.js";
import { emptyState } from "../components/states.js";

export async function progressView(ctx) {
  const stats = await ctx.progress.getStats(ctx.content);
  const activity = await ctx.progress.getActivity(20);

  ctx.setContext(t("nav.progress"));
  ctx.shell.setActive("progress");
  setDocumentTitle(t("progress.title"));

  const ring = h("div", { class: "ring" }, h("span", { text: `${stats.percent}%` }));
  ring.style.setProperty("--ring-value", String(stats.percent));

  const hero = h(
    "section",
    { class: "progress-hero", "aria-labelledby": "progress-hero-title" },
    ring,
    h(
      "div",
      { class: "progress-hero-copy" },
      h("div", { class: "page-kicker", text: t("progress.overall") }),
      h("h2", { id: "progress-hero-title", text: t("progress.heroTitle") }),
      h("p", { text: t("progress.heroText") }),
      h(
        "div",
        { class: "page-actions" },
        h(
          "a",
          { class: "btn btn-primary btn-sm", href: "#/learn" },
          icon("book"),
          h("span", { text: t("progress.resume") })
        ),
        h(
          "a",
          { class: "btn btn-ghost btn-sm", href: "#/settings" },
          icon("sliders"),
          h("span", { text: t("settings.data") })
        )
      )
    )
  );

  const metric = (label, value, sub) =>
    h(
      "div",
      { class: "metric-card" },
      h("div", { class: "metric-label", text: label }),
      h("div", { class: "metric-value", text: value }),
      h("div", { class: "metric-sub", text: sub })
    );

  const metrics = h(
    "div",
    { class: "progress-metrics" },
    metric(
      t("progress.lessonsDone"),
      `${stats.lessonsDone}/${stats.lessonsTotal}`,
      t("progress.lessonsSub")
    ),
    metric(
      t("progress.exercisesDone"),
      `${stats.exercisesDone}/${stats.exercisesTotal}`,
      t("progress.exercisesSub")
    ),
    metric(
      t("progress.timeSpent"),
      formatDuration(stats.timeSpentMs, t),
      t("progress.timeSub")
    ),
    metric(t("progress.attempts"), String(stats.attempts), t("progress.attemptsSub")),
    metric(
      t("progress.challengesDone"),
      `${stats.challengesDone}/${stats.challengesTotal}`,
      t("progress.challengesSub")
    ),
    metric(
      t("progress.streak"),
      String(stats.streak),
      t("progress.streakSub")
    )
  );

  const moduleRows = stats.modules.map((moduleStats) =>
    h(
      "div",
      { class: "module-table-row" },
      h(
        "div",
        { class: "mod-name" },
        h("span", { class: "icon-tile" }, icon("book")),
        h("span", {
          text: `${t("course.module")} ${String(moduleStats.module.number).padStart(2, "0")} · ${pick(
            moduleStats.module.title
          )}`,
        })
      ),
      h(
        "div",
        { class: "progress-row" },
        h("div", { class: "progress progress-sm" }, h("span", { style: { width: `${moduleStats.percent}%` } })),
        h("span", { class: "progress-value", text: `${moduleStats.percent}%` })
      ),
      progressChip(moduleStats.status)
    )
  );

  const activitySection = h(
    "section",
    { class: "card card-pad", "aria-labelledby": "progress-activity-title" },
    h(
      "div",
      { class: "card-head" },
      h("h2", { class: "card-title", id: "progress-activity-title", text: t("progress.recent") }),
      h("span", { class: "hint-text", text: t("dashboard.activitySubtitle") })
    ),
    activity.length
      ? h("div", { class: "activity-list" }, ...activity.map((item) => activityItem(item, ctx.content)))
      : emptyState({
          iconName: "clock",
          title: t("progress.noActivity"),
          text: t("progress.noActivityHint"),
        })
  );

  const node = h(
    "div",
    null,
    pageHead({
      kicker: t("app.phaseShort"),
      title: t("progress.title"),
      subtitle: t("progress.subtitle"),
    }),
    hero,
    metrics,
    h(
      "section",
      { class: "progress-section", "aria-labelledby": "module-breakdown-title" },
      h("h2", { id: "module-breakdown-title", text: t("progress.moduleBreakdown") }),
      h("div", { class: "module-table" }, ...moduleRows)
    ),
    h("div", { style: { marginTop: "var(--s-6)" } }, activitySection),
    h(
      "div",
      { class: "notice notice-accent", style: { marginTop: "var(--s-4)" } },
      icon("info"),
      h("span", { text: t("progress.sampleNote") })
    )
  );

  return { node };
}
