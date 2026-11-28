import { h, icon, formatDuration } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { highlightHTML } from "../simulator/highlight.js";
import {
  activityItem,
  setDocumentTitle,
} from "./helpers.js";
import { emptyState } from "../components/states.js";

function statusChip(status) {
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

export async function dashboardView(ctx) {
  const stats = await ctx.progress.getStats(ctx.content);
  const next = await ctx.progress.getNextStep(ctx.content);
  const activity = await ctx.progress.getActivity(5);
  const firstExercise = ctx.content.exercises[0] ?? null;
  const firstLessonRecord = stats.lessons[0]?.record ?? null;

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

  ctx.setContext(t("nav.home"));
  ctx.shell.setActive("home");
  setDocumentTitle(t("app.tagline"));

  const nextHref = next
    ? next.type === "lesson"
      ? `#/lesson/${next.item.id}`
      : `#/exercise/${next.item.id}`
    : "#/progress";

  const nextCta = next
    ? t("dashboard.ctaContinue")
    : t("dashboard.nextCtaReview");

  const firstLesson = ctx.content.lessons[0] ?? null;
  const secondaryHref =
    firstLessonRecord?.status === "completed" && firstLesson
      ? `#/lesson/${firstLesson.id}`
      : firstExercise
        ? `#/exercise/${firstExercise.id}`
        : "#/learn";
  const secondaryLabel =
    firstLessonRecord?.status === "completed"
      ? t("dashboard.ctaReviewLesson")
      : t("dashboard.ctaExercise");

  const heroCode = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Mi primera página</title>
  </head>
  <body>
    <h1>Hola, mundo</h1>
    <p>Esto ya es una página.</p>
  </body>
</html>`;

  const heroCodeElement = h("code");
  heroCodeElement.innerHTML = highlightHTML(heroCode);

  const hero = h(
    "section",
    { class: "hero", "aria-labelledby": "hero-title" },
    h(
      "div",
      null,
      h(
        "span",
        { class: "hero-eyebrow" },
        h("span", { class: "dot", "aria-hidden": "true" }),
        t("dashboard.eyebrow")
      ),
      h(
        "h1",
        { class: "hero-title", id: "hero-title" },
        h("span", { text: t("dashboard.title") }),
        " ",
        h("span", { class: "accent", text: t("dashboard.titleAccent") })
      ),
      h("p", { class: "hero-copy", text: t("dashboard.subtitle") }),
      h(
        "div",
        { class: "hero-actions" },
        h(
          "a",
          { class: "btn btn-primary btn-lg", href: nextHref },
          icon("play"),
          h("span", { text: nextCta })
        ),
        h(
          "a",
          { class: "btn btn-secondary btn-lg", href: secondaryHref },
          icon("code"),
          h("span", { text: secondaryLabel })
        )
      ),
      h(
        "div",
        { class: "hero-note" },
        icon("shield"),
        h("span", { text: t("dashboard.note") })
      )
    ),
    h(
      "div",
      { class: "hero-visual", "aria-hidden": "true" },
      h(
        "div",
        { class: "hero-window" },
        h(
          "div",
          { class: "hero-window-head" },
          h(
            "span",
            { class: "code-dots" },
            h("span"),
            h("span"),
            h("span")
          ),
          h("span", { class: "hero-window-title", text: "index.html" })
        ),
        h("pre", null, heroCodeElement)
      ),
      h(
        "div",
        { class: "hero-float" },
        h("span", { class: "icon-tile icon-tile-accent" }, icon("sparkles")),
        h(
          "span",
          null,
          h("strong", { text: t("dashboard.sampleTitle") }),
          h("span", {
            text: countsLabel(ctx.content.counts.lessons, ctx.content.counts.exercises),
          })
        )
      )
    )
  );

  const makeStat = (iconName, label, value, meta) =>
    h(
      "div",
      { class: "stat-card" },
      h("span", { class: "icon-tile" }, icon(iconName)),
      h(
        "div",
        { class: "stat-copy" },
        h("div", { class: "stat-label", text: label }),
        h("div", { class: "stat-value", text: value }),
        h("div", { class: "stat-meta", text: meta })
      )
    );

  const statsGrid = h(
    "div",
    { class: "stats-grid" },
    makeStat("target", t("dashboard.statProgress"), `${stats.percent}%`, t("dashboard.statProgressMeta")),
    makeStat(
      "book",
      t("dashboard.statLessons"),
      `${stats.lessonsDone}/${stats.lessonsTotal}`,
      t("dashboard.statLessonsMeta")
    ),
    makeStat(
      "code",
      t("dashboard.statExercises"),
      `${stats.exercisesDone}/${stats.exercisesTotal}`,
      t("dashboard.statExercisesMeta")
    ),
    makeStat(
      "clock",
      t("dashboard.statTime"),
      formatDuration(stats.timeSpentMs, t),
      t("dashboard.statTimeMeta")
    ),
    makeStat(
      "trophy",
      t("dashboard.statChallenges"),
      `${stats.challengesDone}/${stats.challengesTotal}`,
      t("dashboard.statChallengesMeta")
    ),
    makeStat(
      "sparkles",
      t("dashboard.statStreak"),
      String(stats.streak),
      t("dashboard.statStreakMeta")
    )
  );

  const moduleRow = (moduleStats) =>
    h(
      "a",
      { class: "module-row", href: `#/learn/${moduleStats.module.id}` },
      h("span", { class: "icon-tile icon-tile-accent" }, icon("book")),
      h(
        "span",
        { class: "module-row-copy" },
        h("span", {
          class: "module-row-title",
          text: `${t("course.module")} ${String(moduleStats.module.number).padStart(
            2,
            "0"
          )} · ${pick(moduleStats.module.title)}`,
        }),
        h("span", {
          class: "module-row-meta",
          text: countsLabel(moduleStats.lessons.length, moduleStats.exercises.length),
        })
      ),
      statusChip(moduleStats.status)
    );

  const routeCard = h(
    "section",
    { class: "card route-card", "aria-labelledby": "route-title" },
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
          h("h2", { id: "route-title", text: t("dashboard.routeTitle") }),
          h("span", {
            class: "chip chip-accent",
            text: countsLabel(ctx.content.counts.lessons, ctx.content.counts.exercises),
          })
        ),
        h("p", { class: "route-summary", text: t("dashboard.routeSummary") })
      ),
      h(
        "a",
        { class: "card-link", href: "#/learn" },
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
        h("div", { class: "progress" }, h("span", { style: { width: `${stats.percent}%` } })),
        h("span", { class: "progress-value", text: `${stats.percent}%` })
      )
    ),
    h(
      "div",
      { class: "module-list" },
      ...stats.modules.map((moduleStats) => moduleRow(moduleStats))
    )
  );

  let nextTitle = t("dashboard.nextReviewTitle");
  let nextText = t("dashboard.nextReviewText");
  let nextMeta = [t("common.completed")];
  if (next?.type === "lesson") {
    nextTitle = t("dashboard.nextLessonTitle");
    nextText = t("dashboard.nextLessonText");
    nextMeta = [
      t("course.lesson"),
      t("common.minutes", { n: next.item.estimatedMinutes }),
    ];
  } else if (next?.type === "exercise") {
    nextTitle = t("dashboard.nextExerciseTitle");
    nextText = t("dashboard.nextExerciseText");
    nextMeta = [
      t("course.exercise"),
      t("common.minutes", { n: next.item.estimatedMinutes }),
    ];
  }

  const nextCard = h(
    "aside",
    { class: "next-card", "aria-labelledby": "next-title" },
    h("span", { class: "icon-tile icon-tile-accent" }, icon("target")),
    h("h2", { class: "card-title", id: "next-title", text: nextTitle }),
    h("p", { class: "next-text", text: nextText }),
    h(
      "div",
      { class: "next-meta" },
      ...nextMeta.map((meta) => h("span", { class: "chip", text: meta }))
    ),
    h(
      "a",
      { class: "btn btn-primary", href: nextHref },
      h("span", { text: nextCta }),
      icon("arrow-right")
    ),
    h("p", { class: "next-footer", text: t("dashboard.nextFooter") })
  );

  const steps = h(
    "section",
    { class: "steps-grid", "aria-label": t("dashboard.stepsTitle") },
    h(
      "div",
      { class: "step-card" },
      h("span", { class: "step-index", text: "01" }),
      h("h3", { text: t("dashboard.step1Title") }),
      h("p", { text: t("dashboard.step1Text") })
    ),
    h(
      "div",
      { class: "step-card" },
      h("span", { class: "step-index", text: "02" }),
      h("h3", { text: t("dashboard.step2Title") }),
      h("p", { text: t("dashboard.step2Text") })
    ),
    h(
      "div",
      { class: "step-card" },
      h("span", { class: "step-index", text: "03" }),
      h("h3", { text: t("dashboard.step3Title") }),
      h("p", { text: t("dashboard.step3Text") })
    )
  );

  const sampleNotice = h(
    "div",
    { class: "sample-notice" },
    icon("sparkles"),
    h(
      "span",
      null,
      h("strong", { text: t("dashboard.sampleTitle") }),
      ` ${t("dashboard.sampleBody")}`
    )
  );

  const activityCard = h(
    "section",
    { class: "card card-pad", "aria-labelledby": "activity-title", style: { marginTop: "var(--s-4)" } },
    h(
      "div",
      { class: "card-head" },
      h(
        "div",
        null,
        h("h2", { class: "card-title", id: "activity-title", text: t("dashboard.activityTitle") }),
        h("p", { class: "card-sub", text: t("dashboard.activitySubtitle") })
      ),
      h(
        "a",
        { class: "card-link", href: "#/progress" },
        t("nav.progress"),
        icon("chevron-right")
      )
    ),
    activity.length
      ? h("div", { class: "activity-list" }, ...activity.map((item) => activityItem(item, ctx.content)))
      : emptyState({
          iconName: "clock",
          title: t("dashboard.activityEmptyTitle"),
          text: t("dashboard.activityEmptyText"),
        })
  );

  const node = h(
    "div",
    null,
    hero,
    statsGrid,
    h("div", { class: "dashboard-grid" }, routeCard, nextCard),
    steps,
    sampleNotice,
    activityCard
  );

  return { node };
}
