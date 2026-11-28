/**
 * Lightweight HTML syntax highlighter.
 *
 * It is a lexical scanner, not a parser: comments, doctype, tags, attributes,
 * values, and entities are colored. Every piece of source is escaped before any
 * span is added, so its output is safe to assign to innerHTML.
 */

import { escapeHtml } from "../core/dom.js";

const TAG_START = /[a-zA-Z!/]/;

function span(kind, text) {
  return `<span class="tok-${kind}">${escapeHtml(text)}</span>`;
}

function highlightText(text) {
  return text
    .split(/(&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]+);)/g)
    .map((part, index) =>
      index % 2 === 1 ? span("entity", part) : escapeHtml(part)
    )
    .join("");
}

function findTagEnd(source, start) {
  let quote = null;
  for (let i = start + 1; i < source.length; i += 1) {
    const char = source[i];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return i;
    }
  }
  return -1;
}

function highlightTag(tag) {
  if (/^<![^-]/i.test(tag) || /^<![^>]*doctype/i.test(tag)) {
    return `<span class="tok-meta">${escapeHtml(tag)}</span>`;
  }

  let out = span("punct", "<");
  let index = 1;

  if (tag[index] === "/") {
    out += span("punct", "/");
    index += 1;
  }

  const nameMatch = /^[a-zA-Z][a-zA-Z0-9:-]*/.exec(tag.slice(index));
  if (!nameMatch) {
    return escapeHtml(tag);
  }
  out += span("tag", nameMatch[0]);
  index += nameMatch[0].length;

  while (index < tag.length) {
    const rest = tag.slice(index);
    const char = tag[index];

    if (char === ">") {
      out += span("punct", ">");
      index += 1;
      continue;
    }

    if (char === "/" && tag[index + 1] === ">") {
      out += span("punct", "/>");
      index += 2;
      continue;
    }

    if (/\s/.test(char)) {
      const ws = /^\s+/.exec(rest)[0];
      out += escapeHtml(ws);
      index += ws.length;
      continue;
    }

    if (char === "=") {
      out += span("punct", "=");
      index += 1;
      continue;
    }

    const attrMatch = /^[^\s=/>]+/.exec(rest);
    if (attrMatch) {
      out += span("attr", attrMatch[0]);
      index += attrMatch[0].length;
      continue;
    }

    if (char === '"' || char === "'") {
      let end = index + 1;
      while (end < tag.length && tag[end] !== char) end += 1;
      const value = tag.slice(index, Math.min(end + 1, tag.length));
      out += span("string", value);
      index = Math.min(end + 1, tag.length);
      continue;
    }

    out += escapeHtml(char);
    index += 1;
  }

  return out;
}

export function highlightHTML(source) {
  const text = String(source ?? "");
  let out = "";
  let index = 0;

  while (index < text.length) {
    if (text.startsWith("<!--", index)) {
      const end = text.indexOf("-->", index + 4);
      const stop = end === -1 ? text.length : end + 3;
      out += span("comment", text.slice(index, stop));
      index = stop;
      continue;
    }

    if (text[index] === "<" && TAG_START.test(text[index + 1] ?? "")) {
      const end = findTagEnd(text, index);
      if (end === -1) {
        out += highlightText(text.slice(index));
        break;
      }
      out += highlightTag(text.slice(index, end + 1));
      index = end + 1;
      continue;
    }

    const next = text.indexOf("<", index);
    const stop = next === -1 ? text.length : next;
    out += highlightText(text.slice(index, stop));
    index = stop;
  }

  // A trailing newline keeps the highlight layer's height in sync with the
  // textarea when the document ends with a line break.
  return `${out}\n`;
}
