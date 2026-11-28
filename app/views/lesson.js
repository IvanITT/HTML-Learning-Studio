import { h, icon, announce, scrollToElementInstant } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { createCodeBlock } from "../components/code-block.js";
import { createDemoFrame } from "../components/demo.js";
import { startTracking, stopTracking } from "../core/tracker.js";
import {
  inline,
  paragraphs,
  progressChip,
  setDocumentTitle,
} from "./helpers.js";

function sectionTitle(section) {
  return section.title ? pick(section.title) : "";
}

function renderSection(section, ctx) {
  const title = sectionTitle(section);
  const heading = title ? h("h2", { text: title }) : null;
  const exercise = section.exerciseId
    ? ctx.content.exerciseById.get(section.exerciseId)
    : null;

  let body = null;

  if (section.type === "prose") {
    body = paragraphs(pick(section.body));
  } else if (section.type === "callout") {
    const tone = ["info", "warning", "danger", "success"].includes(section.tone)
      ? section.tone
      : "info";
    const iconName =
      tone === "warning" || tone === "danger"
        ? "alert"
        : tone === "success"
          ? "check-circle"
          : "info";
    body = h(
      "div",
      { class: `callout callout-${tone}` },
      icon(iconName),
      paragraphs(pick(section.body))
    );
  } else if (section.type === "code") {
    body = h(
      "div",
      null,
      createCodeBlock({
        code: section.code,
        filename: "index.html",
        language: "HTML",
        copyLabel: t("common.copy"),
        copiedLabel: t("common.copied"),
      }),
      section.caption
        ? h("p", { class: "hint-text", style: { marginTop: "0.45rem" }, text: pick(section.caption) })
        : null
    );
  } else if (section.type === "demo") {
    body = h(
      "figure",
      { class: "lesson-figure" },
      h(
        "div",
        { class: "demo-frame" },
        createDemoFrame({
          html: section.html,
          label: `${title || t("lesson.demo")} — ${t("lesson.demo")}`,
        })
      ),
      section.caption ? h("figcaption", { text: pick(section.caption) }) : null
    );
  } else if (section.type === "figure") {
    const frame = createDemoFrame({
      html: section.html,
      label: `${title || t("lesson.figure")} — ${t("lesson.demo")}`,
    });
    if (section.height) frame.style.height = `${section.height}px`;
    body = h(
      "figure",
      { class: "lesson-figure" },
      h("div", { class: "demo-frame" }, frame),
      section.caption ? h("figcaption", { text: pick(section.caption) }) : null
    );
  } else if (section.type === "compare") {
    body = h(
      "div",
      null,
      h(
        "div",
        { class: "compare" },
        h(
          "div",
          { class: "compare-col bad" },
          h("header", null, icon("x"), h("span", { text: t("lesson.avoid") })),
          createCodeBlock({
            code: section.bad,
            showHead: false,
            copyLabel: t("common.copy"),
            copiedLabel: t("common.copied"),
          })
        ),
        h(
          "div",
          { class: "compare-col good" },
          h("header", null, icon("check"), h("span", { text: t("lesson.prefer") })),
          createCodeBlock({
            code: section.good,
            showHead: false,
            copyLabel: t("common.copy"),
            copiedLabel: t("common.copied"),
          })
        )
      ),
      h(
        "div",
        { class: "compare-why" },
        icon("info"),
        h("span", null, h("strong", { text: `${t("lesson.why")}: ` }), inline(pick(section.why)))
      )
    );
  } else if (section.type === "checklist") {
    body = h(
      "div",
      { class: "checklist-card" },
      h(
        "ul",
        null,
        ...pick(section.items).map((item) =>
          h("li", null, icon("check"), h("span", null, inline(item)))
        )
      )
    );
  } else if (section.type === "try") {
    body = h(
      "div",
      { class: "try-card" },
      h("span", { class: "icon-tile icon-tile-accent" }, icon("code")),
      h(
        "div",
        { class: "try-copy" },
        h("strong", { text: exercise ? pick(exercise.title) : t("lesson.tryTitle") }),
        h("span", { text: pick(section.body) })
      ),
      exercise
        ? h(
            "a",
            { class: "btn btn-primary btn-sm", href: `#/exercise/${exercise.id}` },
            h("span", { text: t("lesson.openExercise") }),
            icon("arrow-right")
          )
        : null
    );
  } else {
    throw new Error(`Unsupported lesson section type: ${section.type}`);
  }

  return h(
    "section",
    { class: "lesson-section", id: section.id },
    heading,
    body
  );
}

