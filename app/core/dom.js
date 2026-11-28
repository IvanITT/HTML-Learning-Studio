/**
 * Minimal DOM construction helpers.
 *
 * Dynamic text is always inserted as text nodes or attributes; content is never
 * assigned to innerHTML. The only intentional use of innerHTML is in the syntax
 * highlighter, which escapes every byte of source before adding its own spans.
 */

const SVG_NS = "http://www.w3.org/2000/svg";

export function h(tag, props = null, ...children) {
  const node = document.createElement(tag);
  applyProps(node, props);
  append(node, children);
  return node;
}

export function applyProps(node, props) {
  if (!props) return node;

  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;

    if (key === "class") {
      node.className = value;
    } else if (key === "text") {
      node.textContent = String(value);
    } else if (key === "dataset") {
      Object.assign(node.dataset, value);
    } else if (key === "style" && typeof value === "object") {
      Object.assign(node.style, value);
    } else if (key === "on" && typeof value === "object") {
      for (const [event, handler] of Object.entries(value)) {
        node.addEventListener(event, handler);
      }
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === "value" && "value" in node) {
      node.value = value;
    } else if (key === "checked" || key === "selected" || key === "disabled") {
      node[key] = Boolean(value);
      if (value) node.setAttribute(key, "");
    } else if (value === true) {
      node.setAttribute(key, "");
    } else {
      node.setAttribute(key, String(value));
    }
  }

  return node;
}

export function append(node, children) {
  const list = Array.isArray(children) ? children.flat(Infinity) : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    if (child instanceof Node) {
      node.appendChild(child);
    } else {
      node.appendChild(document.createTextNode(String(child)));
    }
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

export function frag(...children) {
  const fragment = document.createDocumentFragment();
  append(fragment, children);
  return fragment;
}

export function icon(name, { size = null, className = "" } = {}) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", `icon ${className}`.trim());
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (size) {
    svg.style.width = size;
    svg.style.height = size;
  }
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `assets/icons/sprite.svg#i-${name}`);
  svg.appendChild(use);
  return svg;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatDuration(ms, t) {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  if (totalMinutes < 1) return `0 ${t("units.minutesShort")}`;
  if (totalMinutes < 60) return `${totalMinutes} ${t("units.minutesShort")}`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return t("units.hoursMinutes", { h: hours, m: minutes });
}

export function formatClock(timestamp, lang) {
  try {
    return new Intl.DateTimeFormat(lang, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

export function relativeTime(timestamp, lang, t) {
  const delta = Date.now() - timestamp;
  const seconds = Math.round(delta / 1000);
  if (seconds < 45) return t("units.justNow");

  const format = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return format.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return format.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return format.format(-days, "day");
  const months = Math.round(days / 30);
  if (Math.abs(months) < 12) return format.format(-months, "month");
  return format.format(-Math.round(months / 12), "year");
}

export function debounce(fn, delay = 250) {
  let timer = null;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, delay);
  };
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = null;
  };
  debounced.flush = (...args) => {
    clearTimeout(timer);
    timer = null;
    fn(...args);
  };
  return debounced;
}

export function slugify(value, fallback = "section") {
  const slug = String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || fallback;
}

export function announce(message) {
  const region = document.getElementById("app-live-region");
  if (region) {
    region.textContent = "";
    window.setTimeout(() => {
      region.textContent = message;
    }, 30);
  }
}

/**
 * Temporarily disable CSS smooth scrolling for an instant jump.
 * Explicit `behavior: "instant"` is still affected by CSS in some engines.
 */
function withInstantScroll(callback) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  try {
    callback();
  } finally {
    root.style.scrollBehavior = previous;
  }
}

export function scrollToTop() {
  withInstantScroll(() => window.scrollTo(0, 0));
}

export function scrollToY(y) {
  withInstantScroll(() => window.scrollTo(0, y));
}

export function scrollToElementInstant(element) {
  if (!element) return;
  withInstantScroll(() => element.scrollIntoView({ block: "start" }));
}
