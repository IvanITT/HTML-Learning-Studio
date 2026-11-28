/**
 * Active-time tracking.
 * Counts only time when the tab is visible and the learner has interacted in the
 * last two minutes. Flushes in small intervals to avoid inflated numbers.
 */

const IDLE_MS = 2 * 60 * 1000;
const TICK_MS = 15000;
const MAX_SEGMENT_MS = 60000;

let session = null;
let timer = null;
let lastInteraction = Date.now();

function bumpInteraction() {
  lastInteraction = Date.now();
}

window.addEventListener("keydown", bumpInteraction, { passive: true });
window.addEventListener("pointerdown", bumpInteraction, { passive: true });
window.addEventListener("scroll", bumpInteraction, { passive: true });

function flush({ silent = false } = {}) {
  if (!session) return;
  const now = Date.now();
  const delta = now - session.last;
  session.last = now;

  const active =
    document.visibilityState === "visible" &&
    now - lastInteraction < IDLE_MS &&
    delta > 0 &&
    delta <= MAX_SEGMENT_MS;

  if (active) {
    session.total += delta;
    try {
      session.commit(delta, silent);
    } catch {
      // Time tracking is best-effort and must never break the lesson.
    }
  }
}

function onVisibilityChange() {
  if (!session) return;
  if (document.visibilityState === "hidden") {
    flush();
    session.last = Date.now();
  } else {
    session.last = Date.now();
    lastInteraction = Date.now();
  }
}

document.addEventListener("visibilitychange", onVisibilityChange);

export function startTracking(kind, id, commit) {
  stopTracking();
  lastInteraction = Date.now();
  session = { kind, id, commit, last: Date.now(), total: 0 };
  timer = window.setInterval(() => flush(), TICK_MS);
}

export function stopTracking() {
  if (!session) return;
  flush();
  window.clearInterval(timer);
  timer = null;
  session = null;
}

export function getTrackedTotal() {
  return session?.total ?? 0;
}
