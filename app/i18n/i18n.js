import es from "./es.js";
import en from "./en.js";
import { lsGet, lsSet } from "../core/storage.js";

const DICTS = { es, en };
const LANG_KEY = "hls.lang";
const SUPPORTED = Object.keys(DICTS);
const listeners = new Set();

let current = normalize(lsGet(LANG_KEY, "es"));

function normalize(value) {
  return SUPPORTED.includes(value) ? value : "es";
}

function lookup(dict, key) {
  return key.split(".").reduce((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) return acc[part];
    return undefined;
  }, dict);
}

/**
 * Translate a UI key with {placeholders}.
 * Falls back to Spanish, then to the key itself (visible, never silent).
 */
export function t(key, vars = {}) {
  const value = lookup(DICTS[current], key) ?? lookup(DICTS.es, key);
  if (typeof value !== "string") return key;
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(vars, name) ? String(vars[name]) : match
  );
}

/** Pick a localized content field ({es, en}) for the active language. */
export function pick(field, lang = current) {
  if (field == null) return "";
  if (typeof field === "string") return field;
  const value = field[lang];
  if (value !== undefined && value !== null) {
    if (typeof value !== "string" || value.trim()) return value;
  }
  return field.es ?? field.en ?? "";
}

export function getLang() {
  return current;
}

export function setLang(next, { silent = false } = {}) {
  const lang = normalize(next);
  if (lang === current) return current;
  current = lang;
  lsSet(LANG_KEY, lang);
  document.documentElement.lang = lang;
  if (!silent) {
    for (const listener of listeners) listener(lang);
  }
  return current;
}

export function onLangChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function initI18n() {
  document.documentElement.lang = current;
  return current;
}

export function formatNumber(value, options = {}) {
  try {
    return new Intl.NumberFormat(current, options).format(value);
  } catch {
    return String(value);
  }
}
