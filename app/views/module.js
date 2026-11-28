import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import {
  pageHead,
  progressChip,
  setDocumentTitle,
} from "./helpers.js";

export async function moduleView(ctx, { moduleId }) {
  const module = ctx.content.moduleById.get(moduleId);
  if (!module) return null;

  const stats = await ctx.progress.getStats(ctx.content);
  const moduleStats = stats.modules.find((item) => item.module.id === module.id);
  if (!moduleStats) return null;

  const lessonRows = moduleStats.lessons;
  const exerciseRows = moduleStats.exercises;
  const lessonsDone = lessonRows.filter(({ record }) => record?.status === "completed").length;

  const nextLesson = lessonRows.find(({ record }) => record?.status !== "completed");
  const nextExercise = exerciseRows.find(({ record }) => record?.status !== "completed");
  const nextStep = nextLesson
    ? { type: "lesson", item: nextLesson.item, record: nextLesson.record }
    : nextExercise
      ? { type: "exercise", item: nextExercise.item, record: nextExercise.record }
      : null;

  const nextHref = nextStep
    ? nextStep.type === "lesson"
      ? `#/lesson/${nextStep.item.id}`
      : `#/exercise/${nextStep.item.id}`
    : "#/learn";

  ctx.setContext(`${t("nav.learn")} · ${t("course.module")} ${String(module.number).padStart(2, "0")}`);
  ctx.shell.setActive("module");
  setDocumentTitle(pick(module.title));

  const ring = h("div", { class: "ring" }, h("span", { text: `${moduleStats.percent}%` }));
  ring.style.setProperty("--ring-value", String(moduleStats.percent));

  const summary = h(
    "section",
    { class: "progress-hero module-hero", "aria-labelledby": "module-progress-title" },
    ring,
    h(
      "div",
      { class: "progress-hero-copy" },
      h("div", { class: "page-kicker", text: `${t("course.module")} ${String(module.number).padStart(2, "0")}` }),
      h("h2", { id: "module-progress-title", text: t("course.moduleProgress") }),
      h("p", {
        text:
          exerciseRows.length > 0
            ? `${t("sidebar.lessons", { done: lessonsDone, total: lessonRows.length })} · ${t(
                "sidebar.exercises",
                {
                  done: moduleStats.exercises.filter(
                    ({ record }) => record?.status === "completed"
                  ).length,
                  total: exerciseRows.length,
                }
              )}`
            : t("sidebar.lessons", { done: lessonsDone, total: lessonRows.length }),
      }),
      h(
        "div",
        { class: "page-actions" },
        h(
          "a",
          { class: "btn btn-primary btn-sm", href: nextHref },
          icon(nextStep?.type === "exercise" ? "code" : "book"),
          h("span", { text: nextStep ? t("dashboard.ctaContinue") : t("lesson.backToCourse") })
        )
      )
    )
  );

  const lessonList = h(
    "section",
    { class: "card card-pad", "aria-labelledby": "module-lessons-title" },
    h(
      "div",
      { class: "card-head" },
      h(
        "div",
        null,
        h("h2", { class: "card-title", id: "module-lessons-title", text: t("course.lessons") }),
        h("p", {
          class: "card-sub",
          text: t("sidebar.lessons", { done: lessonsDone, total: lessonRows.length }),
        })
      ),
      progressChip(moduleStats.status)
    ),
    h(
      "div",
      { class: "module-lesson-list" },
      ...lessonRows.map(({ item, record }, index) =>
        h(
          "a",
          { class: "module-row module-lesson", href: `#/lesson/${item.id}` },
          h("span", { class: "module-lesson-num", text: String(index + 1).padStart(2, "0") }),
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
              text: `${t("common.minutes", { n: item.estimatedMinutes })} · ${t(
                `common.${item.difficulty}`
              )}`,
            })
          ),
          progressChip(record?.status ?? "not_started")
        )
      )
    )
  );

  const exerciseSection = exerciseRows.length
    ? h(
        "section",
        { class: "card card-pad", "aria-labelledby": "module-exercises-title" },
        h(
          "div",
          { class: "card-head" },
          h("h2", { class: "card-title", id: "module-exercises-title", text: t("course.exercises") }),
          h("span", { class: "chip", text: String(exerciseRows.length) })
        ),
        h(
          "div",
          { class: "module-lesson-list" },
          ...exerciseRows.map(({ item, record }) =>
            h(
              "a",
              { class: "module-row module-lesson", href: `#/exercise/${item.id}` },
              h("span", { class: "module-lesson-num", text: "PR" }),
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
          )
        )
      )
    : h(
        "div",
        { class: "notice notice-accent" },
        icon("info"),
        h("span", { text: t("course.plannedText") })
      );

  const node = h(
    "div",
    null,
    pageHead({
      kicker: `${t("course.module")} ${String(module.number).padStart(2, "0")}`,
      title: pick(module.title),
      subtitle: pick(module.summary),
      actions: [
        h(
          "a",
          { class: "btn btn-secondary btn-sm", href: "#/learn" },
          icon("arrow-left"),
          h("span", { text: t("lesson.backToCourse") })
        ),
      ],
    }),
    summary,
    h(
      "div",
      { class: "module-sections" },
      lessonList,
      exerciseSection
    )
  );

  return { node };
}
