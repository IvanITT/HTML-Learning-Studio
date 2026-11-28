/**
 * Lightweight code editor: a real textarea over a highlighted layer.
 *
 * Phase 4: find/replace, tag/attribute autocomplete, conservative formatting,
 * native undo/redo for programmatic edits, IME-safe input, visible size and
 * preview-independent shortcuts. It is not a full IDE and does not claim VS Code
 * parity.
 */

import { h, icon } from "../core/dom.js";
import { t, getLang } from "../i18n/i18n.js";
import { highlightHTML } from "./highlight.js";
import { formatHTML } from "./format.js";
import {
  applyCompletion,
  filterCompletions,
  getCompletionContext,
} from "./completions.js";

let editorCounter = 0;
const MAX_BYTES = 200 * 1024;

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function createEditor({
  value = "",
  label,
  onChange = () => {},
  onRun = () => {},
  onSave = () => {},
  labels = {},
}) {
  editorCounter += 1;
  const rootId = `hls-editor-${editorCounter}`;
  const suggestionsId = `${rootId}-suggestions`;

  const formatPosition =
    labels.formatPosition ?? ((line, column) => `Ln ${line}, Col ${column}`);
  const metaLabel = labels.meta ?? "HTML · UTF-8 · 2 spaces";
  const escapeLabel = labels.escape ?? "Esc";

  const gutterInner = h("div", { class: "editor-gutter-inner" });
  const gutter = h("div", { class: "editor-gutter", "aria-hidden": "true" }, gutterInner);

  const highlightCode = h("code");
  const highlight = h(
    "pre",
    { class: "editor-highlight", "aria-hidden": "true" },
    highlightCode
  );

  const textarea = h("textarea", {
    class: "editor-input",
    id: `${rootId}-input`,
    wrap: "off",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    autocorrect: "off",
    "aria-label": label,
    "aria-autocomplete": "list",
    "aria-expanded": "false",
    "aria-controls": suggestionsId,
    role: "textbox",
  });
  textarea.value = value;

  const autocomplete = h("div", {
    class: "editor-autocomplete",
    id: suggestionsId,
    role: "listbox",
    "aria-label": t("editor.suggestions"),
    hidden: true,
  });

  const codeArea = h("div", { class: "editor-code" }, highlight, textarea, autocomplete);

  // Find / replace -------------------------------------------------------
  const findInput = h("input", {
    class: "find-input",
    type: "search",
    placeholder: t("editor.findPlaceholder"),
    "aria-label": t("editor.findPlaceholder"),
    autocomplete: "off",
    spellcheck: "false",
  });
  const replaceInput = h("input", {
    class: "find-input",
    type: "text",
    placeholder: t("editor.replacePlaceholder"),
    "aria-label": t("editor.replacePlaceholder"),
    autocomplete: "off",
    spellcheck: "false",
  });
  const findCount = h("span", {
    class: "find-count",
    "aria-live": "polite",
    text: "0/0",
  });
  const caseInput = h("input", { type: "checkbox" });

  const findButton = (iconName, labelText) => {
    const button = h("button", {
      class: "find-button",
      type: "button",
      title: labelText,
      "aria-label": labelText,
    });
    button.appendChild(icon(iconName));
    return button;
  };

  const previousButton = findButton("arrow-left", t("editor.previousMatch"));
  const nextButton = findButton("arrow-right", t("editor.nextMatch"));
  const replaceToggle = findButton("refresh", t("editor.replacePlaceholder"));
  const closeButton = findButton("x", t("editor.closeSearch"));
  const replaceButton = h("button", {
    class: "btn btn-secondary btn-sm",
    type: "button",
    text: t("editor.replaceOne"),
  });
  const replaceAllButton = h("button", {
    class: "btn btn-primary btn-sm",
    type: "button",
    text: t("editor.replaceAll"),
  });

  const replaceRow = h(
    "div",
    { class: "find-replace", hidden: true },
    replaceInput,
    replaceButton,
    replaceAllButton
  );

  const findPanel = h(
    "div",
    { class: "editor-find", role: "search", hidden: true },
    h(
      "div",
      { class: "find-row" },
      icon("search", { className: "find-icon" }),
      findInput,
      findCount,
      previousButton,
      nextButton,
      replaceToggle,
      closeButton
    ),
    replaceRow,
    h(
      "label",
      { class: "find-case" },
      caseInput,
      h("span", { text: "Aa" }),
      h("span", { class: "sr-only", text: t("editor.caseSensitive") })
    )
  );

  // Footer ----------------------------------------------------------------
  const position = h("span", { class: "editor-position", text: formatPosition(1, 1) });
  const status = h("span", {
    class: "editor-status",
    role: "status",
    "aria-live": "polite",
  });
  const size = h("span", { class: "editor-size", text: "0 B" });

  const foot = h(
    "div",
    { class: "editor-foot" },
    position,
    status,
    h("span", { class: "spacer" }),
    size,
    h("span", { text: metaLabel }),
    h("span", { class: "hint-text", text: escapeLabel })
  );

  const element = h(
    "div",
    { class: "editor-surface" },
    findPanel,
    h("div", { class: "editor-body" }, gutter, codeArea),
    foot
  );

  let lineCount = -1;
  let composing = false;
  let statusTimer = null;
  let matches = [];
  let matchIndex = -1;
  let completionState = null;
  let completionIndex = 0;

  function notify(message) {
    status.textContent = message;
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      status.textContent = "";
      statusTimer = null;
    }, 2200);
  }

  function renderGutter(valueText) {
    const lines = valueText.split("\n");
    if (lines.length === lineCount) return;
    lineCount = lines.length;
    gutterInner.replaceChildren(
      ...lines.map((_, index) => h("span", { text: String(index + 1) }))
    );
  }

  function updatePosition() {
    const upto = textarea.value.slice(0, textarea.selectionStart);
    const line = upto.split("\n").length;
    const column = upto.length - upto.lastIndexOf("\n");
    position.textContent = formatPosition(line, column);
  }

  function syncScroll() {
    highlightCode.style.transform = `translate(${-textarea.scrollLeft}px, ${-textarea.scrollTop}px)`;
    gutterInner.style.transform = `translateY(${-textarea.scrollTop}px)`;
  }

  function updateSize() {
    const bytes = new TextEncoder().encode(textarea.value).length;
    size.textContent = formatBytes(bytes);
    size.dataset.over = String(bytes > MAX_BYTES);
  }

  function sync() {
    const valueText = textarea.value;
    highlightCode.innerHTML = highlightHTML(valueText);
    renderGutter(valueText);
    updatePosition();
    updateSize();
    syncScroll();
  }

  // Editing primitives ---------------------------------------------------
  function replaceRange(start, end, text, caret = null) {
    textarea.focus();
    textarea.setSelectionRange(start, end);
    let inserted = false;
    try {
      inserted = document.execCommand("insertText", false, text);
    } catch {
      inserted = false;
    }

    if (!inserted) {
      textarea.setRangeText(text, start, end, "end");
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    }

    if (caret !== null) {
      const positionValue = Math.max(0, Math.min(textarea.value.length, caret));
      textarea.setSelectionRange(positionValue, positionValue);
      updatePosition();
    }
  }

  function insertText(text) {
    replaceRange(textarea.selectionStart, textarea.selectionEnd, text);
  }

  function replaceValue(next) {
    if (next === textarea.value) return false;
    replaceRange(0, textarea.value.length, next, 0);
    textarea.scrollTop = 0;
    textarea.scrollLeft = 0;
    sync();
    return true;
  }

  function dedent() {
    const start = textarea.selectionStart;
    const lineStart = textarea.value.lastIndexOf("\n", start - 1) + 1;
    const leading = /^ {1,2}/.exec(textarea.value.slice(lineStart));
    if (!leading) return;

    const removeStart = lineStart;
    const removeEnd = lineStart + leading[0].length;
    replaceRange(removeStart, removeEnd, "", Math.max(removeStart, start - leading[0].length));
  }

  // Find / replace -------------------------------------------------------
  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function computeMatches({ select = true } = {}) {
    const query = findInput.value;
    matches = [];
    matchIndex = -1;

    if (!query) {
      findCount.textContent = "0/0";
      return;
    }

    const flags = caseInput.checked ? "g" : "gi";
    const regex = new RegExp(escapeRegExp(query), flags);
    let match;
    while ((match = regex.exec(textarea.value))) {
      matches.push({ start: match.index, end: match.index + match[0].length });
      if (match[0].length === 0) regex.lastIndex += 1;
    }

    findCount.textContent = matches.length ? `0/${matches.length}` : t("editor.noResults");
    if (matches.length) {
      matchIndex = 0;
      findCount.textContent = `1/${matches.length}`;
      if (select) selectMatch();
    }
  }

  function selectMatch({ focus = false, scroll = false } = {}) {
    if (!matches.length || matchIndex < 0) return;
    const match = matches[matchIndex];
    textarea.setSelectionRange(match.start, match.end);
    findCount.textContent = `${matchIndex + 1}/${matches.length}`;
    if (focus) {
      textarea.focus({ preventScroll: true });
      if (scroll) {
        textarea.blur();
        textarea.focus({ preventScroll: true });
      }
      findInput.focus({ preventScroll: true });
    }
    updatePosition();
  }

  function stepMatch(direction) {
    if (!matches.length) return;
    matchIndex = (matchIndex + direction + matches.length) % matches.length;
    selectMatch({ focus: true, scroll: true });
  }

  function replaceCurrent() {
    if (!matches.length) computeMatches();
    if (!matches.length || matchIndex < 0) return;
    const match = matches[matchIndex];
    replaceRange(match.start, match.end, replaceInput.value, match.start + replaceInput.value.length);
    computeMatches();
    notify(t("editor.replaceOne"));
    if (!findPanel.hidden) findInput.focus({ preventScroll: true });
  }

  function replaceAll() {
    const query = findInput.value;
    if (!query) return;
    const flags = caseInput.checked ? "g" : "gi";
    const regex = new RegExp(escapeRegExp(query), flags);
    const next = textarea.value.replace(regex, () => replaceInput.value);
    replaceValue(next);
    computeMatches({ select: false });
    notify(t("editor.replaceAll"));
    if (!findPanel.hidden) findInput.focus({ preventScroll: true });
  }

  function openSearch({ replace = false } = {}) {
    closeAutocomplete();
    findPanel.hidden = false;
    replaceRow.hidden = !replace;
    const selection = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    if (selection && !selection.includes("\n")) findInput.value = selection;
    findInput.focus();
    findInput.select();
    computeMatches();
  }

  function closeSearch() {
    findPanel.hidden = true;
    replaceRow.hidden = true;
    textarea.focus({ preventScroll: true });
  }

  findInput.addEventListener("input", () => computeMatches());
  caseInput.addEventListener("change", () => computeMatches());
  previousButton.addEventListener("click", () => stepMatch(-1));
  nextButton.addEventListener("click", () => stepMatch(1));
  replaceToggle.addEventListener("click", () => {
    replaceRow.hidden = !replaceRow.hidden;
    if (!replaceRow.hidden) replaceInput.focus();
  });
  closeButton.addEventListener("click", closeSearch);
  replaceButton.addEventListener("click", replaceCurrent);
  replaceAllButton.addEventListener("click", replaceAll);

  findInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      stepMatch(event.shiftKey ? -1 : 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    }
  });

  replaceInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      replaceCurrent();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    }
  });

  // Autocomplete ---------------------------------------------------------
  function caretCoordinates() {
    const style = window.getComputedStyle(textarea);
    const lineHeight = Number.parseFloat(style.lineHeight) || 20;
    const paddingLeft = Number.parseFloat(style.paddingLeft) || 16;
    const paddingTop = Number.parseFloat(style.paddingTop) || 16;
    const before = textarea.value.slice(0, textarea.selectionStart);
    const lines = before.split("\n");
    const column = lines[lines.length - 1].length;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = `${style.fontSize} ${style.fontFamily}`;
    const charWidth = context.measureText("M").width || 8;

    return {
      x: paddingLeft + column * charWidth - textarea.scrollLeft,
      y: paddingTop + (lines.length - 1) * lineHeight - textarea.scrollTop,
      lineHeight,
    };
  }

  function closeAutocomplete() {
    autocomplete.hidden = true;
    autocomplete.replaceChildren();
    completionState = null;
    completionIndex = 0;
    textarea.setAttribute("aria-expanded", "false");
    textarea.removeAttribute("aria-activedescendant");
  }

  function renderAutocomplete(items) {
    autocomplete.replaceChildren(
      ...items.map((item, index) =>
        h(
          "div",
          {
            class: "editor-suggestion",
            id: `${suggestionsId}-${index}`,
            role: "option",
            "aria-selected": String(index === completionIndex),
            dataset: { index: String(index) },
            on: {
              mousedown: (event) => {
                event.preventDefault();
                acceptCompletion(index);
              },
            },
          },
          h("span", { class: "suggestion-name", text: item.name }),
          h("span", { class: "suggestion-desc", text: item.description })
        )
      )
    );
    autocomplete.hidden = false;
    textarea.setAttribute("aria-expanded", "true");
    textarea.setAttribute(
      "aria-activedescendant",
      `${suggestionsId}-${completionIndex}`
    );
  }

  function positionAutocomplete() {
    const coords = caretCoordinates();
    const width = codeArea.clientWidth;
    const height = codeArea.clientHeight;
    const popupWidth = 310;
    const popupHeight = Math.min(240, autocomplete.scrollHeight || 220);
    const left = Math.max(6, Math.min(width - popupWidth - 6, coords.x));
    let top = coords.y + coords.lineHeight + 2;
    if (top + popupHeight > height - 6) {
      top = Math.max(6, coords.y - popupHeight - 2);
    }
    autocomplete.style.left = `${left}px`;
    autocomplete.style.top = `${top}px`;
  }

  function refreshCompletion() {
    if (!completionState) return;
    const items = filterCompletions(completionState, getLang());
    if (!items.length) {
      closeAutocomplete();
      return;
    }
    completionIndex = Math.min(completionIndex, items.length - 1);
    completionState.items = items;
    renderAutocomplete(items);
    positionAutocomplete();
  }

  function openAutocomplete({ explicit = false } = {}) {
    if (composing || !findPanel.hidden) return;
    const context = getCompletionContext(
      textarea.value,
      textarea.selectionStart,
      { explicit }
    );
    if (!context) {
      closeAutocomplete();
      return;
    }
    const items = filterCompletions(context, getLang());
    if (!items.length) {
      closeAutocomplete();
      return;
    }
    completionState = { ...context, items };
    completionIndex = 0;
    renderAutocomplete(items);
    positionAutocomplete();
  }

  function moveCompletion(direction) {
    if (!completionState) return;
    const items = completionState.items;
    completionIndex = (completionIndex + direction + items.length) % items.length;
    for (const option of autocomplete.children) {
      option.setAttribute(
        "aria-selected",
        String(Number(option.dataset.index) === completionIndex)
      );
    }
    const selected = autocomplete.querySelector('[aria-selected="true"]');
    selected?.scrollIntoView({ block: "nearest" });
    textarea.setAttribute(
      "aria-activedescendant",
      `${suggestionsId}-${completionIndex}`
    );
  }

  function acceptCompletion(index = completionIndex) {
    if (!completionState) return;
    const item = completionState.items[index];
    if (!item) return;
    const current = textarea.value;
    const start = completionState.start;
    const end = completionState.end;
    const result = applyCompletion(current, completionState, item);
    const suffixLength = current.length - end;
    const inserted = result.value.slice(start, result.value.length - suffixLength);
    const caret = result.caret;
    closeAutocomplete();
    replaceRange(start, end, inserted, caret);
  }

  // Formatting and history ----------------------------------------------
  function formatDocument() {
    const formatted = formatHTML(textarea.value);
    if (formatted === textarea.value) {
      notify(t("editor.formatNoChange"));
      return;
    }
    closeAutocomplete();
    replaceValue(formatted);
    notify(t("editor.formatDone"));
  }

  function undo() {
    textarea.focus();
    const before = textarea.value;
    try {
      document.execCommand("undo");
    } catch {
      // Native undo may be unavailable in unusual engines.
    }
    if (textarea.value !== before) {
      sync();
      onChange(textarea.value);
    }
  }

  function redo() {
    textarea.focus();
    const before = textarea.value;
    try {
      document.execCommand("redo");
    } catch {
      // Native redo may be unavailable in unusual engines.
    }
    if (textarea.value !== before) {
      sync();
      onChange(textarea.value);
    }
  }

  // Events ---------------------------------------------------------------
  textarea.addEventListener("compositionstart", () => {
    composing = true;
    closeAutocomplete();
  });

  textarea.addEventListener("compositionend", () => {
    composing = false;
    sync();
    onChange(textarea.value);
  });

  textarea.addEventListener("input", () => {
    if (composing) return;
    sync();
    onChange(textarea.value);

    if (textarea.value[textarea.selectionStart - 1] === "<") {
      openAutocomplete();
    } else if (!autocomplete.hidden) {
      refreshCompletion();
    } else {
      closeAutocomplete();
    }
  });

  textarea.addEventListener("scroll", syncScroll, { passive: true });
  textarea.addEventListener("click", updatePosition);
  textarea.addEventListener("keyup", updatePosition);
  textarea.addEventListener("blur", () => {
    window.setTimeout(() => {
      if (document.activeElement !== textarea) closeAutocomplete();
    }, 120);
  });

  textarea.addEventListener("keydown", (event) => {
    if (composing || event.isComposing) return;

    if (completionState) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveCompletion(1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveCompletion(-1);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        acceptCompletion();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeAutocomplete();
        return;
      }
    }

    if (!findPanel.hidden && event.key === "Escape") {
      event.preventDefault();
      closeSearch();
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      if (event.shiftKey) dedent();
      else insertText("  ");
      return;
    }

    if (event.key === "Escape") {
      if (!findPanel.hidden) closeSearch();
      else textarea.blur();
      return;
    }

    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;

    if (event.key === "Enter" || event.code === "Enter") {
      event.preventDefault();
      onRun();
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "s") {
      event.preventDefault();
      onSave();
      return;
    }
    if (key === "f" && !event.shiftKey) {
      event.preventDefault();
      openSearch();
      return;
    }
    if (key === "h" && !event.shiftKey) {
      event.preventDefault();
      openSearch({ replace: true });
      return;
    }
    if (event.shiftKey && key === "f") {
      event.preventDefault();
      formatDocument();
      return;
    }
    if (key === " " || event.code === "Space") {
      event.preventDefault();
      openAutocomplete({ explicit: true });
      return;
    }
  });

  // Keep the highlight alignment when the editor is resized.
  const observer =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => syncScroll())
      : null;
  observer?.observe(element);

  sync();

  function setValue(next, { preserveUndo = false } = {}) {
    if (preserveUndo) {
      replaceValue(next);
      return;
    }
    textarea.value = next;
    lineCount = -1;
    sync();
  }

  function getValue() {
    return textarea.value;
  }

  function focus() {
    textarea.focus();
  }

  function destroy() {
    observer?.disconnect();
    if (statusTimer) window.clearTimeout(statusTimer);
    closeAutocomplete();
  }

  return {
    element,
    textarea,
    setValue,
    replaceValue,
    getValue,
    focus,
    sync,
    openSearch,
    openAutocomplete: () => openAutocomplete({ explicit: true }),
    format: formatDocument,
    undo,
    redo,
    destroy,
  };
}
