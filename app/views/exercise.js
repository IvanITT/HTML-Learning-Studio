import { h, icon, announce, relativeTime } from "../core/dom.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import { createEditor } from "../simulator/editor.js";
import { createPreview } from "../simulator/preview.js";
import { evaluate } from "../evaluator/evaluator.js";
import { lintHTML } from "../evaluator/lint.js";
import { canRevealSolution } from "../evaluator/gating.js";
import {
  createAutosave,
  deleteDraft,
  loadDraft,
} from "../persistence/autosave.js";
import { recentAttempts } from "../persistence/attempts.js";
import { openDialog } from "../components/dialog.js";
import { createCodeBlock } from "../components/code-block.js";
import { startTracking, stopTracking } from "../core/tracker.js";
import { createSplitter, parseSplit } from "../core/split.js";
import { lsGet, lsSet } from "../core/storage.js";
import { getEditorTheme } from "../theme/theme.js";
import { setDocumentTitle, inline } from "./helpers.js";

export async function exerciseView(ctx, { exerciseId }) {
  const exercise = ctx.content.exerciseById.get(exerciseId);
  if (!exercise) return null;

  const lesson = ctx.content.lessonById.get(exercise.lessonId);
  const module = ctx.content.moduleById.get(exercise.moduleId);

  await ctx.progress.ensureStarted("exercise", exercise.id);
  let record = await ctx.progress.getRecord("exercise", exercise.id);

  const draft = await loadDraft(exercise.id);
  const initialCode = draft?.code ?? exercise.starter;
  let hintsShown = Math.min(record?.hintsUsed ?? 0, exercise.hints.length);
  let solutionRevealed = Boolean(record?.solutionRevealed);
  let lastResult = null;
  let busy = false;
  let autoRun = lsGet("hls.autoRun", "0") === "1";
  let autoRunTimer = null;
  const validViewports = ["fit", "tablet", "mobile"];
  let previewViewport = validViewports.includes(lsGet("hls.previewViewport", "fit"))
    ? lsGet("hls.previewViewport", "fit")
    : "fit";

  const lintLabels = {
    "missing-doctype": () => t("exercise.lintDoctype"),
    "missing-lang": () => t("exercise.lintLang"),
    "missing-title": () => t("exercise.lintTitleTag"),
    unclosed: (params) => t("exercise.lintUnclosed", { tags: params.tags }),
    obsolete: (params) => t("exercise.lintObsolete", { tags: params.tags }),
    "duplicate-id": (params) => t("exercise.lintDuplicateIds", { ids: params.ids }),
    script: () => t("exercise.lintScript"),
    "inline-handler": () => t("exercise.lintInlineHandler"),
    external: () => t("exercise.lintExternal"),
  };

  const lintList = h("div", { class: "lint-list" });
  const lintCount = h("span", { class: "lint-count" });
  const lintPanel = h(
    "section",
    { class: "lint-panel", "aria-labelledby": "lint-title" },
    h(
      "div",
      { class: "lint-head" },
      icon("info"),
      h("h2", { id: "lint-title", text: t("exercise.lintTitle") }),
      h("span", { class: "toolbar-spacer" }),
      lintCount
    ),
    lintList,
    h("p", { class: "hint-text", text: t("exercise.lintHint") })
  );

  function renderLint(warnings) {
    lintList.replaceChildren();
    lintCount.textContent = warnings.length
      ? warnings.length === 1
        ? t("exercise.lintCountOne")
        : t("exercise.lintCount", { n: warnings.length })
      : "";

    if (!warnings.length) {
      lintList.appendChild(
        h(
          "div",
          { class: "lint-empty" },
          icon("check-circle"),
          h("span", { text: t("exercise.lintEmpty") })
        )
      );
      return;
    }

    for (const warning of warnings) {
      const message = lintLabels[warning.code]?.(warning.params ?? {});
      if (!message) continue;
      lintList.appendChild(
        h(
          "div",
          { class: "lint-item" },
          icon("alert"),
          h("span", { text: message })
        )
      );
    }
  }

  renderLint(lintHTML(initialCode));

  ctx.setContext(`${t("nav.exercises")} · ${t("course.module")} ${String(module.number).padStart(2, "0")}`);
  ctx.shell.setActive("exercise");
  setDocumentTitle(pick(exercise.title));

  const requiredCount = exercise.requirements.filter(
    (requirement) => requirement.required !== false
  ).length;

  // Status badges ---------------------------------------------------------
  const statusHolder = h("div", { class: "exercise-status" });

  function renderStatus() {
    statusHolder.replaceChildren();
    if (record?.status === "completed") {
      const className = record.solutionRevealed ? "chip chip-warning" : "chip chip-success";
      statusHolder.appendChild(
        h(
          "span",
          { class: className },
          icon("check-circle"),
          h("span", {
            text: record.solutionRevealed
              ? t("exercise.completedSolution")
              : t("exercise.completed"),
          })
        )
      );
    } else if (record?.solutionRevealed) {
      statusHolder.appendChild(
        h(
          "span",
          { class: "chip chip-warning" },
          icon("eye"),
          h("span", { text: t("exercise.solutionRevealed") })
        )
      );
    }
  }
  renderStatus();

  // Editor ----------------------------------------------------------------
  const editor = createEditor({
    value: initialCode,
    label: t("exercise.editorLabel"),
    labels: {
      formatPosition: (line, column) => t("editor.lineColumn", { line, column }),
      meta: t("editor.meta"),
      escape: t("editor.escapeHint"),
    },
    onChange: () => {
      autosave?.schedule();
      renderLint(lintHTML(editor.getValue()));
      if (autoRun) {
        if (autoRunTimer) window.clearTimeout(autoRunTimer);
        autoRunTimer = window.setTimeout(() => {
          autoRunTimer = null;
          runCode({ quiet: true });
        }, 700);
      }
    },
    onRun: () => runCode(),
    onSave: () => {
      autosave?.flush().catch(() => {});
    },
  });

  const autosave = createAutosave({
    exerciseId: exercise.id,
    getCode: () => editor.getValue(),
    onTooLarge: () => {
      draftNotice.hidden = false;
      announce(t("exercise.draftTooLarge"));
    },
  });

  // Preview ---------------------------------------------------------------
  const preview = createPreview({
    label: t("exercise.previewLabel"),
    title: t("exercise.previewAddress"),
  });
  preview.render(initialCode);

  // Task side metrics -----------------------------------------------------
  const attemptsValue = h("strong", { text: String(record?.attempts ?? 0) });
  const bestValue = h("strong", {
    text:
      record?.attempts > 0 ? `${Math.round((record.bestScore ?? 0) * 100)}%` : "—",
  });
  const hintsValue = h("strong", { text: `${hintsShown}/${exercise.hints.length}` });
  const solutionValue = h("strong", { text: t("exercise.solutionLocked") });
  const solutionGateNote = h("p", {
    class: "hint-text",
    text: t("exercise.solutionGateHint"),
  });

  function renderMetrics() {
    attemptsValue.textContent = String(record?.attempts ?? 0);
    bestValue.textContent =
      record?.attempts > 0 ? `${Math.round((record.bestScore ?? 0) * 100)}%` : "—";
    hintsValue.textContent = `${hintsShown}/${exercise.hints.length}`;
    hintsButtonCount.textContent = `${hintsShown}/${exercise.hints.length}`;
    hintsButton.setAttribute(
      "aria-label",
      `${t("exercise.hints")} · ${t("exercise.hintCount", {
        shown: hintsShown,
        total: exercise.hints.length,
      })}`
    );
    updateSolutionGate();
  }

  const metaRow = h(
    "div",
    { class: "exercise-meta" },
    h("span", { class: "chip", text: t("exercise.difficulty", { n: exercise.difficulty }) }),
    h("span", { class: "chip", text: t("common.minutes", { n: exercise.estimatedMinutes }) }),
    h("span", {
      class: "chip",
      text: t("exercise.requirementCount", { n: requiredCount }),
    }),
    h("span", { class: "chip", text: pick(lesson.title) })
  );

  const header = h(
    "header",
    { class: "exercise-head" },
    h(
      "div",
      null,
      h(
        "div",
        { class: "lesson-kicker" },
        h("span", { text: t("nav.exercises") }),
        h("span", { class: "sep", text: "·" }),
        h("span", {
          text: `${t("course.module")} ${String(module.number).padStart(2, "0")}`,
        })
      ),
      h(
        "div",
        { class: "exercise-title-row" },
        h("h1", { class: "exercise-title", id: "exercise-title", text: pick(exercise.title) }),
        statusHolder
      ),
      h("p", { class: "exercise-brief", text: pick(exercise.brief) }),
      metaRow
    ),
    h(
      "a",
      { class: "btn btn-ghost btn-sm", href: `#/lesson/${lesson.id}` },
      icon("arrow-left"),
      h("span", { text: t("course.lesson") })
    )
  );

  const taskCard = h(
    "section",
    { class: "task-card", "aria-labelledby": "task-title" },
    h(
      "div",
      null,
      h("h2", { id: "task-title", text: t("exercise.taskTitle") }),
      h(
        "ol",
        { class: "task-steps" },
        ...pick(exercise.task).map((step, index) =>
          h(
            "li",
            null,
            h("span", { class: "step-num", text: String(index + 1) }),
            h("span", null, step.split("`").map((part, partIndex) =>
              partIndex % 2 === 1
                ? h("code", { class: "code-inline", text: part })
                : document.createTextNode(part)
            ))
          )
        )
      )
    ),
    h(
      "div",
      { class: "task-side" },
      h(
        "div",
        { class: "task-side-row" },
        h("span", { text: t("exercise.attempts") }),
        attemptsValue
      ),
      h(
        "div",
        { class: "task-side-row" },
        h("span", { text: t("exercise.bestScore") }),
        bestValue
      ),
      h(
        "div",
        { class: "task-side-row" },
        h("span", { text: t("exercise.hints") }),
        hintsValue
      ),
      h(
        "div",
        { class: "task-side-row" },
        h("span", { text: t("exercise.solutionGate") }),
        solutionValue
      ),
      solutionGateNote
    )
  );

  // Toolbar ---------------------------------------------------------------
  const runButton = h(
    "button",
    { class: "btn btn-secondary", type: "button", title: "Ctrl + Enter" },
    icon("play"),
    h("span", { class: "label", text: t("exercise.run") })
  );

  const checkButton = h(
    "button",
    { class: "btn btn-primary", type: "button" },
    icon("check-circle"),
    h("span", { class: "label", text: t("exercise.check") })
  );

  const resetButton = h(
    "button",
    { class: "btn btn-ghost", type: "button" },
    icon("refresh"),
    h("span", { class: "label", text: t("exercise.reset") })
  );

  const hintsButtonCount = h("span", { class: "nav-badge", text: `${hintsShown}/${exercise.hints.length}` });
  const hintsButton = h(
    "button",
    {
      class: "btn btn-ghost",
      type: "button",
      "aria-expanded": "false",
      "aria-controls": "hints-panel",
    },
    icon("lightbulb"),
    h("span", { class: "label", text: t("exercise.hints") }),
    hintsButtonCount
  );

  const solutionButton = h(
    "button",
    { class: "btn btn-ghost", type: "button", disabled: true },
    icon("eye"),
    h("span", { class: "label", text: t("exercise.solution") })
  );

  function updateSolutionGate() {
    const unlocked = canRevealSolution(record, hintsShown, exercise.hints.length);
    solutionButton.disabled = !unlocked;
    solutionButton.title = unlocked
      ? t("exercise.solution")
      : t("exercise.solutionGateHint");
    solutionValue.textContent = unlocked
      ? t("exercise.solutionAvailable")
      : t("exercise.solutionLocked");
    solutionValue.dataset.unlocked = String(unlocked);
    solutionGateNote.hidden = unlocked;
  }

  const toolbar = h(
    "div",
    { class: "exercise-toolbar" },
    runButton,
    checkButton,
    resetButton,
    h("span", { class: "toolbar-spacer" }),
    hintsButton,
    solutionButton
  );

  // Workspace -------------------------------------------------------------
  const editorAction = (iconName, labelText, handler) =>
    h(
      "button",
      {
        class: "btn-icon editor-action",
        type: "button",
        title: labelText,
        "aria-label": labelText,
        on: { click: handler },
      },
      icon(iconName)
    );

  const editorHead = h(
    "div",
    { class: "workspace-head" },
    icon("terminal"),
    h("span", { class: "file-tab" }, h("span", { text: t("exercise.editorTab") })),
    h("span", { class: "toolbar-spacer" }),
    h(
      "div",
      { class: "editor-actions" },
      editorAction("search", t("exercise.find"), () => editor.openSearch()),
      editorAction("format", t("exercise.format"), () => editor.format()),
      editorAction("keyboard", t("exercise.suggest"), () => editor.openAutocomplete())
    ),
    h("span", { class: "hint-text", text: "HTML" })
  );

  const editorCard = h(
    "section",
    { class: "workspace-card editor-card", "aria-label": t("exercise.editorLabel") },
    editorHead,
    editor.element
  );
  editorCard.dataset.editorTheme = getEditorTheme();

  const previewHead = h(
    "div",
    { class: "workspace-head" },
    icon("eye"),
    h("span", { text: t("exercise.previewTitle") }),
    h("span", { class: "toolbar-spacer" }),
    preview.status,
    h("span", { class: "chip", title: t("exercise.sandboxNote") }, h("span", { text: t("exercise.isolated") }))
  );

  const viewportOptions = [
    { value: "fit", label: t("exercise.viewportFit"), aria: t("exercise.viewportFit") },
    { value: "tablet", label: "768", aria: t("exercise.viewportTablet") },
    { value: "mobile", label: "390", aria: t("exercise.viewportMobile") },
  ];
  const viewportGroup = h("div", {
    class: "segmented preview-viewports",
    role: "group",
    "aria-label": t("exercise.viewport"),
  });
  const viewportButtons = new Map();

  function setViewport(value) {
    previewViewport = validViewports.includes(value) ? value : "fit";
    preview.element.dataset.viewport = previewViewport;
    lsSet("hls.previewViewport", previewViewport);
    for (const [key, button] of viewportButtons) {
      button.setAttribute("aria-pressed", String(key === previewViewport));
    }
  }

  for (const option of viewportOptions) {
    const button = h("button", {
      type: "button",
      text: option.label,
      title: option.aria,
      "aria-label": option.aria,
      "aria-pressed": String(previewViewport === option.value),
      on: { click: () => setViewport(option.value) },
    });
    viewportButtons.set(option.value, button);
    viewportGroup.appendChild(button);
  }

  const autoRunButton = h(
    "button",
    {
      class: "preview-toggle",
      type: "button",
      "aria-pressed": String(autoRun),
      title: t("exercise.autoRunHint"),
    },
    icon("play"),
    h("span", { text: t("exercise.autoRun") })
  );

  autoRunButton.addEventListener("click", () => {
    autoRun = !autoRun;
    autoRunButton.setAttribute("aria-pressed", String(autoRun));
    lsSet("hls.autoRun", autoRun ? "1" : "0");
    if (autoRun) runCode({ quiet: true });
    announce(autoRun ? t("exercise.autoRunHint") : t("exercise.run"));
  });

  const previewControls = h(
    "div",
    { class: "preview-controls" },
    h("span", { class: "hint-text", text: t("exercise.viewport") }),
    viewportGroup,
    h("span", { class: "toolbar-spacer" }),
    autoRunButton
  );

  const previewCard = h(
    "section",
    { class: "workspace-card preview-card", "aria-label": t("exercise.previewLabel") },
    previewHead,
    previewControls,
    preview.element
  );
  setViewport(previewViewport);

  const splitterHandle = h("div", {
    class: "pane-resizer",
    role: "separator",
    tabindex: "0",
    "aria-orientation": "vertical",
    "aria-label": t("exercise.resizePanes"),
    "aria-valuemin": "25",
    "aria-valuemax": "75",
    "aria-valuenow": "50",
  });
  splitterHandle.appendChild(h("span", { class: "pane-resizer-grip", "aria-hidden": "true" }));

  const workspace = h("div", { class: "workspace" }, editorCard, splitterHandle, previewCard);

  const splitter = createSplitter({
    workspace,
    separator: splitterHandle,
    initial: parseSplit(lsGet("hls.split", "50")),
    onCommit: (value) => lsSet("hls.split", String(value)),
  });

  const sandboxNote = h(
    "div",
    { class: "notice notice-accent", style: { marginTop: "var(--s-3)" } },
    icon("shield"),
    h("span", { text: t("exercise.sandboxNote") })
  );

  const draftNotice = h(
    "div",
    { class: "notice notice-warning", style: { marginTop: "var(--s-3)" }, hidden: true },
    icon("alert"),
    h("span", { text: t("exercise.draftTooLarge") })
  );

  if (draft?.bytes > 200 * 1024) draftNotice.hidden = false;

  // Hints -----------------------------------------------------------------
  const hintsList = h("div", { class: "hints-list" });
  const hintsBody = h("div", { class: "hints-body" }, hintsList);
  hintsBody.setAttribute("aria-live", "polite");

  const nextHintButton = h(
    "button",
    { class: "btn btn-secondary btn-sm", type: "button" },
    icon("lightbulb"),
    h("span", { text: t("exercise.showHint") })
  );

  const hintsCountLabel = h("span", {
    class: "hint-text",
    text: t("exercise.hintCount", {
      shown: hintsShown,
      total: exercise.hints.length,
    }),
  });

  const hintsPanel = h(
    "section",
    {
      class: "hints-panel",
      id: "hints-panel",
      hidden: true,
      "aria-labelledby": "hints-title",
    },
    h(
      "div",
      { class: "hints-head" },
      icon("lightbulb"),
      h("strong", { id: "hints-title", text: t("exercise.hintTitle") }),
      h("span", { class: "spacer" }),
      hintsCountLabel
    ),
    hintsBody,
    h("div", { class: "hints-actions" }, nextHintButton)
  );

  function renderHints() {
    hintsCountLabel.textContent = t("exercise.hintCount", {
      shown: hintsShown,
      total: exercise.hints.length,
    });

    hintsList.replaceChildren();
    if (hintsShown === 0) {
      hintsList.appendChild(h("p", { class: "hints-empty", text: t("exercise.hintEmpty") }));
    } else {
      exercise.hints.slice(0, hintsShown).forEach((hint, index) => {
        hintsList.appendChild(
          h(
            "div",
            { class: "hint-item" },
            h("span", { class: "hint-num", text: String(index + 1).padStart(2, "0") }),
            h("span", { text: pick(hint) })
          )
        );
      });
    }

    if (hintsShown >= exercise.hints.length) {
      nextHintButton.disabled = true;
      nextHintButton.replaceChildren(
        h("span", { text: t("exercise.noMoreHints") })
      );
    } else {
      nextHintButton.disabled = false;
      nextHintButton.replaceChildren(
        icon("lightbulb"),
        h("span", { text: t("exercise.showHint") })
      );
    }
  }

  nextHintButton.addEventListener("click", async () => {
    if (hintsShown >= exercise.hints.length) return;
    hintsShown += 1;
    renderHints();
    renderMetrics();
    try {
      record = await ctx.progress.setHintsUsed(exercise.id, hintsShown);
    } catch {
      announce(t("topbar.saveError"));
    }
  });

  hintsButton.addEventListener("click", () => {
    const open = hintsPanel.hidden;
    hintsPanel.hidden = !open;
    hintsButton.setAttribute("aria-expanded", String(open));
    if (open) {
      renderHints();
      nextHintButton.focus({ preventScroll: true });
    }
  });

  // Feedback --------------------------------------------------------------
  const scoreValue = h("span", { class: "score-pill-value", text: "—" });
  const scorePill = h(
    "span",
    { class: "score-pill" },
    scoreValue,
    h("small", { text: t("exercise.score") })
  );

  const feedbackBody = h("div", { class: "feedback-body" });
  const feedback = h(
    "section",
    { class: "feedback", "aria-labelledby": "feedback-title" },
    h(
      "div",
      { class: "feedback-head" },
      h("h2", { id: "feedback-title", text: t("exercise.feedbackTitle") }),
      h("span", { class: "toolbar-spacer" }),
      scorePill
    ),
    feedbackBody
  );

  const attemptHistoryList = h("div", { class: "attempt-history-list" });
  const attemptHistorySection = h(
    "section",
    { class: "attempt-history", "aria-labelledby": "attempt-history-title", hidden: true },
    h(
      "div",
      { class: "attempt-history-head" },
      h("h2", { id: "attempt-history-title", text: t("exercise.attemptHistory") }),
      h("span", { class: "toolbar-spacer" }),
      h("span", { class: "hint-text", text: t("exercise.attemptHistoryCount", { n: 5 }) })
    ),
    attemptHistoryList
  );

  function renderAttemptHistory() {
    const entries = recentAttempts(record, 5);
    attemptHistorySection.hidden = entries.length === 0;
    if (!entries.length) {
      attemptHistoryList.replaceChildren();
      return;
    }

    attemptHistoryList.replaceChildren(
      ...entries.map((entry, index) => {
        const number = (record?.attempts ?? entries.length) - index;
        return h(
          "div",
          { class: "attempt-row", dataset: { completed: String(entry.completed) } },
          icon(entry.completed ? "check-circle" : "x"),
          h(
            "div",
            { class: "attempt-copy" },
            h("strong", {
              text: `${t("exercise.attemptNumber", { n: number })} · ${
                entry.completed ? t("exercise.attemptPassed") : t("exercise.attemptFailed")
              }`,
            }),
            h("span", { text: relativeTime(entry.at, getLang(), t) })
          ),
          h("span", {
            class: `chip ${entry.completed ? "chip-success" : "chip-muted"}`,
            text: t("exercise.attemptScore", { score: Math.round(entry.score * 100) }),
          })
        );
      })
    );
  }

  function requirementItem(resultItem, advisory = false) {
    return h(
      "div",
      {
        class: "req-item",
        dataset: { passed: String(resultItem.passed), advisory: String(advisory) },
      },
      icon(resultItem.passed ? "check-circle" : advisory ? "alert" : "x"),
      h(
        "div",
        { class: "req-copy" },
        h(
          "div",
          { class: "req-msg" },
          h("strong", { class: "req-label", text: resultItem.label }),
          resultItem.passed ? null : inline(` · ${resultItem.message}`)
        ),
        !resultItem.passed && resultItem.why
          ? h("div", { class: "req-why" }, inline(resultItem.why))
          : null,
        !resultItem.passed && resultItem.hint
          ? h(
              "div",
              { class: "req-next" },
              icon("arrow-right"),
              h("span", null, inline(resultItem.hint))
            )
          : null
      )
    );
  }

  function renderFeedback(result) {
    feedbackBody.replaceChildren();

    if (!result) {
      scoreValue.textContent = "—";
      feedbackBody.appendChild(
        h(
          "div",
          { class: "feedback-empty" },
          h("span", { class: "icon-tile" }, icon("info")),
          h(
            "div",
            null,
            h("strong", { text: t("exercise.feedbackEmptyTitle") }),
            h("div", { text: t("exercise.feedbackEmptyText") })
          )
        )
      );
      return;
    }

    const percent = Math.round(result.score * 100);
    scoreValue.textContent = `${percent}%`;

    feedbackBody.appendChild(
      h(
        "div",
        { class: "feedback-summary" },
        h(
          "div",
          { class: "summary-copy" },
          h("strong", {
            text: t("exercise.requiredSummary", {
              passed: result.counts.requiredPassed,
              total: result.counts.requiredTotal,
            }),
          }),
          h("span", { text: t("exercise.checkedAt", { time: new Date(result.checkedAt).toLocaleTimeString(getLang(), { hour: "2-digit", minute: "2-digit" }) }) })
        ),
        h("span", { class: "chip", text: `${result.counts.advisoryPassed}/${result.counts.advisoryTotal} ${t("exercise.advisoryTitle").toLowerCase()}` })
      )
    );

    const bar = h("div", { class: "progress" }, h("span", { style: { width: `${percent}%` } }));
    feedbackBody.appendChild(bar);

    if (!result.completed && record?.status === "completed") {
      feedbackBody.appendChild(
        h(
          "div",
          { class: "notice notice-warning", style: { marginTop: "0.9rem" } },
          icon("info"),
          h("span", {
            text: t("exercise.bestKept", {
              score: Math.round((record.bestScore ?? 0) * 100),
            }),
          })
        )
      );
    }

    if (result.completed) {
      const banner = h(
        "div",
        { class: `feedback-banner${record?.solutionRevealed ? " is-solution" : ""}` },
        icon(record?.solutionRevealed ? "eye" : "check-circle"),
        h(
          "div",
          null,
          h("strong", { text: t("exercise.allPassedTitle") }),
          h("span", { text: pick(exercise.successMessage) }),
          record?.solutionRevealed
            ? h("div", { class: "hint-text", style: { marginTop: "0.25rem" }, text: t("exercise.solutionUsed") })
            : null
        )
      );
      feedbackBody.appendChild(banner);
    }

    const failed = result.requiredResults.filter((item) => !item.passed);
    const passed = result.requiredResults.filter((item) => item.passed);

    if (failed.length) {
      feedbackBody.appendChild(
        h(
          "div",
          { class: "req-section" },
          h(
            "h3",
            null,
            h("span", { text: t("exercise.failedTitle") }),
            h("span", { class: "count", text: ` (${failed.length})` })
          ),
          h(
            "div",
            { class: "req-list" },
            ...failed.map((item) => requirementItem(item))
          )
        )
      );
    }

    if (passed.length) {
      feedbackBody.appendChild(
        h(
          "div",
          { class: "req-section" },
          h(
            "h3",
            null,
            h("span", { text: t("exercise.passedTitle") }),
            h("span", { class: "count", text: ` (${passed.length})` })
          ),
          h(
            "div",
            { class: "req-list" },
            ...passed.map((item) => requirementItem(item))
          )
        )
      );
    }

    if (result.advisoryResults.length) {
      const advisoryItems = result.advisoryResults.map((item) =>
        requirementItem(item, true)
      );
      feedbackBody.appendChild(
        h(
          "div",
          { class: "req-section" },
          h(
            "h3",
            null,
            h("span", { text: t("exercise.advisoryTitle") }),
            h("span", {
              class: "count",
              text: ` (${result.counts.advisoryPassed}/${result.counts.advisoryTotal})`,
            })
          ),
          h("div", { class: "req-list" }, ...advisoryItems)
        )
      );
    }
  }

  renderFeedback(null);

  // Context rail ----------------------------------------------------------
  const railCount = h("span", { class: "rail-count", text: t("exercise.railPending") });
  const railList = h("div", { class: "rail-list" });

  function renderRail(result) {
    railList.replaceChildren(
      ...exercise.requirements.map((requirement) => {
        const outcome = result?.results.find((item) => item.id === requirement.id);
        const state = !outcome ? "pending" : outcome.passed ? "passed" : "failed";
        const advisory = requirement.required === false;
        const stateLabel = !outcome
          ? t("exercise.railPending")
          : outcome.passed
            ? t("common.completed")
            : t("common.pending");
        const iconName = !outcome
          ? "clock"
          : outcome.passed
            ? "check-circle"
            : advisory
              ? "alert"
              : "x";

        return h(
          "div",
          {
            class: "rail-req",
            dataset: { state, advisory: String(advisory) },
            "aria-label": `${pick(requirement.label)}: ${stateLabel}`,
          },
          icon(iconName),
          h("span", { class: "rail-req-label", text: pick(requirement.label) }),
          advisory ? h("span", { class: "rail-tag", text: "Rec" }) : null
        );
      })
    );

    if (!result) {
      railCount.textContent = t("exercise.railPending");
      return;
    }

    railCount.textContent = `${result.counts.requiredPassed}/${result.counts.requiredTotal}`;
  }

  const railCard = h(
    "section",
    { class: "card rail-card", "aria-labelledby": "rail-requirements-title" },
    h(
      "div",
      { class: "rail-card-head" },
      h("h2", { id: "rail-requirements-title", text: t("exercise.requirementStatus") }),
      railCount
    ),
    railList
  );

  const shortcut = (keys, label) =>
    h(
      "div",
      { class: "shortcut-row" },
      h("span", { class: "shortcut-keys" }, ...keys.map((key) => h("kbd", { text: key }))),
      h("span", { text: label })
    );

  const railShortcuts = h(
    "section",
    { class: "card rail-card", "aria-labelledby": "rail-shortcuts-title" },
    h("h2", { id: "rail-shortcuts-title", text: t("exercise.shortcuts") }),
    h(
      "div",
      { class: "shortcut-list" },
      shortcut(["Ctrl", "Enter"], t("exercise.run")),
      shortcut(["Ctrl", "F"], t("exercise.find")),
      shortcut(["Ctrl", "Shift", "F"], t("exercise.format")),
      shortcut(["Ctrl", "Space"], t("exercise.suggest")),
      shortcut(["Ctrl", "S"], t("exercise.saveDraft")),
      shortcut(["Tab"], t("exercise.indent")),
      shortcut(["Esc"], t("exercise.leaveEditor"))
    )
  );

  const rail = h(
    "aside",
    { class: "exercise-rail", "aria-label": t("exercise.contextPanel") },
    railCard,
    railShortcuts
  );

  renderRail(null);

  // Actions ---------------------------------------------------------------
  function runCode({ quiet = false } = {}) {
    preview.render(editor.getValue());
    renderLint(lintHTML(editor.getValue()));
    if (!quiet) announce(t("exercise.runStatus"));
  }

  async function checkCode() {
    if (busy) return;
    busy = true;
    const originalLabel = checkButton.querySelector(".label").textContent;
    checkButton.disabled = true;
    checkButton.querySelector(".label").textContent = t("exercise.checking");
    checkButton.querySelector("use").setAttribute("href", "assets/icons/sprite.svg#i-refresh");

    try {
      try {
        await autosave.flush();
      } catch {
        announce(t("topbar.saveError"));
      }

      const result = evaluate(editor.getValue(), exercise, getLang());
      lastResult = result;
      renderLint(lintHTML(editor.getValue()));
      renderFeedback(result);
      renderRail(result);

      try {
        record = await ctx.progress.recordAttempt(exercise.id, result);
        renderStatus();
        renderMetrics();
        renderAttemptHistory();
      } catch {
        announce(t("errors.storageText"));
      }

      if (result.completed) {
        announce(`${t("exercise.allPassedTitle")}. ${pick(exercise.successMessage)}`);
      } else {
        announce(
          t("exercise.requiredSummary", {
            passed: result.counts.requiredPassed,
            total: result.counts.requiredTotal,
          })
        );
      }

      if (window.matchMedia("(max-width: 900px)").matches) {
        feedback.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (error) {
      console.error(error);
      announce(t("errors.viewText"));
    } finally {
      busy = false;
      checkButton.disabled = false;
      checkButton.querySelector(".label").textContent = originalLabel;
      checkButton.querySelector("use").setAttribute("href", "assets/icons/sprite.svg#i-check-circle");
    }
  }

  runButton.addEventListener("click", runCode);
  checkButton.addEventListener("click", checkCode);

  resetButton.addEventListener("click", async () => {
    const choice = await openDialog({
      title: t("exercise.resetTitle"),
      body: h("p", { class: "dialog-text", text: t("exercise.resetText") }),
      actions: [
        {
          label: t("common.cancel"),
          value: "cancel",
          variant: "secondary",
          autofocus: true,
        },
        {
          label: t("exercise.resetConfirm"),
          value: "confirm",
          variant: "danger",
        },
      ],
    });

    if (choice !== "confirm") return;

    try {
      autosave.cancel();
      await deleteDraft(exercise.id);
      editor.setValue(exercise.starter, { preserveUndo: true });
      lastResult = null;
      renderFeedback(null);
      renderRail(null);
      renderLint(lintHTML(exercise.starter));
      preview.render(exercise.starter);
      announce(t("exercise.resetConfirm"));
      editor.focus();
    } catch {
      announce(t("errors.storageText"));
    }
  });

  solutionButton.addEventListener("click", async () => {
    if (!canRevealSolution(record, hintsShown, exercise.hints.length)) return;
    if (!solutionRevealed) {
      try {
        record = await ctx.progress.revealSolution(exercise.id);
        solutionRevealed = true;
        renderStatus();
        updateSolutionGate();
      } catch {
        announce(t("errors.storageText"));
      }
    }

    const solutionCode = createCodeBlock({
      code: exercise.solution,
      filename: t("exercise.editorTab"),
      language: "HTML",
      copyLabel: t("common.copy"),
      copiedLabel: t("common.copied"),
    });

    const body = h(
      "div",
      null,
      h(
        "div",
        { class: "solution-note" },
        icon("lightbulb"),
        h("span", { text: t("exercise.solutionWarning") })
      ),
      h("p", { class: "dialog-text", text: t("exercise.solutionText") }),
      h("div", { class: "solution-code" }, solutionCode),
      h("p", { class: "hint-text", style: { marginTop: "0.6rem" }, text: t("dialog.solutionFooter") })
    );

    const choice = await openDialog({
      title: t("exercise.solutionTitle"),
      body,
      size: "lg",
      actions: [
        {
          label: t("exercise.solutionClose"),
          value: "cancel",
          variant: "secondary",
          autofocus: true,
        },
        {
          label: t("exercise.solutionLoad"),
          value: "load",
          variant: "primary",
        },
      ],
    });

    if (choice !== "load") return;

    autosave.cancel();
    editor.setValue(exercise.solution, { preserveUndo: true });
    lastResult = null;
    renderFeedback(null);
    renderRail(null);
    renderLint(lintHTML(exercise.solution));
    preview.render(exercise.solution);
    autosave.schedule();
    announce(t("exercise.solutionLoad"));
    editor.focus();
  });

  // Layout ----------------------------------------------------------------
  const mainColumn = h(
    "div",
    { class: "exercise-main" },
    toolbar,
    draftNotice,
    workspace,
    sandboxNote,
    lintPanel,
    hintsPanel,
    feedback,
    attemptHistorySection
  );

  const layout = h("div", { class: "exercise-layout" }, mainColumn, rail);

  const node = h(
    "div",
    { class: "exercise-shell" },
    header,
    taskCard,
    layout
  );

  renderHints();
  renderMetrics();
  renderAttemptHistory();

  startTracking("exercise", exercise.id, (ms) => {
    ctx.progress.addTime("exercise", exercise.id, ms).catch(() => {});
  });

  const onPageHide = () => {
    autosave.flush().catch(() => {});
  };
  window.addEventListener("pagehide", onPageHide);

  return {
    node,
    async destroy() {
      stopTracking();
      window.removeEventListener("pagehide", onPageHide);
      if (autoRunTimer) window.clearTimeout(autoRunTimer);
      splitter.destroy();
      editor.destroy();
      try {
        await autosave.flush();
      } catch {
        // The indicator already reports the failure.
      }
    },
  };
}
