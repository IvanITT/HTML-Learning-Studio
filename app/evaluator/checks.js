/**
 * Declarative DOM checks.
 *
 * Each check receives the inert document produced by DOMParser plus the source.
 * Checks never throw on learner errors; invalid selectors and unexpected shapes
 * are reported as failed checks with a technical detail.
 *
 * Phase 5 defines the stable catalog used by content validation, the browser
 * fixtures, and future exercises. Technical details are intentionally short and
 * English; the learner-facing requirement messages are localized content.
 */

import { analyzeTagBalance } from "./analyze.js";

function normalizeText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

function queryAll(doc, selector) {
  return Array.from(doc.querySelectorAll(selector));
}

function countLabel(count, noun = "element") {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function directElementChildren(element) {
  return Array.from(element.children);
}

function accessibleText(element) {
  const ariaLabel = normalizeText(element.getAttribute("aria-label"));
  if (ariaLabel) return ariaLabel;

  const labelledBy = (element.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => element.ownerDocument.getElementById(id))
    .filter(Boolean)
    .map((item) => normalizeText(item.textContent))
    .filter(Boolean)
    .join(" ");
  if (labelledBy) return normalizeText(labelledBy);

  const text = normalizeText(element.textContent);
  if (text) return text;

  return normalizeText(
    Array.from(element.querySelectorAll("img[alt]"))
      .map((image) => image.getAttribute("alt"))
      .filter(Boolean)
      .join(" ")
  );
}

function labelForControl(doc, control) {
  if (control.id) {
    const explicit = Array.from(doc.querySelectorAll("label[for]")).find(
      (label) => label.getAttribute("for") === control.id
    );
    if (explicit && normalizeText(explicit.textContent)) return explicit;
  }

  const wrapping = control.closest("label");
  if (wrapping && normalizeText(wrapping.textContent)) return wrapping;

  if (normalizeText(control.getAttribute("aria-label"))) return control;

  const labelledBy = (control.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .filter(Boolean);
  if (labelledBy.some((id) => doc.getElementById(id))) return control;

  return null;
}

function isLabelableControl(control) {
  const tag = control.tagName.toLowerCase();
  if (tag === "select" || tag === "textarea") return true;
  if (tag !== "input") return false;
  const type = (control.getAttribute("type") ?? "text").toLowerCase();
  return !["hidden", "submit", "button", "reset", "image"].includes(type);
}

const checks = {
  "doc.doctype": ({ doc }) => {
    const doctype = doc.doctype;
    const passed = Boolean(doctype && doctype.name.toLowerCase() === "html");
    return {
      passed,
      detail: passed ? "doctype html" : "missing <!DOCTYPE html>",
    };
  },

  "doc.lang": ({ doc }, params) => {
    const value = doc.documentElement.getAttribute("lang");
    let matches = Boolean(value);
    if (matches && params.pattern) {
      try {
        matches = new RegExp(params.pattern).test(value);
      } catch {
        matches = false;
      }
    }
    return {
      passed: matches,
      detail: value ? `lang="${value}"` : "missing lang",
    };
  },

  "doc.title": ({ doc }, params) => {
    const title = normalizeText(doc.title);
    const min = params.minLength ?? 1;
    const max = params.maxLength ?? Number.POSITIVE_INFINITY;
    return {
      passed: title.length >= min && title.length <= max,
      detail: title ? `title: "${title}"` : "empty title",
    };
  },

  "doc.charset": ({ doc }, params = {}) => {
    const expected = String(params.value ?? "utf-8").toLowerCase();
    const metas = queryAll(doc, "meta[charset]");
    if (!metas.length) return { passed: false, detail: "no meta[charset]" };
    const values = metas.map((meta) => (meta.getAttribute("charset") ?? "").toLowerCase());
    const matches = expected
      ? values.filter((value) => value === expected)
      : values.filter(Boolean);
    return {
      passed: matches.length > 0,
      detail: matches.length
        ? `charset=${matches[0]}`
        : `charset values: ${values.join(", ") || "empty"}`,
    };
  },

  "doc.viewport": ({ doc }, params = {}) => {
    const metas = queryAll(doc, "meta");
    const viewport = metas.find(
      (meta) => (meta.getAttribute("name") ?? "").toLowerCase() === "viewport"
    );
    if (!viewport) return { passed: false, detail: "no viewport meta" };
    const content = normalizeText(viewport.getAttribute("content")).toLowerCase();
    const required = String(params.contains ?? "width=device-width").toLowerCase();
    return {
      passed: content.includes(required),
      detail: content ? `viewport: ${content}` : "empty viewport meta",
    };
  },

  "element.exists": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    return {
      passed: matches.length >= (params.min ?? 1),
      detail: countLabel(matches.length, "match") + ` for ${params.selector}`,
    };
  },

  "element.absent": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    return {
      passed: matches.length === 0,
      detail:
        matches.length === 0
          ? "no matching elements"
          : `found ${matches.length}: ${matches.map((el) => el.tagName.toLowerCase()).join(", ")}`,
    };
  },

  "element.count": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    const min = params.min ?? 0;
    const max = params.max ?? Number.POSITIVE_INFINITY;
    return {
      passed: matches.length >= min && matches.length <= max,
      detail: `${matches.length} matches for ${params.selector} (expected ${min}–${
        Number.isFinite(max) ? max : "∞"
      })`,
    };
  },

  "element.attr": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    if (matches.length === 0) {
      return { passed: false, detail: `no matches for ${params.selector}` };
    }

    let pattern = null;
    if (params.pattern) {
      pattern = new RegExp(params.pattern, params.ignoreCase ? "i" : "");
    }

    const accepted = matches.filter((element) => {
      const value = element.getAttribute(params.name);
      if (value === null) return false;
      if (params.equals !== undefined) {
        const left = params.ignoreCase ? value.toLowerCase() : value;
        const right = params.ignoreCase ? String(params.equals).toLowerCase() : String(params.equals);
        if (left !== right) return false;
      }
      if (pattern && !pattern.test(value.trim())) return false;
      return true;
    });

    const min = params.minCount ?? 1;
    return {
      passed: accepted.length >= min,
      detail: `${accepted.length}/${matches.length} matching ${params.selector} elements have ${params.name}`,
    };
  },

  "attribute.absent": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector ?? "*").filter(
      (element) => element.hasAttribute(params.name)
    );
    return {
      passed: matches.length === 0,
      detail:
        matches.length === 0
          ? `no ${params.name} attributes`
          : `found ${params.name} on: ${matches
              .map((element) => element.tagName.toLowerCase())
              .join(", ")}`,
    };
  },

  "element.text": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    if (matches.length === 0) {
      return { passed: false, detail: `no matches for ${params.selector}` };
    }

    const minLength = params.minLength ?? 1;
    const contains = params.contains ? normalizeText(params.contains).toLowerCase() : null;

    const accepted = matches.filter((element) => {
      const text = normalizeText(element.textContent);
      if (text.length < minLength) return false;
      if (contains && !text.toLowerCase().includes(contains)) return false;
      return true;
    });

    return {
      passed: accepted.length > 0,
      detail: `${accepted.length}/${matches.length} matching ${params.selector} elements meet the text requirement`,
    };
  },

  "element.child": ({ doc }, params) => {
    const parents = queryAll(doc, params.selector);
    if (parents.length === 0) {
      return { passed: false, detail: `no matches for ${params.selector}` };
    }
    const minCount = params.minCount ?? 1;
    const accepted = parents.filter(
      (parent) =>
        Array.from(parent.children).filter((child) =>
          child.matches(params.childSelector)
        ).length >= minCount
    );
    return {
      passed: accepted.length === parents.length,
      detail: `${accepted.length}/${parents.length} matching ${params.selector} elements have direct ${params.childSelector} children`,
    };
  },

  "element.parent": ({ doc }, params) => {
    const matches = queryAll(doc, params.selector);
    if (matches.length === 0) {
      return { passed: false, detail: `no matches for ${params.selector}` };
    }
    const accepted = matches.filter((element) => {
      let current = element.parentElement;
      while (current && !current.matches(params.parentSelector)) {
        current = current.parentElement;
      }
      return Boolean(current);
    });
    return {
      passed: accepted.length === matches.length,
      detail: `${accepted.length}/${matches.length} matching ${params.selector} elements have a ${params.parentSelector} ancestor`,
    };
  },

  "element.order": ({ doc }, params) => {
    const before = doc.querySelector(params.before);
    const after = doc.querySelector(params.after);
    if (!before || !after) {
      return {
        passed: false,
        detail: !before ? `no match for ${params.before}` : `no match for ${params.after}`,
      };
    }
    const relation = before.compareDocumentPosition(after);
    return {
      passed: before !== after && Boolean(relation & 4),
      detail: `${params.before} ${before !== after && relation & 4 ? "precedes" : "does not precede"} ${params.after}`,
    };
  },

  "element.uniqueIds": ({ doc }) => {
    const seen = new Map();
    for (const element of doc.querySelectorAll("[id]")) {
      const id = element.getAttribute("id");
      if (!id) continue;
      seen.set(id, (seen.get(id) ?? 0) + 1);
    }
    const duplicates = [...seen.entries()].filter(([, count]) => count > 1);
    return {
      passed: duplicates.length === 0,
      detail:
        duplicates.length === 0
          ? "all ids are unique"
          : `duplicated: ${duplicates.map(([id, count]) => `${id} (${count})`).join(", ")}`,
    };
  },

  "image.alt": ({ doc }) => {
    const images = Array.from(doc.querySelectorAll("img"));
    if (images.length === 0) {
      return { passed: false, detail: "no <img> elements" };
    }
    const missing = images.filter((img) => img.getAttribute("alt") === null);
    const empty = images.filter((img) => img.getAttribute("alt") === "");
    return {
      passed: missing.length === 0,
      detail:
        missing.length === 0
          ? `all images have alt (${empty.length} empty)`
          : `${missing.length} image(s) without alt`,
    };
  },

  "list.structure": ({ doc }, params = {}) => {
    const lists = queryAll(doc, params.selector ?? "ul,ol");
    if (lists.length === 0) return { passed: false, detail: "no list elements" };
    const minItems = params.minCount ?? 1;
    const failures = [];
    for (const list of lists) {
      const children = directElementChildren(list);
      const items = children.filter((child) => child.tagName.toLowerCase() === "li");
      const invalid = children.filter(
        (child) => !["li", "script", "template"].includes(child.tagName.toLowerCase())
      );
      if (items.length < minItems || invalid.length) {
        failures.push(
          `${list.tagName.toLowerCase()} (${items.length} li${
            invalid.length ? `, invalid: ${invalid.map((child) => child.tagName.toLowerCase()).join(", ")}` : ""
          })`
        );
      }
    }
    return {
      passed: failures.length === 0,
      detail: failures.length
        ? `list structure issues: ${failures.join("; ")}`
        : `${lists.length} list(s) contain direct li children`,
    };
  },

  "table.headers": ({ doc }, params = {}) => {
    const tables = queryAll(doc, "table");
    if (tables.length === 0) return { passed: false, detail: "no tables" };
    const failures = [];
    for (const table of tables) {
      const headers = Array.from(table.querySelectorAll("th"));
      const empty = headers.filter((header) => !normalizeText(header.textContent));
      const missingScope =
        params.requireScope === true
          ? headers.filter((header) => !header.hasAttribute("scope"))
          : [];
      if (!headers.length || empty.length || missingScope.length) {
        failures.push(
          `${headers.length} th${empty.length ? `, ${empty.length} empty` : ""}${
            missingScope.length ? `, ${missingScope.length} without scope` : ""
          }`
        );
      }
    }
    return {
      passed: failures.length === 0,
      detail: failures.length
        ? `table header issues: ${failures.join("; ")}`
        : `${tables.length} table(s) have non-empty th cells`,
    };
  },

  "a11y.headingOrder": ({ doc }) => {
    const headings = queryAll(doc, "h1,h2,h3,h4,h5,h6");
    if (headings.length === 0) return { passed: true, detail: "no headings" };
    const levels = headings.map((heading) => Number(heading.tagName.slice(1)));
    const skipped = [];
    for (let index = 1; index < levels.length; index += 1) {
      if (levels[index] > levels[index - 1] + 1) {
        skipped.push(`h${levels[index - 1]} → h${levels[index]}`);
      }
    }
    return {
      passed: skipped.length === 0,
      detail: skipped.length
        ? `skipped heading levels: ${skipped.join(", ")}`
        : levels.map((level) => `h${level}`).join(" → "),
    };
  },

  "a11y.linkText": ({ doc }) => {
    const links = Array.from(doc.querySelectorAll("a[href]"));
    if (links.length === 0) return { passed: false, detail: "no links" };
    const empty = links.filter((link) => !accessibleText(link));
    return {
      passed: empty.length === 0,
      detail: empty.length
        ? `${empty.length}/${links.length} links have no accessible text`
        : `all ${links.length} link(s) have accessible text`,
    };
  },

  "a11y.formLabel": ({ doc }) => {
    const controls = Array.from(
      doc.querySelectorAll("input, select, textarea")
    ).filter(isLabelableControl);
    if (controls.length === 0) {
      return { passed: false, detail: "no labelable form controls" };
    }
    const missing = controls.filter((control) => !labelForControl(doc, control));
    return {
      passed: missing.length === 0,
      detail: missing.length
        ? `${missing.length}/${controls.length} controls have no label`
        : `all ${controls.length} control(s) have a label`,
    };
  },

  "source.tagBalance": ({ source }) => {
    const result = analyzeTagBalance(source);
    return {
      passed: result.balanced,
      detail: result.balanced
        ? "tags look balanced"
        : result.errors
            .map((error) =>
              error.type === "unclosed"
                ? `unclosed <${error.name}>`
                : error.type === "unexpected-close"
                  ? `unexpected </${error.name}>`
                  : `mismatched </${error.name}>`
            )
            .join("; "),
    };
  },
};

