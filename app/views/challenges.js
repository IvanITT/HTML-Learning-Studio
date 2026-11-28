import { h, icon, announce } from "../core/dom.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import { createEditor } from "../simulator/editor.js";
import { createPreview } from "../simulator/preview.js";
import { evaluate } from "../evaluator/evaluator.js";
import { canRevealSolution } from "../evaluator/gating.js";
import { createAutosave, deleteDraft, loadDraft } from "../persistence/autosave.js";
import { createCodeBlock } from "../components/code-block.js";
import { openDialog } from "../components/dialog.js";
import { startTracking } from "../core/tracker.js";
import { pageHead, progressChip, setDocumentTitle, inline } from "./helpers.js";

function typeLabel(type) {
  return t(`challenge.type${type.charAt(0).toUpperCase()}${type.slice(1)}`);
}

export async function challengesView(ctx) {
  const records = await Promise.all(
    ctx.content.challenges.map((challenge) => ctx.progress.getRecord("challenge", challenge.id))
  );
  ctx.setContext(t("nav.challenges"));
  ctx.shell.setActive("challenges");
  setDocumentTitle(t("challenges.title"));

  const cards = ctx.content.challenges.map((challenge, index) =>
    h(
      "a",
      { class: "card card-pad exercise-card", href: `#/challenges/${challenge.id}` },
      h(
        "div",
        { class: "card-head" },
        h(
          "div",
          null,
          h("div", { class: "route-title-row" },
            h("span", { class: "icon-tile icon-tile-accent" }, icon("trophy")),
            h("h2", { class: "card-title", text: pick(challenge.title) })
          ),
          h("p", { class: "card-sub", text: pick(challenge.brief) })
        ),
        progressChip(records[index]?.status ?? "not_started")
      ),
      h("div", { class: "exercise-meta" },
        h("span", { class: "chip", text: typeLabel(challenge.type) }),
        h("span", { class: "chip", text: t("exercise.difficulty", { n: challenge.difficulty }) }),
        h("span", { class: "chip", text: t("common.minutes", { n: challenge.estimatedMinutes }) }),
        h("span", { class: "chip", text: t("challenge.fileCount", { n: challenge.files.length }) })
      )
    )
  );

  return {
    node: h("div", null,
      pageHead({
        kicker: t("app.phase"),
        title: t("challenges.title"),
        subtitle: t("challenges.subtitle"),
        actions: [h("a", { class: "btn btn-secondary", href: "#/learn" }, icon("book"), h("span", { text: t("nav.learn") }))],
      }),
      h("div", { class: "exercise-library-grid" }, ...cards)
    ),
  };
}

