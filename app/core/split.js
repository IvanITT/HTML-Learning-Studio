/**
 * Accessible split-pane controller.
 * Pointer and keyboard both update the same ratio; the view persists it.
 */

export const SPLIT_MIN = 25;
export const SPLIT_MAX = 75;
export const SPLIT_DEFAULT = 50;

export function clampSplit(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return SPLIT_DEFAULT;
  return Math.min(SPLIT_MAX, Math.max(SPLIT_MIN, Math.round(numeric)));
}

export function parseSplit(value, fallback = SPLIT_DEFAULT) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return fallback;
  }
  const numeric = Number(value);
  return Number.isFinite(numeric) ? clampSplit(numeric) : fallback;
}

export function createSplitter({
  workspace,
  separator,
  initial = SPLIT_DEFAULT,
  onChange = () => {},
  onCommit = () => {},
}) {
  let ratio = clampSplit(initial);
  let dragging = false;
  let bounds = null;

  function apply(value, { commit = false } = {}) {
    ratio = clampSplit(value);
    workspace.style.setProperty("--editor-ratio", String(ratio));
    separator.setAttribute("aria-valuenow", String(ratio));
    separator.setAttribute("aria-valuetext", `${ratio}%`);
    onChange(ratio);
    if (commit) onCommit(ratio);
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    dragging = true;
    bounds = workspace.getBoundingClientRect();
    try {
      separator.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic pointers and older engines may not support capture.
    }
    document.body.classList.add("is-resizing");
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!dragging || !bounds) return;
    const x = Math.min(Math.max(event.clientX, bounds.left), bounds.right);
    apply(((x - bounds.left) / bounds.width) * 100);
  }

  function onPointerUp(event) {
    if (!dragging) return;
    dragging = false;
    bounds = null;
    try {
      separator.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore capture release on synthetic pointers.
    }
    document.body.classList.remove("is-resizing");
    apply(ratio, { commit: true });
  }

  function onKeyDown(event) {
    const step = event.shiftKey ? 10 : 4;
    let next = null;

    if (event.key === "ArrowLeft") next = ratio - step;
    else if (event.key === "ArrowRight") next = ratio + step;
    else if (event.key === "Home") next = SPLIT_DEFAULT;
    else if (event.key === "End") next = SPLIT_MAX;

    if (next === null) return;
    event.preventDefault();
    apply(next, { commit: true });
  }

  function onDoubleClick() {
    apply(SPLIT_DEFAULT, { commit: true });
  }

  separator.addEventListener("pointerdown", onPointerDown);
  separator.addEventListener("pointermove", onPointerMove);
  separator.addEventListener("pointerup", onPointerUp);
  separator.addEventListener("pointercancel", onPointerUp);
  separator.addEventListener("keydown", onKeyDown);
  separator.addEventListener("dblclick", onDoubleClick);

  apply(initial);

  return {
    getRatio: () => ratio,
    setRatio: (value) => apply(value, { commit: true }),
    reset: () => apply(SPLIT_DEFAULT, { commit: true }),
    destroy() {
      separator.removeEventListener("pointerdown", onPointerDown);
      separator.removeEventListener("pointermove", onPointerMove);
      separator.removeEventListener("pointerup", onPointerUp);
      separator.removeEventListener("pointercancel", onPointerUp);
      separator.removeEventListener("keydown", onKeyDown);
      separator.removeEventListener("dblclick", onDoubleClick);
      document.body.classList.remove("is-resizing");
    },
  };
}