export const checkTypes = Object.freeze(Object.keys(checks));

const selectorChecks = new Set([
  "element.exists",
  "element.absent",
  "element.count",
  "element.attr",
  "element.text",
  "element.child",
  "element.parent",
]);

/**
 * Validate a declarative check for authoring tooling. Returns a list of
 * human-readable issues; an empty list means the shape is recognized and the
 * parameters that the runtime needs are present.
 */
export function validateCheckDefinition(check) {
  if (!check || typeof check !== "object" || typeof check.type !== "string") {
    return ["check must be an object with a type"];
  }
  if (!Object.hasOwn(checks, check.type)) {
    return [`unknown check type "${check.type}"`];
  }

  const issues = [];
  if (selectorChecks.has(check.type) && !isNonEmptyString(check.selector)) {
    issues.push(`${check.type} needs a non-empty selector`);
  }
  if (check.type === "element.attr" && !isNonEmptyString(check.name)) {
    issues.push("element.attr needs a non-empty name");
  }
  if (check.type === "attribute.absent" && !isNonEmptyString(check.name)) {
    issues.push("attribute.absent needs a non-empty name");
  }
  if (check.type === "element.child" && !isNonEmptyString(check.childSelector)) {
    issues.push("element.child needs a childSelector");
  }
  if (check.type === "element.parent" && !isNonEmptyString(check.parentSelector)) {
    issues.push("element.parent needs a parentSelector");
  }
  if (check.type === "element.order") {
    if (!isNonEmptyString(check.before)) issues.push("element.order needs before");
    if (!isNonEmptyString(check.after)) issues.push("element.order needs after");
  }
  if (check.type === "element.count") {
    if (check.min !== undefined && !Number.isFinite(check.min)) issues.push("element.count min must be finite");
    if (check.max !== undefined && !Number.isFinite(check.max)) issues.push("element.count max must be finite");
    if (Number.isFinite(check.min) && Number.isFinite(check.max) && check.min > check.max) {
      issues.push("element.count min cannot exceed max");
    }
  }
  if (check.type === "element.text") {
    if (check.minLength !== undefined && (!Number.isFinite(check.minLength) || check.minLength < 0)) {
      issues.push("element.text minLength must be a non-negative number");
    }
    if (check.contains !== undefined && !isNonEmptyString(check.contains)) {
      issues.push("element.text contains must be a non-empty string");
    }
  }
  if (check.type === "doc.title") {
    if (check.minLength !== undefined && (!Number.isFinite(check.minLength) || check.minLength < 0)) {
      issues.push("doc.title minLength must be a non-negative number");
    }
    if (check.maxLength !== undefined && (!Number.isFinite(check.maxLength) || check.maxLength < 0)) {
      issues.push("doc.title maxLength must be a non-negative number");
    }
  }
  if ((check.type === "element.attr" || check.type === "doc.lang") && check.pattern !== undefined) {
    if (typeof check.pattern !== "string") {
      issues.push("pattern must be a string");
    } else {
      try {
        new RegExp(check.pattern);
      } catch {
        issues.push("pattern is not a valid regular expression");
      }
    }
  }
  if (check.type === "doc.charset" && check.value !== undefined && !isNonEmptyString(check.value)) {
    issues.push("doc.charset value must be a non-empty string");
  }
  if (check.type === "doc.viewport" && check.contains !== undefined && !isNonEmptyString(check.contains)) {
    issues.push("doc.viewport contains must be a non-empty string");
  }
  if (check.type === "list.structure" && check.selector !== undefined && !isNonEmptyString(check.selector)) {
    issues.push("list.structure selector must be a non-empty string");
  }
  if (check.type === "table.headers" && check.requireScope !== undefined && typeof check.requireScope !== "boolean") {
    issues.push("table.headers requireScope must be a boolean");
  }

  return issues;
}

export function isKnownCheck(type) {
  return Object.hasOwn(checks, type);
}

export function runCheck(check, context) {
  const handler = checks[check.type];
  if (!handler) {
    throw new Error(`Unknown check type: ${check.type}`);
  }
  return handler(context, check);
}

export { checks };