export async function challengeView(ctx, { challengeId }) {
  const challenge = ctx.content.challengeById.get(challengeId);
  if (!challenge) return null;
  await ctx.progress.ensureStarted("challenge", challenge.id);
  let record = await ctx.progress.getRecord("challenge", challenge.id);

  const files = Object.fromEntries(challenge.files.map((file) => [file.name, file.content]));
  let activeFile = challenge.files[0]?.name ?? "index.html";
  let hintsShown = Math.min(record?.hintsUsed ?? 0, challenge.hints.length);
  let lastResult = null;
  let busy = false;

  const draftKey = `challenge:${challenge.id}`;
  const draft = await loadDraft(draftKey);
  if (draft?.code) {
    try {
      const saved = JSON.parse(draft.code);
      for (const file of challenge.files) {
        if (typeof saved[file.name] === "string") files[file.name] = saved[file.name];
      }
    } catch {
      // Ignore a malformed draft and keep the starter files.
    }
  }

  ctx.setContext(`${t("nav.challenges")} · ${pick(challenge.title)}`);
  ctx.shell.setActive("challenges");
  setDocumentTitle(pick(challenge.title));

  const preview = createPreview({ label: t("exercise.previewLabel") });
  const editor = createEditor({
    value: files[activeFile],
    label: t("challenge.editorLabel"),
    labels: {
      formatPosition: (line, column) => t("editor.lineColumn", { line, column }),
      meta: t("editor.meta"),
      escape: t("editor.escapeHint"),
    },
    onChange: () => {
      files[activeFile] = editor.getValue();
      autosave?.schedule();
    },
  });
  const autosave = createAutosave({
    exerciseId: draftKey,
    getCode: () => JSON.stringify(files),
  });

  const score = h("span", { class: "score-pill-value", text: "—" });
  const tabs = h("div", { class: "challenge-tabs", role: "tablist" });
  const feedback = h("div", { class: "feedback-body" });
  const checklist = h("div", { class: "challenge-checklist" });
  const hints = h("div", { class: "hints-list" });
  const fileInfo = h("span", { class: "hint-text" });

  const tabButtons = new Map();
  function renderTabs() {
    tabs.replaceChildren();
    for (const file of challenge.files) {
      const button = h("button", {
        class: "challenge-tab",
        type: "button",
        role: "tab",
        "aria-selected": String(file.name === activeFile),
        text: file.name,
        on: {
          click: async () => {
            files[activeFile] = editor.getValue();
            await autosave.flush();
            activeFile = file.name;
            editor.setValue(files[activeFile]);
            renderTabs();
            fileInfo.textContent = `${t("challenge.editing")}: ${activeFile}`;
            editor.focus();
          },
        },
      });
      tabButtons.set(file.name, button);
      tabs.appendChild(button);
    }
  }

  function previewDocument() {
    let html = files["index.html"] ?? "";
    const css = files["styles.css"];
    if (css) {
      const style = `<style>\n${css}\n</style>`;
      if (/<link[^>]+href=["']styles\.css["'][^>]*>/i.test(html)) {
        html = html.replace(/<link[^>]+href=["']styles\.css["'][^>]*>/i, style);
      } else if (/<\/head>/i.test(html)) {
        html = html.replace(/<\/head>/i, `${style}\n</head>`);
      } else {
        html = `${style}\n${html}`;
      }
    }
    return html;
  }

  function runPreview() {
    preview.render(previewDocument());
  }

  function renderChecklist(result) {
    checklist.replaceChildren();
    for (const item of challenge.checklist) {
      const outcome = result?.results.find((entry) => entry.id === item.requirementId);
      const passed = Boolean(outcome?.passed);
      checklist.appendChild(
        h("div", { class: "challenge-check", dataset: { passed: String(passed) } },
          icon(passed ? "check-circle" : "circle"),
          h("span", null, inline(pick(item.text)))
        )
      );
    }
  }

  function renderFeedback(result) {
    feedback.replaceChildren();
    if (!result) {
      feedback.appendChild(h("p", { class: "hint-text", text: t("challenge.checkHint") }));
      renderChecklist(null);
      return;
    }
    score.textContent = `${Math.round(result.score * 100)}%`;
    const failed = result.requiredResults.filter((item) => !item.passed);
    if (!failed.length) {
      feedback.appendChild(h("div", { class: "feedback-banner" }, icon("check-circle"),
        h("div", null, h("strong", { text: t("challenge.completed") }),
          h("span", { text: pick(challenge.successMessage) }))));
    }
    for (const item of failed) {
      feedback.appendChild(h("div", { class: "req-item", dataset: { passed: "false" } },
        icon("x"), h("div", { class: "req-copy" },
          h("div", { class: "req-msg" }, h("strong", { text: item.label }),
            inline(` · ${item.message}`)),
          h("div", { class: "req-why" }, inline(item.why)),
          h("div", { class: "req-next" }, icon("arrow-right"), h("span", null, inline(item.hint)))
        )
      ));
    }
    renderChecklist(result);
  }

  async function check() {
    if (busy) return;
    busy = true;
    try {
      await autosave.flush();
      const result = evaluate(files["index.html"], challenge, getLang());
      lastResult = result;
      renderFeedback(result);
      record = await ctx.progress.recordChallengeAttempt(challenge.id, result);
      updateSolutionGate();
      announce(result.completed ? t("challenge.completed") : `${result.counts.requiredPassed}/${result.counts.requiredTotal}`);
    } catch {
      announce(t("errors.storageText"));
    } finally {
      busy = false;
    }
  }

  const solutionButton = h("button", { class: "btn btn-ghost", type: "button", disabled: true },
    icon("eye"), h("span", { text: t("exercise.solution") }));
  function updateSolutionGate() {
    solutionButton.disabled = !canRevealSolution(record, hintsShown, challenge.hints.length);
  }

  const runButton = h("button", { class: "btn btn-secondary", type: "button" },
    icon("play"), h("span", { text: t("exercise.run") }));
  const checkButton = h("button", { class: "btn btn-primary", type: "button" },
    icon("check-circle"), h("span", { text: t("exercise.check") }));
  const resetButton = h("button", { class: "btn btn-ghost", type: "button" },
    icon("refresh"), h("span", { text: t("exercise.reset") }));
  const hintButton = h("button", { class: "btn btn-ghost", type: "button" },
    icon("lightbulb"), h("span", { text: t("exercise.showHint") }));

  function renderHints() {
    hints.replaceChildren(
      ...challenge.hints.slice(0, hintsShown).map((hint, index) =>
        h("div", { class: "hint-item" },
          h("span", { class: "hint-num", text: String(index + 1).padStart(2, "0") }),
          h("span", null, inline(pick(hint))))
      )
    );
    hintButton.disabled = hintsShown >= challenge.hints.length;
  }

  runButton.addEventListener("click", runPreview);
  checkButton.addEventListener("click", check);
  resetButton.addEventListener("click", async () => {
    for (const file of challenge.files) files[file.name] = file.content;
    editor.setValue(files[activeFile]);
    await autosave.clear();
    lastResult = null;
    renderFeedback(null);
    runPreview();
    announce(t("exercise.resetConfirm"));
  });
  hintButton.addEventListener("click", async () => {
    if (hintsShown >= challenge.hints.length) return;
    hintsShown += 1;
    renderHints();
    record = await ctx.progress.setChallengeHintsUsed(challenge.id, hintsShown);
    updateSolutionGate();
  });
  solutionButton.addEventListener("click", async () => {
    if (!canRevealSolution(record, hintsShown, challenge.hints.length)) return;
    record = await ctx.progress.revealChallengeSolution(challenge.id);
    updateSolutionGate();
    const body = h("div", null,
      ...challenge.solutionFiles.map((file) =>
        h("div", { class: "solution-code" },
          createCodeBlock({ code: file.content, filename: file.name, language: "HTML",
            copyLabel: t("common.copy"), copiedLabel: t("common.copied") })))
    );
    const choice = await openDialog({
      title: t("exercise.solutionTitle"),
      body,
      size: "lg",
      actions: [
        { label: t("exercise.solutionClose"), value: "cancel", variant: "secondary" },
        { label: t("exercise.solutionLoad"), value: "load", variant: "primary" },
      ],
    });
    if (choice !== "load") return;
    for (const file of challenge.solutionFiles) files[file.name] = file.content;
    activeFile = "index.html";
    editor.setValue(files[activeFile]);
    renderTabs();
    autosave.schedule();
    runPreview();
  });

  renderTabs();
  renderHints();
  renderFeedback(null);
  updateSolutionGate();
  runPreview();

  startTracking("challenge", challenge.id, (ms) => {
    ctx.progress.addTime("challenge", challenge.id, ms).catch(() => {});
  });

  const node = h("div", { class: "exercise-shell" },
    h("header", { class: "exercise-head" },
      h("div", null,
        h("div", { class: "lesson-kicker" }, h("span", { text: t("nav.challenges") }),
          h("span", { class: "sep", text: "·" }), h("span", { text: typeLabel(challenge.type) })),
        h("h1", { class: "exercise-title", text: pick(challenge.title) }),
        h("p", { class: "exercise-brief", text: pick(challenge.brief) }),
        h("div", { class: "exercise-meta" },
          h("span", { class: "chip", text: t("exercise.difficulty", { n: challenge.difficulty }) }),
          h("span", { class: "chip", text: t("common.minutes", { n: challenge.estimatedMinutes }) }),
          h("span", { class: "chip", text: t("challenge.fileCount", { n: challenge.files.length }) })
        )
      ),
      h("a", { class: "btn btn-ghost btn-sm", href: "#/challenges" }, icon("arrow-left"),
        h("span", { text: t("challenges.title") }))
    ),
    h("section", { class: "task-card" },
      h("div", null, h("h2", { text: t("exercise.taskTitle") }),
        h("ol", { class: "task-steps" }, ...pick(challenge.task).map((step, index) =>
          h("li", null, h("span", { class: "step-num", text: String(index + 1) }),
            h("span", null, inline(step))))))
    ),
    h("div", { class: "exercise-toolbar" }, runButton, checkButton, resetButton,
      h("span", { class: "toolbar-spacer" }), hintButton, solutionButton,
      h("span", { class: "score-pill" }, score, h("small", { text: t("exercise.score") }))),
    h("div", { class: "workspace" },
      h("section", { class: "workspace-card" },
        h("div", { class: "workspace-head" }, icon("terminal"), h("strong", { text: t("challenge.files") }),
          h("span", { class: "toolbar-spacer" }), fileInfo),
        tabs,
        h("div", { class: "editor-host" }, editor.element)
      ),
      h("section", { class: "workspace-card preview-card" },
        h("div", { class: "workspace-head" }, icon("eye"), h("span", { text: t("exercise.previewTitle") })),
        preview.element
      )
    ),
    h("section", { class: "lint-panel" }, h("h2", { text: t("challenge.checklist") }), checklist),
    h("section", { class: "hints-panel" }, h("h2", { text: t("exercise.hintTitle") }), hints),
    h("section", { class: "feedback" }, h("h2", { text: t("exercise.feedbackTitle") }), feedback)
  );

  return {
    node,
    async destroy() {
      await autosave.flush().catch(() => {});
      editor.destroy();
    },
  };
}
