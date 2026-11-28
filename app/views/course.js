import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import {
  pageHead,
  progressChip,
  setDocumentTitle,
} from "./helpers.js";

export async function courseView(ctx) {
  const stats = await ctx.progress.getStats(ctx.content);
  const next = await ctx.progress.getNextStep(ctx.content);

  ctx.setContext(t("nav.learn"));
  ctx.shell.setActive("learn");
  setDocumentTitle(t("course.title"));

  const nextHref = next
    ? next.type === "lesson"
      ? `#/lesson/${next.item.id}`
      : `#/exercise/${next.item.id}`
    : "#/progress";

  const countsLabel = (lessons, exercises) => {
    const parts = [];
    if (lessons > 0) {
      parts.push(
        `${lessons} ${t(lessons === 1 ? "course.lesson" : "course.lessons").toLowerCase()}`
      );
    }
    if (exercises > 0) {
      parts.push(
        `${exercises} ${t(exercises === 1 ? "course.exercise" : "course.exercises").toLowerCase()}`
      );
    }
    return parts.join(" · ");
  };

  const moduleCards = stats.modules.map((moduleStats) => {
    const { module } = moduleStats;
    const lessonsDone = moduleStats.lessons.filter(
      ({ record }) => record?.status === "completed"
    ).length;

    const lessonRows = moduleStats.lessons.map(({ item, record }) =>
      h(
        "a",
        { class: "module-row module-lesson", href: `#/lesson/${item.id}` },
        h(
          "span",
          { class: "icon-tile icon-tile-accent" },
          icon(record?.status === "completed" ? "check-circle" : "book")
        ),
        h(
          "span",
          { class: "module-row-copy" },
          h("span", { class: "module-row-title", text: pick(item.title) }),
          h("span", {
            class: "module-row-meta",
            text: `${t("course.lesson")} ${String(item.order).padStart(2, "0")} · ${t(
              "common.minutes",
              { n: item.estimatedMinutes }
            )} · ${t(`common.${item.difficulty}`)}`,
          })
        ),
        progressChip(record?.status ?? "not_started")
      )
    );

    const exerciseRows = moduleStats.exercises.map(({ item, record }) =>
      h(
        "a",
        { class: "module-row module-lesson", href: `#/exercise/${item.id}` },
        h("span", { class: "icon-tile icon-tile-accent" }, icon("code")),
        h(
          "span",
          { class: "module-row-copy" },
          h("span", { class: "module-row-title", text: pick(item.title) }),
          h("span", {
            class: "module-row-meta",
            text: `${t("exercise.difficulty", { n: item.difficulty })} · ${t("common.minutes", {
              n: item.estimatedMinutes,
            })}`,
          })
        ),
        progressChip(record?.status ?? "not_started")
      )
    );

    return h(
      "section",
      { class: "card route-card module-card", "aria-labelledby": `module-title-${module.id}` },
      h(
        "div",
        { class: "route-head" },
        h(
          "div",
          null,
          h(
            "div",
            { class: "route-title-row" },
            h("span", { class: "icon-tile icon-tile-accent" }, icon("book")),
            h("h2", {
              id: `module-title-${module.id}`,
              text: `${t("course.module")} ${String(module.number).padStart(2, "0")} · ${pick(
                module.title
              )}`,
            }),
            h("span", {
              class: "chip chip-accent",
              text: countsLabel(moduleStats.lessons.length, moduleStats.exercises.length),
            })
          ),
          h("p", { class: "route-summary", text: pick(module.summary) })
        ),
        h(
          "a",
          { class: "card-link", href: `#/learn/${module.id}` },
          t("course.open"),
          icon("arrow-right")
        )
      ),
      h(
        "div",
        { class: "route-progress" },
        h(
          "div",
          { class: "progress-row" },
          h(
            "div",
            { class: "progress" },
            h("span", { style: { width: `${moduleStats.percent}%` } })
          ),
          h("span", { class: "progress-value", text: `${moduleStats.percent}%` })
        ),
        h("div", {
          class: "hint-text",
          style: { marginTop: "0.35rem" },
          text: t("sidebar.lessons", { done: lessonsDone, total: moduleStats.lessons.length }),
        })
      ),
      h("div", { class: "module-list" }, ...lessonRows, ...exerciseRows)
    );
  });

  const node = h(
    "div",
    null,
    pageHead({
      kicker: t("app.phase"),
      title: t("course.title"),
      subtitle: t("course.subtitle"),
      actions: [
        h(
          "a",
          { class: "btn btn-primary", href: nextHref },
          icon(next?.type === "exercise" ? "code" : "book"),
          h("span", { text: next ? t("dashboard.ctaContinue") : t("dashboard.nextCtaReview") })
        ),
        h(
          "a",
          { class: "btn btn-secondary", href: "#/exercises" },
          icon("code"),
          h("span", { text: t("nav.exercises") })
        ),
      ],
    }),
    h(
      "div",
      { class: "course-stats" },
      h(
        "div",
        { class: "stat-card" },
        h("span", { class: "icon-tile" }, icon("target")),
        h(
          "div",
          { class: "stat-copy" },
          h("div", { class: "stat-label", text: t("dashboard.statProgress") }),
          h("div", { class: "stat-value", text: `${stats.percent}%` }),
          h("div", { class: "stat-meta", text: t("dashboard.statProgressMeta") })
        )
      ),
      h(
        "div",
        { class: "stat-card" },
        h("span", { class: "icon-tile" }, icon("book")),
        h(
          "div",
          { class: "stat-copy" },
          h("div", { class: "stat-label", text: t("dashboard.statLessons") }),
          h("div", {
            class: "stat-value",
            text: `${stats.lessonsDone}/${stats.lessonsTotal}`,
          }),
          h("div", { class: "stat-meta", text: t("dashboard.statLessonsMeta") })
        )
      ),
      h(
        "div",
        { class: "stat-card" },
        h("span", { class: "icon-tile" }, icon("code")),
        h(
          "div",
          { class: "stat-copy" },
          h("div", { class: "stat-label", text: t("dashboard.statExercises") }),
          h("div", {
            class: "stat-value",
            text: `${stats.exercisesDone}/${stats.exercisesTotal}`,
          }),
          h("div", { class: "stat-meta", text: t("dashboard.statExercisesMeta") })
        )
      )
    ),
    h("div", { class: "module-grid" }, ...moduleCards),
    h(
      "div",
      { class: "notice notice-accent", style: { marginTop: "var(--s-4)" } },
      icon("info"),
      h("span", { text: t("course.plannedText") })
    )
  );

  return { node };
}
