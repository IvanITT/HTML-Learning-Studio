/**
 * Sandbox document builder shared by the exercise preview and lesson demos.
 * The iframe must always be created with sandbox="" by the caller.
 */

export const SANDBOX_CSP = [
  "default-src 'none'",
  "script-src 'none'",
  "style-src 'unsafe-inline'",
  "img-src data: blob:",
  "media-src data: blob:",
  "font-src data:",
  "connect-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

export function buildSandboxedDocument(code) {
  // Strip <base> before parsing: an inert document with a base href can still
  // emit CSP base-uri violations in the parent document, and the tag is never
  // useful inside the sandbox.
  const source = String(code ?? "").replace(/<base\b[^>]*>/gi, "");
  const parsed = new DOMParser().parseFromString(source, "text/html");

  parsed
    .querySelectorAll(
      "script, meta[http-equiv='refresh' i], base, iframe, object, embed"
    )
    .forEach((node) => node.remove());

  for (const element of parsed.querySelectorAll("*")) {
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();
      if (name.startsWith("on") || value.startsWith("javascript:")) {
        element.removeAttribute(attribute.name);
      }
    }
  }

  const lang = parsed.documentElement.getAttribute("lang");
  const langAttribute = lang
    ? ` lang="${String(lang).replaceAll('"', "&quot;")}"`
    : "";

  const head = parsed.head ? parsed.head.innerHTML : "";
  const body = parsed.body ? parsed.body.innerHTML : "";

  return `<!DOCTYPE html>
<html${langAttribute}>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${SANDBOX_CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base target="_self">
${head}
</head>
<body>${body}</body>
</html>`;
}
