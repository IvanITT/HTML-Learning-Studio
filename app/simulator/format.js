/**
 * Conservative HTML formatter.
 *
 * It only re-indents lines that start with a block-level tag, and it leaves raw
 * text elements (pre, textarea, script, style), text lines, and inline-tag lines
 * untouched. This is intentionally "basic formatting", not a full formatter.
 */

const BLOCK = new Set([
  "html",
  "head",
  "body",
  "header",
  "footer",
  "main",
  "nav",
  "aside",
  "section",
  "article",
  "div",
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "dl",
  "dt",
  "dd",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "td",
  "th",
  "caption",
  "colgroup",
  "meta",
  "link",
  "title",
  "base",
  "form",
  "fieldset",
  "legend",
  "details",
  "summary",
  "figure",
  "figcaption",
  "blockquote",
  "address",
  "hr",
  "menu",
  "dialog",
  "template",
  "pre",
  "textarea",
  "script",
  "style",
]);

const RAW = new Set(["pre", "textarea", "script", "style"]);

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function scanTags(line) {
  const clean = line.replace(/<!--[\s\S]*?-->/g, "");
  const tags = [];
  const regex = /<(\/?)([a-zA-Z][\w:-]*)([^>]*)>/g;
  let match;
  while ((match = regex.exec(clean))) {
    const closing = match[1] === "/";
    const name = match[2].toLowerCase();
    const rest = match[3] ?? "";
    const selfClosing = /\/\s*$/.test(rest);
    tags.push({ closing, name, selfClosing });
  }
  return tags;
}

export function formatHTML(source) {
  const input = String(source ?? "").replace(/\r\n?/g, "\n");
  const lines = input.split("\n");
  const output = [];
  let depth = 0;
  let rawTag = null;

  for (const originalLine of lines) {
    if (rawTag) {
      output.push(originalLine);
      if (new RegExp(`</${rawTag}\\b`, "i").test(originalLine)) {
        depth = Math.max(0, depth - 1);
        rawTag = null;
      }
      continue;
    }

    const trimmed = originalLine.trim();
    if (!trimmed) {
      output.push("");
      continue;
    }

    const firstMatch = /^<\s*(\/?)\s*([a-zA-Z][\w:-]*)/.exec(trimmed);
    const firstTag = firstMatch?.[2]?.toLowerCase() ?? null;
    const firstClose = firstMatch?.[1] === "/";
    const startsWithMarkup = Boolean(firstMatch) || /^<!/.test(trimmed);
    const blockLine = firstTag ? BLOCK.has(firstTag) : false;

    if (!startsWithMarkup || !blockLine) {
      // Preserve inline/text lines exactly; the formatter only re-indents lines
      // that begin with a block-level tag.
      output.push(originalLine.replace(/[ \t]+$/, ""));
      if (firstTag) {
        for (const tag of scanTags(trimmed)) {
          if (!BLOCK.has(tag.name) || VOID.has(tag.name) || tag.selfClosing) continue;
          depth = Math.max(0, depth + (tag.closing ? -1 : 1));
        }
      }
      continue;
    }

    const indentDepth = firstClose ? Math.max(0, depth - 1) : depth;
    output.push(`${"  ".repeat(indentDepth)}${trimmed.replace(/[ \t]+$/, "")}`);

    let opensRaw = false;
    for (const tag of scanTags(trimmed)) {
      if (!BLOCK.has(tag.name) || VOID.has(tag.name) || tag.selfClosing) continue;
      if (tag.closing) {
        depth = Math.max(0, depth - 1);
      } else {
        depth += 1;
        if (RAW.has(tag.name)) opensRaw = true;
      }
    }

    if (opensRaw) {
      // If the raw element opened and closed on this same line, do not enter raw
      // mode. Check the last opening raw tag against the rest of the line.
      const lastOpen = [...trimmed.matchAll(new RegExp(`<(${[...RAW].join("|")})\\b`, "gi"))].pop();
      if (lastOpen) {
        const after = trimmed.slice(lastOpen.index + lastOpen[0].length);
        if (!new RegExp(`</${lastOpen[1]}\\b`, "i").test(after)) {
          rawTag = lastOpen[1].toLowerCase();
        }
      }
    }
  }

  return output.join("\n");
}
