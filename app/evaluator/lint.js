/**
 * Non-blocking source diagnostics for the simulator.
 * These warnings never affect scoring; they surface common authoring mistakes
 * and preview limitations.
 */

import { analyzeTagBalance } from "./analyze.js";

const OBSOLETE = [
  "font",
  "center",
  "marquee",
  "big",
  "strike",
  "tt",
  "frame",
  "frameset",
  "applet",
  "basefont",
  "blink",
];

function isRemoteUrl(value) {
  const candidate = String(value ?? "").trim();
  const prefix = "/" + "/";
  if (candidate.startsWith(prefix)) return true;
  const scheme = /^[a-z][a-z0-9+.-]*:/i.exec(candidate);
  return Boolean(scheme) && candidate.slice(scheme[0].length).startsWith(prefix);
}

function stripComments(source) {
  return source.replace(/<!--[\s\S]*?-->/g, "");
}

export function lintHTML(source) {
  const code = String(source ?? "");
  const clean = stripComments(code);
  const warnings = [];

  if (!/<!doctype\s+html\b/i.test(clean)) {
    warnings.push({ code: "missing-doctype" });
  }

  if (!/<html\b[^>]*\blang\s*=/i.test(clean)) {
    warnings.push({ code: "missing-lang" });
  }

  if (!/<title\b[^>]*>[\s\S]*?<\/title>/i.test(clean)) {
    warnings.push({ code: "missing-title" });
  }

  const balance = analyzeTagBalance(code);
  const unclosed = [...new Set(
    balance.errors
      .filter((error) => error.type === "unclosed")
      .map((error) => error.name)
  )];
  if (unclosed.length) {
    warnings.push({ code: "unclosed", params: { tags: unclosed.join(", ") } });
  }

  const obsolete = OBSOLETE.filter((name) =>
    new RegExp(`<${name}\\b`, "i").test(clean)
  );
  if (obsolete.length) {
    warnings.push({ code: "obsolete", params: { tags: obsolete.join(", ") } });
  }

  const ids = [...clean.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(
    (match) => match[1]
  );
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicates.length) {
    warnings.push({ code: "duplicate-id", params: { ids: duplicates.join(", ") } });
  }

  if (/<script\b/i.test(clean)) {
    warnings.push({ code: "script" });
  }

  if (/\son[a-z]+\s*=/i.test(clean)) {
    warnings.push({ code: "inline-handler" });
  }

  const urls = [];
  for (const match of clean.matchAll(/(?:src|href)\s*=\s*["']([^"']*)["']/gi)) {
    urls.push(match[1]);
  }
  for (const match of clean.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
    urls.push(match[1]);
  }
  const remote = urls.some(isRemoteUrl);
  if (remote) {
    warnings.push({ code: "external" });
  }

  return warnings;
}
