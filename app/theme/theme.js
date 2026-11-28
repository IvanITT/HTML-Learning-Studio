import { lsGet, lsSet } from "../core/storage.js";

const THEME_KEY = "hls.theme";
const EDITOR_THEME_KEY = "hls.editorTheme";
const VALID = new Set(["system", "light", "dark"]);
const VALID_EDITOR = new Set(["dark", "light", "app"]);
const media = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();

let preference = normalize(lsGet(THEME_KEY, "system"));
let editorPreference = normalizeEditor(lsGet(EDITOR_THEME_KEY, "dark"));

function normalize(value) {
  return VALID.has(value) ? value : "system";
}

function normalizeEditor(value) {
  return VALID_EDITOR.has(value) ? value : "dark";
}

function resolved(pref = preference) {
  if (pref === "system") return media.matches ? "dark" : "light";
  return pref;
}

function apply() {
  const theme = resolved();
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  for (const listener of listeners) listener({ preference, theme });
}

export function initTheme() {
  apply();
  media.addEventListener("change", () => {
    if (preference === "system") apply();
  });
  return { preference, theme: resolved() };
}

export function getTheme() {
  return preference;
}

export function getResolvedTheme() {
  return resolved();
}

export function setTheme(value) {
  preference = normalize(value);
  lsSet(THEME_KEY, preference);
  apply();
  return preference;
}

export function toggleTheme() {
  const next = getResolvedTheme() === "dark" ? "light" : "dark";
  setTheme(next);
  return next;
}

export function getEditorTheme() {
  return editorPreference;
}

export function setEditorTheme(value) {
  editorPreference = normalizeEditor(value);
  lsSet(EDITOR_THEME_KEY, editorPreference);
  return editorPreference;
}

export function resolveEditorTheme() {
  if (editorPreference === "app") return getResolvedTheme();
  return editorPreference;
}

export function onThemeChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
