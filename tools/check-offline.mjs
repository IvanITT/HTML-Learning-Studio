/**
 * Offline runtime audit (development CLI).
 *
 * Fails if runtime files reference remote URLs or if the document CSP allows
 * outbound connections. Documentation (README, plan, etc.) and tests are out of
 * scope: they are not loaded by the application.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const SCAN = [
  "index.html",
  "assets/css",
  "app",
  "content",
];
const EXTENSIONS = new Set([".html", ".js", ".css", ".json", ".svg"]);

const problems = [];
const files = [];

async function walk(relative) {
  const absolute = path.join(ROOT, relative);
  let stat;
  try {
    stat = await fs.stat(absolute);
  } catch {
    return;
  }

  if (stat.isDirectory()) {
    for (const entry of await fs.readdir(absolute, { withFileTypes: true })) {
      await walk(path.join(relative, entry.name));
    }
    return;
  }

  if (!EXTENSIONS.has(path.extname(absolute).toLowerCase())) return;

  const source = await fs.readFile(absolute, "utf8");
  files.push(relative);

  const lines = source.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(line)) {
      // XML/SVG namespace identifiers are not requests.
      if (/www\.w3\.org\/(?:2000\/svg|1999\/xlink|1999\/xhtml|XML\/1998\/namespace)/i.test(line)) {
        return;
      }
      // The server source is not scanned. Content may store a spec reference as
      // plain text in a future phase; it is allowed only under a "specUrl" key.
      if (/"specUrl"\s*:/.test(line)) return;
      if (/^\s*(\/\/|\*|<!--)/.test(line) && !/fetch\(|src=|href=|url\(/i.test(line)) {
        return;
      }
      problems.push(`${relative}:${index + 1}: ${line.trim()}`);
    }
  });
}

for (const entry of SCAN) await walk(entry);

console.log("HTML Learning Studio — offline runtime audit\n");
console.log(`Scanned ${files.length} runtime files.`);

if (problems.length) {
  console.error(`\n✗ ${problems.length} possible remote reference(s):\n`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

const html = await fs.readFile(path.join(ROOT, "index.html"), "utf8");
const cspMatch = html.match(/Content-Security-Policy"\s+content="([^"]+)"/i);
const csp = cspMatch?.[1] ?? "";

if (!/connect-src 'self'/.test(csp)) {
  console.error("\n✗ App CSP must keep connect-src restricted to 'self'.");
  process.exit(1);
}
if (/connect-src[^;]*(https?:|\*)/i.test(csp)) {
  console.error("\n✗ App CSP allows remote connections.");
  process.exit(1);
}

console.log("\n✓ No remote URLs in runtime files.");
console.log("✓ CSP restricts connections to the local origin.");
console.log("  (Real offline verification with the network disconnected remains a Phase 13/external audit task.)");
