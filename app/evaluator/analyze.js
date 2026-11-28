/**
 * Source-level helper: a tolerant tag-balance scan.
 *
 * This is deliberately advisory. HTML allows omitted end tags (p, li, td…), so a
 * strict stack would produce false alarms. It catches the common learner error
 * of leaving a non-optional element open, without pretending to be a parser.
 */

const VOID_ELEMENTS = new Set([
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

const OPTIONAL_END = new Set([
  "html",
  "head",
  "body",
  "p",
  "li",
  "dt",
  "dd",
  "tr",
  "td",
  "th",
  "thead",
  "tbody",
  "tfoot",
  "option",
  "optgroup",
  "colgroup",
  "rt",
  "rp",
]);

const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);

function readTag(source, start) {
  let i = start + 1;
  let quote = null;

  while (i < source.length) {
    const char = source[i];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      break;
    }
    i += 1;
  }

  return {
    text: source.slice(start, i + 1),
    end: i + 1,
  };
}

export function analyzeTagBalance(source) {
  const stack = [];
  const errors = [];
  let i = 0;

  while (i < source.length) {
    const lt = source.indexOf("<", i);
    if (lt === -1) break;

    if (source.startsWith("<!--", lt)) {
      const end = source.indexOf("-->", lt + 4);
      i = end === -1 ? source.length : end + 3;
      continue;
    }

    if (source.startsWith("<!", lt) || source.startsWith("<?", lt)) {
      const end = source.indexOf(">", lt + 2);
      i = end === -1 ? source.length : end + 1;
      continue;
    }

    if (source.startsWith("</", lt)) {
      const { text, end } = readTag(source, lt);
      const match = /^<\/\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(text);
      const name = match?.[1]?.toLowerCase();

      if (name) {
        let found = -1;
        for (let index = stack.length - 1; index >= 0; index -= 1) {
          if (stack[index] === name) {
            found = index;
            break;
          }
        }

        if (found === -1) {
          errors.push({ type: "unexpected-close", name });
        } else {
          const intervening = stack.slice(found + 1);
          if (intervening.some((tag) => !OPTIONAL_END.has(tag))) {
            errors.push({ type: "mismatched-close", name, open: intervening });
          }
          stack.length = found;
        }
      }

      i = end;
      continue;
    }

    if (source[lt + 1] && /[a-zA-Z]/.test(source[lt + 1])) {
      const { text, end } = readTag(source, lt);
      const match = /^<\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(text);
      const name = match?.[1]?.toLowerCase();

      if (name && !VOID_ELEMENTS.has(name)) {
        const selfClosing = /\/\s*>$/.test(text);
        if (!selfClosing) {
          stack.push(name);
          if (RAW_TEXT.has(name)) {
            const closeIndex = source.toLowerCase().indexOf(`</${name}`, end);
            i = closeIndex === -1 ? source.length : closeIndex;
            continue;
          }
        }
      }

      i = end;
      continue;
    }

    i = lt + 1;
  }

  for (const name of stack) {
    if (!OPTIONAL_END.has(name)) {
      errors.push({ type: "unclosed", name });
    }
  }

  return {
    balanced: errors.length === 0,
    errors,
    openTags: stack,
  };
}
