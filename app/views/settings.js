import { h, icon, announce } from "../core/dom.js";
import { t, getLang } from "../i18n/i18n.js";
import { getTheme, setTheme, getEditorTheme, setEditorTheme } from "../theme/theme.js";
import { getStorageMode } from "../persistence/db.js";
import { exportLearningData, importLearningData, validateBackup } from "../persistence/backup.js";
import { invalidateProgressCache } from "../persistence/progress.js";
import { openDialog } from "../components/dialog.js";
import { pageHead, setDocumentTitle } from "./helpers.js";

export function settingsView(ctx) {
  ctx.setContext(t("nav.settings"));
  ctx.shell.setActive("settings");
  setDocumentTitle(t("settings.title"));

  const status = h("div", { class: "notice notice-accent", hidden: true, role: "status" });

  const themeChoice = (value, label, iconName) => {
    const input = h("input", {
      type: "radio",
      name: "theme",
      value,
      checked: getTheme() === value,
    });
    input.addEventListener("change", () => {
      if (!input.checked) return;
      setTheme(value);
      announce(t("settings.themeChanged"));
    });
    return h(
      "label",
      { class: "choice" },
      input,
      icon(iconName),
      h("span", { text: label })
    );
  };

  const editorChoice = (value, label, iconName) => {
    const input = h("input", {
      type: "radio",
      name: "editorTheme",
      value,
      checked: getEditorTheme() === value,
    });
    input.addEventListener("change", () => {
      if (!input.checked) return;
      setEditorTheme(value);
      announce(t("settings.editorChanged"));
    });
    return h(
      "label",
      { class: "choice" },
      input,
      icon(iconName),
      h("span", { text: label })
    );
  };

  const languageChoice = (value, label) => {
    const input = h("input", {
      type: "radio",
      name: "language",
      value,
      checked: getLang() === value,
    });
    input.addEventListener("change", () => {
      if (!input.checked) return;
      ctx.setLanguage(value);
    });
    return h(
      "label",
      { class: "choice" },
      input,
      icon("globe"),
      h("span", { text: label })
    );
  };

  const choiceBlock = (legend, choices, hint) =>
    h(
      "fieldset",
      { class: "setting-block" },
      h("legend", { class: "setting-label", text: legend }),
      h("div", { class: "choice-row" }, ...choices),
      h("p", { class: "hint-text", style: { marginTop: "0.4rem" }, text: hint })
    );

  const appearanceCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "appearance-title" },
    h("h2", { id: "appearance-title", text: t("settings.appearance") }),
    h("p", { text: t("settings.appearanceHint") }),
    choiceBlock(
      t("settings.theme"),
      [
        themeChoice("system", t("settings.system"), "sliders"),
        themeChoice("light", t("settings.light"), "sun"),
        themeChoice("dark", t("settings.dark"), "moon"),
      ],
      t("settings.themeHint")
    ),
    h("hr", { class: "setting-divider" }),
    choiceBlock(
      t("settings.editor"),
      [
        editorChoice("dark", t("settings.editorDark"), "moon"),
        editorChoice("light", t("settings.editorLight"), "sun"),
        editorChoice("app", t("settings.editorApp"), "sliders"),
      ],
      t("settings.editorHint")
    ),
    h("hr", { class: "setting-divider" }),
    choiceBlock(
      t("settings.language"),
      [
        languageChoice("es", t("settings.spanish")),
        languageChoice("en", t("settings.english")),
      ],
      t("settings.languageHint")
    )
  );

  const storageMode = getStorageMode();

  const dataCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "data-title" },
    h("h2", { id: "data-title", text: t("settings.data") }),
    h("p", { text: t("settings.dataHint") }),
    h(
      "div",
      { class: "setting-row", style: { marginTop: "var(--s-4)" } },
      h(
        "div",
        { class: "setting-row-copy" },
        h("strong", { text: storageMode === "idb" ? "IndexedDB" : "RAM" })
      ),
      h(
        "span",
        { class: "storage-pill", dataset: { mode: storageMode } },
        h("span", { class: "dot" }),
        h("span", {
          text: storageMode === "idb" ? t("settings.storageIDB") : t("settings.storageMemory"),
        })
      )
    ),
    storageMode === "memory"
      ? h(
          "div",
          { class: "notice notice-warning", style: { marginTop: "var(--s-3)" } },
          icon("alert"),
          h("span", { text: t("settings.storageMemoryHint") })
        )
      : null,
    h(
      "div",
      { class: "setting-row" },
      h(
        "div",
        { class: "setting-row-copy" },
        h("strong", { text: t("settings.sampleContent") }),
        h("span", { text: t("settings.sampleValue") })
      ),
      h("span", { class: "chip", text: t("app.phaseShort") })
    )
  );

  const exportButton = h("button", { class: "btn btn-secondary", type: "button" },
    icon("download"), h("span", { text: t("settings.exportButton") }));
  const importButton = h("button", { class: "btn btn-ghost", type: "button" },
    icon("upload"), h("span", { text: t("settings.importButton") }));
  const backupFile = h("input", {
    type: "file",
    accept: "application/json,.json",
    hidden: true,
    "aria-label": t("settings.importButton"),
  });
  const backupStatus = h("p", { class: "hint-text", role: "status" });
  const storageEstimate = h("p", { class: "hint-text" });
  const backupCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "backup-title" },
    h("h2", { id: "backup-title", text: t("settings.backup") }),
    h("p", { text: t("settings.backupHint") }),
    h("div", { class: "page-actions", style: { marginTop: "var(--s-3)" } },
      exportButton, importButton, backupFile),
    backupStatus,
    storageEstimate
  );

  const formatBytes = (value) =>
    value >= 1024 * 1024
      ? `${(value / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.round(value / 1024)} KB`;
  if (navigator.storage?.estimate) {
    navigator.storage.estimate().then((estimate) => {
      storageEstimate.textContent = estimate.quota
        ? t("settings.storageEstimate", {
            used: formatBytes(estimate.usage ?? 0),
            quota: formatBytes(estimate.quota),
          })
        : t("settings.storageEstimateUnavailable");
    }).catch(() => {
      storageEstimate.textContent = t("settings.storageEstimateUnavailable");
    });
  } else {
    storageEstimate.textContent = t("settings.storageEstimateUnavailable");
  }

  exportButton.addEventListener("click", async () => {
    try {
      const data = await exportLearningData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `html-learning-studio-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      backupStatus.textContent = t("settings.exportDone");
      announce(t("settings.exportDone"));
    } catch {
      backupStatus.textContent = t("settings.importError");
    }
  });

  importButton.addEventListener("click", () => backupFile.click());
  backupFile.addEventListener("change", async () => {
    const file = backupFile.files?.[0];
    backupFile.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      validateBackup(data);
      const choice = await openDialog({
        title: t("settings.importButton"),
        body: h("p", { class: "dialog-text", text: t("settings.importConfirm") }),
        actions: [
          { label: t("common.cancel"), value: "cancel", variant: "secondary" },
          { label: t("settings.importButton"), value: "import", variant: "primary" },
        ],
      });
      if (choice !== "import") return;
      const counts = await importLearningData(data);
      invalidateProgressCache();
      await ctx.refreshStats();
      backupStatus.textContent = t("settings.importDone", {
        progress: counts.progress,
        activity: counts.activity,
      });
      announce(backupStatus.textContent);
    } catch {
      backupStatus.textContent = t("settings.importError");
      announce(t("settings.importError"));
    }
  });

  const resetButton = h(
    "button",
    { class: "btn btn-outline-danger", type: "button" },
    icon("trash"),
    h("span", { text: t("settings.resetCourseButton") })
  );  const resetCard = h(
    "section",
    { class: "card settings-card danger-zone", "aria-labelledby": "danger-title" },
    h("h2", { id: "danger-title", text: t("settings.dangerZone") }),
    h("p", { text: t("settings.resetCourseHint") }),
    h("p", { class: "hint-text", style: { marginTop: "0.35rem" }, text: t("settings.resetStorageNote") }),
    h("div", { class: "page-actions" }, resetButton),
    status
  );

  const editorMatrixCard = h(
    "section",
    {
      class: "card settings-card",
      "aria-labelledby": "editor-matrix-title",
      style: { gridColumn: "1 / -1" },
    },
    h("h2", { id: "editor-matrix-title", text: t("settings.editorMatrix") }),
    h("p", { text: t("settings.editorMatrixHint") }),
    h(
      "div",
      { class: "editor-matrix" },
      h(
        "div",
        null,
        h("h3", { class: "matrix-title", text: t("settings.included") }),
        h(
          "ul",
          { class: "matrix-list" },
          ...[
            "featureHighlight",
            "featureFind",
            "featureAutocomplete",
            "featureFormat",
            "featureUndo",
            "featureAutoRun",
            "featureSandbox",
          ].map((key) =>
            h("li", null, icon("check"), h("span", { text: t(`settings.${key}`) }))
          )
        )
      ),
      h(
        "div",
        null,
        h("h3", { class: "matrix-title", text: t("settings.notIncluded") }),
        h(
          "ul",
          { class: "matrix-list matrix-list-muted" },
          ...[
            "featureNoJs",
            "featureNoCss",
            "featureNoVsCode",
            "featureNoMultiFile",
          ].map((key) =>
            h("li", null, icon("x"), h("span", { text: t(`settings.${key}`) }))
          )
        )
      )
    )
  );

  const aboutCard = h(
    "section",
    { class: "card settings-card", "aria-labelledby": "about-title", style: { gridColumn: "1 / -1" } },
    h("h2", { id: "about-title", text: t("settings.about") }),
    h("p", { text: t("settings.aboutText") }),
    h(
      "div",
      { class: "about-list" },
      h(
        "div",
        { class: "about-row" },
        h("span", { text: t("settings.version") }),
        h("strong", { text: t("app.version") })
      ),
      h(
        "div",
        { class: "about-row" },
        h("span", { text: t("settings.phase") }),
        h("strong", { text: t("app.phase") })
      ),
      h(
        "div",
        { class: "about-row" },
        h("span", { text: t("settings.offline") }),
        h("strong", { text: t("settings.offlineValue") })
      ),
      h(
        "div",
        { class: "about-row" },
        h("span", { text: t("settings.sampleContent") }),
        h("strong", { text: t("settings.sampleValue") })
      )
    ),
    h(
      "div",
      { class: "notice notice-warning", style: { marginTop: "var(--s-4)" } },
      icon("info"),
      h("span", { text: t("settings.offlinePending") })
    ),
    h("p", { class: "hint-text", style: { marginTop: "var(--s-3)" }, text: t("settings.docsNote") })
  );

  resetButton.addEventListener("click", async () => {
    const checkbox = h("input", { type: "checkbox", id: "delete-drafts" });
    const body = h(
      "div",
      null,
      h("p", { class: "dialog-text", text: t("dialog.resetCourseBody") }),
      h(
        "ul",
        { class: "dialog-list" },
        h("li", { text: t("dialog.resetCourseList1") }),
        h("li", { text: t("dialog.resetCourseList2") }),
        h("li", { text: t("dialog.resetCourseList3") })
      ),
      h(
        "label",
        { class: "dialog-check", for: "delete-drafts" },
        checkbox,
        h("span", { text: t("dialog.resetCourseCheckbox") })
      ),
      h(
        "div",
        { class: "notice", style: { marginTop: "var(--s-3)" } },
        icon("info"),
        h("span", { text: t("dialog.resetCourseKeep") })
      )
    );

    const choice = await openDialog({
      title: t("dialog.resetCourseTitle"),
      body,
      actions: [
        {
          label: t("dialog.resetCourseCancel"),
          value: "cancel",
          variant: "secondary",
          autofocus: true,
        },
        {
          label: t("dialog.resetCourseConfirm"),
          value: "confirm",
          variant: "danger",
        },
      ],
    });

    if (choice !== "confirm") return;

    resetButton.disabled = true;
    try {
      await ctx.progress.resetCourse({ deleteDrafts: checkbox.checked });
      await ctx.refreshStats();
      status.hidden = false;
      status.className = "notice notice-accent";
      status.replaceChildren(
        icon("check"),
        h("span", { text: t("settings.resetDone") })
      );
      announce(t("settings.resetDone"));
    } catch {
      status.hidden = false;
      status.className = "notice notice-warning";
      status.replaceChildren(
        icon("alert"),
        h("span", { text: t("errors.storageText") })
      );
      announce(t("errors.storageText"));
    } finally {
      resetButton.disabled = false;
    }
  });

  const node = h(
    "div",
    null,
    pageHead({
      kicker: t("app.phaseShort"),
      title: t("settings.title"),
      subtitle: t("settings.subtitle"),
    }),
    h("div", { class: "settings-grid" }, appearanceCard, dataCard, backupCard, editorMatrixCard, resetCard, aboutCard)
  );

  return { node };
}