export async function lessonView(ctx, { lessonId, query = {} }) {
  const lesson = ctx.content.lessonById.get(lessonId);
  if (!lesson) {
    return null;
  }

  const module = ctx.content.moduleById.get(lesson.moduleId);
  const exercise =
    (lesson.exerciseIds ?? [])
      .map((id) => ctx.content.exerciseById.get(id))
      .find(Boolean) ?? null;

  const globalLessons = ctx.content.lessons;
  const globalIndex = globalLessons.findIndex((item) => item.id === lesson.id);
  const previousLesson = globalIndex > 0 ? globalLessons[globalIndex - 1] : null;
  const nextLesson =
    globalIndex >= 0 && globalIndex < globalLessons.length - 1
      ? globalLessons[globalIndex + 1]
      : null;

  await ctx.progress.ensureStarted("lesson", lesson.id);
  let record = await ctx.progress.getRecord("lesson", lesson.id);
  let completed = record?.status === "completed";
  let readingProgress = Math.max(0, Math.min(100, record?.readingProgress ?? 0));

  const prerequisiteRows = await Promise.all(
    lesson.prerequisites.map(async (id) => ({
      lesson: ctx.content.lessonById.get(id),
      record: await ctx.progress.getRecord("lesson", id),
    }))
  );

  const relatedRows = await Promise.all(
    lesson.relatedLessonIds.map(async (id) => ({
      lesson: ctx.content.lessonById.get(id),
      record: await ctx.progress.getRecord("lesson", id),
    }))
  );

  ctx.setContext(`${t("nav.learn")} · ${pick(module.title)}`);
  ctx.shell.setActive("lesson");
  setDocumentTitle(pick(lesson.title));

  const sectionNodes = lesson.sections.map((section) => renderSection(section, ctx));

  const readingBar = h("span", { style: { width: `${readingProgress}%` } });
  const readingPercent = h("span", {
    class: "reading-percent",
    text: t("lesson.readingProgress", { n: readingProgress }),
  });
  const readingTrack = h(
    "div",
    {
      class: "progress progress-sm",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(readingProgress),
      "aria-label": t("lesson.readingMeterLabel"),
    },
    readingBar
  );
  const readingMeter = h(
    "div",
    { class: "reading-meter" },
    h(
      "div",
      { class: "reading-meter-head" },
      icon("book"),
      h("span", { text: t("lesson.readingMeterLabel") }),
      readingPercent
    ),
    readingTrack
  );

  const header = h(
    "header",
    { class: "lesson-head" },
    h(
      "div",
      { class: "lesson-kicker" },
      h("span", { text: `${t("course.module")} ${String(module.number).padStart(2, "0")}` }),
      h("span", { class: "sep", text: "·" }),
      h("a", { href: `#/learn/${module.id}` }, h("span", { text: pick(module.title) })),
      h("span", { class: "sep", text: "·" }),
      h("span", { text: `${t("course.lesson")} ${String(lesson.order).padStart(2, "0")}` })
    ),
    h("h1", { class: "lesson-title", id: "lesson-title", text: pick(lesson.title) }),
    h("p", { class: "lesson-summary", text: pick(lesson.summary) }),
    h(
      "div",
      { class: "lesson-meta" },
      h("span", { class: "chip" }, icon("clock"), h("span", { text: t("lesson.duration", { n: lesson.estimatedMinutes }) })),
      h("span", { class: "chip" }, icon("target"), h("span", { text: t(`common.${lesson.difficulty}`) }))
    ),
    readingMeter
  );

  const prerequisites = h(
    "section",
    { class: "lesson-prerequisites", "aria-labelledby": "prerequisites-title" },
    h("h2", { id: "prerequisites-title", text: t("lesson.prerequisites") }),
    lesson.prerequisites.length
      ? h(
          "div",
          { class: "prereq-list" },
          ...prerequisiteRows.map(({ lesson: prereq, record: prereqRecord }) =>
            h(
              "a",
              {
                class: "prereq-chip",
                href: `#/lesson/${prereq.id}`,
                dataset: {
                  complete: String(prereqRecord?.status === "completed"),
                },
              },
              icon(prereqRecord?.status === "completed" ? "check-circle" : "book"),
              h("span", { text: pick(prereq.title) })
            )
          )
        )
      : h("span", { class: "chip chip-muted", text: t("lesson.noPrerequisites") })
  );

  const incompletePrereqs = prerequisiteRows.filter(
    ({ record: prereqRecord }) => prereqRecord?.status !== "completed"
  );
  const prereqWarning = incompletePrereqs.length
    ? h(
        "div",
        { class: "notice notice-warning", style: { marginTop: "var(--s-3)" } },
        icon("info"),
        h("span", {
          text: t("lesson.prereqWarning", {
            lessons: incompletePrereqs.map(({ lesson: item }) => pick(item.title)).join(", "),
          }),
        })
      )
    : null;

  const objectives = h(
    "section",
    { class: "lesson-objectives", "aria-labelledby": "objectives-title" },
    h("h2", { id: "objectives-title", text: t("lesson.objectives") }),
    h(
      "ul",
      null,
      ...lesson.objectives.map((objective) =>
        h("li", null, icon("check"), h("span", null, inline(pick(objective))))
      )
    )
  );

  const takeaways = h(
    "section",
    { class: "takeaways", id: "takeaways", "aria-labelledby": "takeaways-title" },
    h("h2", { id: "takeaways-title", text: t("lesson.takeaways") }),
    h(
      "ul",
      null,
      ...pick(lesson.keyTakeaways).map((item) =>
        h("li", null, icon("sparkles"), h("span", null, inline(item)))
      )
    )
  );

  const mistakes = h(
    "section",
    { class: "mistakes", id: "mistakes", "aria-labelledby": "mistakes-title" },
    h("h2", { id: "mistakes-title", text: t("lesson.mistakes") }),
    h(
      "div",
      { class: "mistake-list" },
      ...lesson.commonMistakes.map((mistake) =>
        h(
          "div",
          { class: "mistake" },
          h(
            "div",
            { class: "mistake-pair" },
            h("code", { text: mistake.bad }),
            h("span", { class: "arrow", "aria-hidden": "true", text: "→" }),
            h("code", { class: "good", text: mistake.good })
          ),
          h("p", null, inline(pick(mistake.why)))
        )
      )
    )
  );

  const knowledgeNodes = lesson.knowledgeCheck.map((question, index) => {    const name = `kc-${lesson.id}-${index}`;
    const feedback = h("div", {
      class: "kq-feedback",
      hidden: true,
      role: "status",
    });

    const options = question.options.map((option) => {
      const input = h("input", { type: "radio", name, value: option.id });
      const label = h(
        "label",
        { class: "kq-option" },
        input,
        h("span", null, inline(pick(option.text)))
      );
      return { input, label, id: option.id };
    });

    const button = h(
      "button",
      { class: "btn btn-secondary btn-sm", type: "button" },
      icon("check"),
      h("span", { text: t("knowledge.check") })
    );

    button.addEventListener("click", () => {
      const selected = options.find((option) => option.input.checked);
      feedback.hidden = false;

      if (!selected) {
        feedback.dataset.tone = "wrong";
        feedback.replaceChildren(h("strong", { text: t("lesson.selectAnswer") }));
        return;
      }

      for (const option of options) {
        option.label.removeAttribute("data-state");
        if (option.id === question.answer) option.label.dataset.state = "correct";
        else if (option.id === selected.id) option.label.dataset.state = "wrong";
      }

      const correct = selected.id === question.answer;
      feedback.dataset.tone = correct ? "correct" : "wrong";
      feedback.replaceChildren(
        h("strong", { text: correct ? t("knowledge.correct") : t("knowledge.incorrect") }),
        h(
          "span",
          null,
          h("strong", { text: `${t("knowledge.explanation")}: ` }),
          inline(pick(question.explanation))
        )
      );
    });

    return h(
      "fieldset",
      { class: "kq" },
      h(
        "legend",
        { class: "kq-legend" },
        h("span", { class: "qnum", text: String(index + 1).padStart(2, "0") }),
        h("span", null, inline(pick(question.prompt)))
      ),
      h("div", { class: "kq-options" }, ...options.map((option) => option.label)),
      h("div", { class: "kq-actions" }, button),
      feedback
    );
  });

  const knowledge = h(
    "section",
    { class: "knowledge", id: "knowledge", "aria-labelledby": "knowledge-title" },
    h(
      "div",
      { class: "knowledge-head" },
      h("span", { class: "icon-tile" }, icon("lightbulb")),
      h(
        "div",
        null,
        h("h2", { id: "knowledge-title", text: t("lesson.knowledge") }),
        h("p", { text: t("lesson.knowledgeSub") })
      )
    ),
    ...knowledgeNodes
  );

  const completionBar = h("div", { class: "lesson-complete-bar" });

  function renderCompletion() {
    completionBar.className = `lesson-complete-bar${completed ? " is-done" : ""}`;
    const button = h(
      "button",
      {
        class: `btn ${completed ? "btn-secondary" : "btn-primary"}`,
        type: "button",
      },
      icon(completed ? "check" : "book"),
      h("span", { text: completed ? t("lesson.unmark") : t("lesson.markComplete") })
    );

    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const updated = await ctx.progress.completeLesson(lesson.id, !completed);
        completed = updated.status === "completed";
        renderCompletion();
        await ctx.refreshStats();
        announce(completed ? t("lesson.completed") : t("common.pending"));
      } catch {
        announce(t("errors.storageText"));
      } finally {
        button.disabled = false;
      }
    });

    completionBar.replaceChildren(
      h(
        "div",
        { class: "lesson-complete-copy" },
        h(
          "span",
          { class: `icon-tile ${completed ? "icon-tile-accent" : ""}`.trim() },
          icon(completed ? "check-circle" : "target")
        ),
        h(
          "div",
          null,
          h("strong", {
            text: completed ? t("lesson.completionDoneTitle") : t("lesson.completionTitle"),
          }),
          h("span", {
            text: completed ? t("lesson.completionDoneText") : t("lesson.completionText"),
          })
        )
      ),
      h(
        "div",
        { class: "page-actions", style: { marginTop: 0 } },
        button,
        exercise
          ? h(
              "a",
              { class: "btn btn-ghost", href: `#/exercise/${exercise.id}` },
              h("span", { text: t("lesson.openExercise") }),
              icon("arrow-right")
            )
          : null
      )
    );
  }
  renderCompletion();

  const relatedSection = relatedRows.length
    ? h(
        "section",
        { class: "related-lessons", id: "related", "aria-labelledby": "related-title" },
        h("h2", { id: "related-title", text: t("lesson.related") }),
        h(
          "div",
          { class: "related-grid" },
          ...relatedRows.map(({ lesson: related, record: relatedRecord }) =>
            h(
              "a",
              { class: "related-card", href: `#/lesson/${related.id}` },
              h(
                "span",
                { class: `icon-tile ${relatedRecord?.status === "completed" ? "icon-tile-accent" : ""}`.trim() },
                icon(relatedRecord?.status === "completed" ? "check-circle" : "book")
              ),
              h(
                "span",
                { class: "related-copy" },
                h("strong", { text: pick(related.title) }),
                h("span", {
                  text: `${t("course.module")} ${String(
                    ctx.content.moduleById.get(related.moduleId)?.number ?? ""
                  ).padStart(2, "0")} · ${t(
                    `common.${related.difficulty}`
                  )}`,
                })
              ),
              progressChip(relatedRecord?.status ?? "not_started")
            )
          )
        )
      )
    : null;

  const tocItems = [
    ...lesson.sections
      .filter((section) => section.title)
      .map((section) => ({ id: section.id, label: sectionTitle(section) })),
    { id: "takeaways", label: t("lesson.takeaways") },
    { id: "mistakes", label: t("lesson.mistakes") },
    { id: "knowledge", label: t("lesson.knowledge") },
    ...(relatedRows.length ? [{ id: "related", label: t("lesson.related") }] : []),
  ];

  const tocLinks = new Map();
  const toc = h(
    "nav",
    { class: "toc", "aria-label": t("lesson.toc") },
    h("div", { class: "toc-label", text: t("lesson.toc") }),
    h(
      "ul",
      null,
      ...tocItems.map((item) => {
        const link = h("a", {
          href: `#/lesson/${lesson.id}?section=${encodeURIComponent(item.id)}`,
          text: item.label,
        });
        link.addEventListener("click", (event) => {
          event.preventDefault();
          const target = document.getElementById(item.id);
          target?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
            block: "start",
          });
          target?.setAttribute("tabindex", "-1");
          target?.focus({ preventScroll: true });
          history.replaceState(null, "", `#/lesson/${lesson.id}?section=${encodeURIComponent(item.id)}`);
        });
        tocLinks.set(item.id, link);
        return h("li", null, link);
      })
    )
  );

  const asideExercise = exercise
    ? h(
        "div",
        { class: "aside-card" },
        h("strong", null, icon("target"), h("span", { text: t("lesson.nextExercise") })),
        h("p", { text: pick(exercise.title) }),
        h(
          "a",
          { class: "btn btn-secondary btn-sm", href: `#/exercise/${exercise.id}` },
          h("span", { text: t("lesson.openExercise") })
        )
      )
    : null;

  const aside = h(
    "aside",
    { class: "lesson-aside" },
    toc,
    asideExercise,
    h(
      "div",
      { class: "aside-card" },
      h("strong", null, icon("clock"), h("span", { text: t("lesson.duration", { n: lesson.estimatedMinutes }) })),
      h("p", { text: t("lesson.knowledgeSub") })
    )
  );

  // Lesson navigation follows the full course order, across modules.
  const navLink = (item, direction, dirLabel) =>
    h(
      "a",
      {
        class: `lesson-nav-link ${direction === "next" ? "next" : ""}`.trim(),
        href: item.href,
      },
      h(
        "span",
        { class: "nav-dir" },
        direction === "prev" ? icon("arrow-left") : null,
        h("span", { text: dirLabel }),
        direction === "next" ? icon("arrow-right") : null
      ),
      h("strong", { text: item.label })
    );

  const navItems = [];
  if (previousLesson) {
    navItems.push(
      navLink(
        { href: `#/lesson/${previousLesson.id}`, label: pick(previousLesson.title) },
        "prev",
        t("lesson.prev")
      )
    );
  } else {
    navItems.push(
      navLink(
        { href: "#/learn", label: pick(module.title) },
        "prev",
        t("lesson.backToCourse")
      )
    );
  }
  if (nextLesson) {
    navItems.push(
      navLink(
        { href: `#/lesson/${nextLesson.id}`, label: pick(nextLesson.title) },
        "next",
        t("lesson.next")
      )
    );
  } else if (exercise) {
    navItems.push(
      navLink(
        { href: `#/exercise/${exercise.id}`, label: pick(exercise.title) },
        "next",
        t("lesson.openExercise")
      )
    );
  } else {
    navItems.push(
      navLink(
        { href: "#/progress", label: t("progress.title") },
        "next",
        t("progress.title")
      )
    );
  }

  const reviewed = lesson.reviewedAgainst
    ? h("p", {
        class: "hint-text",
        style: { marginTop: "var(--s-4)" },
        text: t("lesson.reviewedAgainst", {
          source: lesson.reviewedAgainst.source,
          date: lesson.reviewedAgainst.date,
        }),
      })
    : null;

  const body = h(
    "div",
    { class: "lesson-body", id: "lesson-body" },
    ...sectionNodes,
    takeaways,
    mistakes,
    knowledge,
    completionBar,
    relatedSection,
    h("div", { class: "lesson-nav" }, ...navItems),
    reviewed
  );

  const article = h(
    "div",
    { class: "lesson-shell" },
    h("article", null, header, objectives, prerequisites, prereqWarning, body),
    aside
  );

  // Scrollspy for the table of contents.
  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            const visible = entries
              .filter((entry) => entry.isIntersecting)
              .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
            if (!visible) return;
            for (const [id, link] of tocLinks) {
              if (id === visible.target.id) link.setAttribute("aria-current", "true");
              else link.removeAttribute("aria-current");
            }
          },
          { rootMargin: "-18% 0px -70% 0px", threshold: 0 }
        )
      : null;

  for (const item of tocItems) {
    const target = article.querySelector(`#${CSS.escape(item.id)}`);
    if (target) observer?.observe(target);
  }

  let readingTimer = null;
  let lastReadingAt = 0;

  function paintReading(value, { persist = false } = {}) {
    const next = Math.max(readingProgress, Math.max(0, Math.min(100, Math.round(value))));
    if (next === readingProgress && !persist) return;
    readingProgress = next;
    readingBar.style.width = `${next}%`;
    readingPercent.textContent = t("lesson.readingProgress", { n: next });
    readingTrack.setAttribute("aria-valuenow", String(next));

    if (persist && !readingTimer) {
      readingTimer = window.setTimeout(() => {
        readingTimer = null;
        ctx.progress.setReadingProgress(lesson.id, readingProgress).catch(() => {});
      }, 800);
    }
  }

  function computeReading() {
    if (!article.isConnected) return;
    const rect = article.getBoundingClientRect();
    const start = window.scrollY + rect.top;
    const end = start + rect.height - window.innerHeight;
    const value = end <= start ? 100 : ((window.scrollY - start) / (end - start)) * 100;
    paintReading(value, { persist: true });
  }

  function onReadingScroll() {
    const now = window.performance?.now?.() ?? Date.now();
    if (now - lastReadingAt < 100) return;
    lastReadingAt = now;
    computeReading();
  }

  function onMount() {
    window.addEventListener("scroll", onReadingScroll, { passive: true });
    window.addEventListener("resize", onReadingScroll, { passive: true });

    if (query.section) {
      const target = article.querySelector(`#${CSS.escape(query.section)}`);
      if (target) {
        scrollToElementInstant(target);
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        computeReading();
        return;
      }
    }

    computeReading();
  }

  startTracking("lesson", lesson.id, (ms) => {
    ctx.progress.addTime("lesson", lesson.id, ms).catch(() => {});
  });

  return {
    node: article,
    onMount,
    destroy() {
      stopTracking();
      observer?.disconnect();
      window.removeEventListener("scroll", onReadingScroll);
      window.removeEventListener("resize", onReadingScroll);
      if (readingTimer) window.clearTimeout(readingTimer);
      if (readingProgress > 0) {
        ctx.progress.setReadingProgress(lesson.id, readingProgress).catch(() => {});
      }
    },
  };
}
