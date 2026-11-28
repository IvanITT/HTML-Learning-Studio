/**
 * Browser test harness for the evaluator and sandbox.
 * Run by opening /tests/browser/index.html through the local server.
 */

import { evaluate } from "../../app/evaluator/evaluator.js";
import { checkTypes, runCheck } from "../../app/evaluator/checks.js";
import { buildSandboxedDocument, SANDBOX_CSP } from "../../app/simulator/sandbox.js";
import { CHECK_FIXTURES } from "./check-fixtures.js";

const rows = document.getElementById("rows");
const summary = document.getElementById("summary");
const jsonOutput = document.getElementById("json");

const results = [];

function record(name, passed, detail = "") {
  results.push({ name, passed, detail });
  const tr = document.createElement("tr");
  const nameCell = document.createElement("td");
  nameCell.textContent = name;
  const resultCell = document.createElement("td");
  resultCell.className = passed ? "pass" : "fail";
  resultCell.textContent = passed ? "PASS" : "FAIL";
  const detailCell = document.createElement("td");
  detailCell.textContent = detail;
  tr.append(nameCell, resultCell, detailCell);
  rows.append(tr);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const found = (result, id) => result.results.find((item) => item.id === id);

async function main() {
  const manifest = await (await fetch("../../content/manifest.json")).json();

  const lessons = [];
  const exercises = [];
  for (const file of manifest.course) {
    const data = await (await fetch(`../../content/${file}`)).json();
    lessons.push(...data.module.lessons);
  }
  for (const file of manifest.exercises) {
    const data = await (await fetch(`../../content/${file}`)).json();
    exercises.push(...data.exercises);
  }

  record("Content loaded", exercises.length > 0, `${exercises.length} exercise(s), ${lessons.length} lesson(s)`);

  for (const exercise of exercises) {
    const solution = evaluate(exercise.solution, exercise, "es");
    record(
      `${exercise.id}: reference solution passes 100%`,
      solution.completed && Math.round(solution.score * 100) === 100,
      `${solution.counts.requiredPassed}/${solution.counts.requiredTotal} required`
    );

    const starter = evaluate(exercise.starter, exercise, "es");
    record(
      `${exercise.id}: starter fails meaningful requirements`,
      !starter.completed && starter.counts.requiredPassed < starter.counts.requiredTotal,
      `${starter.counts.requiredPassed}/${starter.counts.requiredTotal} required passed`
    );

    const failedWithAdvice = starter.requiredResults.filter((item) => !item.passed);
    record(
      `${exercise.id}: failed feedback names requirement, reason, and next step`,
      failedWithAdvice.length > 0 &&
        failedWithAdvice.every(
          (item) => item.label && item.message && item.why && item.hint
        ),
      `${failedWithAdvice.length} failed requirement(s) checked`
    );

    const english = evaluate(exercise.solution, exercise, "en");
    record(
      `${exercise.id}: English feedback is localized`,
      english.completed &&
        english.results.every((item) => item.label && item.message && item.why && item.hint),
      `${english.results.length} localized result(s)`
    );

    const mutations = exercise.id !== "ex-m01-01" ? [] : [
      {
        id: "r1",
        name: "missing doctype fails r1",
        source: exercise.solution.replace(/<!DOCTYPE html>/i, ""),
      },
      {
        id: "r2",
        name: "missing lang fails r2",
        source: exercise.solution.replace(/\s+lang="[^"]*"/i, ""),
      },
      {
        id: "r3",
        name: "missing title fails r3",
        source: exercise.solution.replace(/<title>.*?<\/title>/i, ""),
      },
      {
        id: "r4",
        name: "wrong charset fails r4",
        source: exercise.solution.replace(/charset="utf-8"/i, 'charset="iso-8859-1"'),
      },
      {
        id: "r5",
        name: "extra h1 fails r5",
        source: exercise.solution.replace(/<\/body>/i, "<h1>Extra</h1></body>"),
      },
      {
        id: "r6",
        name: "empty h1 fails r6",
        source: exercise.solution.replace(/<h1>[^<]*<\/h1>/i, "<h1></h1>"),
      },
      {
        id: "r7",
        name: "short paragraph fails r7",
        source: exercise.solution.replace(/<p>.*?<\/p>/is, "<p>Short</p>"),
      },
      {
        id: "r8",
        name: "missing strong fails r8",
        source: exercise.solution.replace(/<strong>(.*?)<\/strong>/gi, "$1"),
      },
      {
        id: "r9",
        name: "missing em fails r9",
        source: exercise.solution.replace(/<em>(.*?)<\/em>/gi, "$1"),
      },
      {
        id: "r10",
        name: "obsolete font fails r10",
        source: exercise.solution.replace(/<\/body>/i, "<font>old</font></body>"),
      },
      {
        id: "r11",
        name: "duplicate ids fail r11 (advisory)",
        source: exercise.solution.replace(
          /<\/body>/i,
          '<div id="dup"></div><span id="dup"></span></body>'
        ),
      },
      {
        id: "r12",
        name: "unclosed div fails r12 (advisory)",
        source: exercise.solution.replace(/<\/body>/i, "<div></body>"),
      },
    ];

    for (const mutation of mutations) {
      const result = evaluate(mutation.source, exercise, "es");
      const target = found(result, mutation.id);
      record(`${exercise.id}: ${mutation.name}`, target && target.passed === false, target?.detail ?? "missing result");
    }
  }

  // Phase 9 challenges: every reference solution passes; every starter fails.
  const challengeManifest = await (await fetch("../../content/manifest.json")).json();
  const challenges = [];
  for (const file of challengeManifest.challenges ?? []) {
    const data = await (await fetch(`../../content/${file}`)).json();
    challenges.push(...(Array.isArray(data) ? data : data.challenges ?? []));
  }
  for (const challenge of challenges) {
    const starterFile = challenge.files.find((file) => file.name === "index.html");
    const solutionFile = challenge.solutionFiles.find((file) => file.name === "index.html");
    const starter = evaluate(starterFile?.content ?? "", challenge, "es");
    const solution = evaluate(solutionFile?.content ?? "", challenge, "es");
    record(
      `${challenge.id}: challenge solution passes 100%`,
      solution.completed && Math.round(solution.score * 100) === 100,
      `${solution.counts.requiredPassed}/${solution.counts.requiredTotal} required`
    );
    record(
      `${challenge.id}: challenge starter fails a requirement`,
      !starter.completed && starter.counts.requiredPassed < starter.counts.requiredTotal,
      `${starter.counts.requiredPassed}/${starter.counts.requiredTotal} required passed`
    );
  }

  // Every declarative check has a positive and a negative browser fixture.
  const fixtureTypes = new Set(CHECK_FIXTURES.map((fixture) => fixture.type));
  record(
    "Check catalog: every type has positive and negative fixtures",
    checkTypes.every((type) => fixtureTypes.has(type)),
    `${fixtureTypes.size}/${checkTypes.length} types covered`
  );

  for (const fixture of CHECK_FIXTURES) {
    const check = { type: fixture.type, ...(fixture.params ?? {}) };
    for (const [label, source, expected] of [
      ["positive", fixture.positive, true],
      ["negative", fixture.negative, false],
    ]) {
      const doc = new DOMParser().parseFromString(source, "text/html");
      let passed = false;
      let detail = "";
      try {
        const outcome = runCheck(check, { doc, source });
        passed = outcome.passed === expected;
        detail = outcome.detail;
      } catch (error) {
        detail = `check threw: ${error.message}`;
      }
      record(`Check catalog: ${fixture.type} ${label} fixture`, passed, detail);
    }
  }

  // Sandboxed iframe cannot run scripts or reach the parent.
  let escaped = false;
  let storageReached = false;
  window.__harnessSandboxEscaped = false;
  window.__harnessSandboxStorage = false;
  const frame = document.createElement("iframe");
  frame.id = "sandbox";
  frame.setAttribute("sandbox", "");
  frame.srcdoc = `<!DOCTYPE html><html><body>
    <script>
      try { parent.__harnessSandboxEscaped = true; } catch (error) {}
      try { top.__harnessSandboxEscaped = true; } catch (error) {}
      try { localStorage.setItem("harness", "1"); parent.__harnessSandboxStorage = true; } catch (error) {}
      try { indexedDB.open("harness"); parent.__harnessSandboxStorage = true; } catch (error) {}
      try { document.cookie = "harness=1"; } catch (error) {}
    <\/script>
  </body></html>`;
  document.body.append(frame);
  await delay(400);
  escaped = window.__harnessSandboxEscaped === true;
  storageReached = window.__harnessSandboxStorage === true;
  frame.remove();
  record(
    "Sandbox: scripts cannot reach parent, top, storage, or IndexedDB",
    !escaped && !storageReached,
    escaped || storageReached ? "ESCAPED" : "blocked"
  );

  // Builder strips active/navigation content and injects a strict CSP.
  const built = buildSandboxedDocument(`<!DOCTYPE html>
    <html><head><meta http-equiv="refresh" content="0;url=https://example.com">
    <base href="https://example.com"><title>x</title></head>
    <body><script>alert(1)<\/script><iframe src="https://example.com"></iframe>
    <object data="x"></object><embed src="x"><p onclick="alert(1)">Hello</p>
    <a href="javascript:alert(1)">bad</a>
    <img src="https://example.com/x.png" alt="x"></body></html>`);
  record(
    "Sandbox builder strips scripts, base, and meta refresh",
    !/<script/i.test(built) && !/<base href="https:/i.test(built) && !/http-equiv="refresh"/i.test(built),
    "active content removed"
  );
  record(
    "Sandbox builder strips frames, objects, handlers, and javascript URLs",
    !/<iframe/i.test(built) && !/<object/i.test(built) && !/<embed/i.test(built) &&
      !/onclick=/i.test(built) && !/javascript:/i.test(built),
    "embedded/active content removed"
  );
  record(
    "Sandbox builder injects a strict CSP",
    built.includes(SANDBOX_CSP) && built.includes("default-src 'none'"),
    SANDBOX_CSP.slice(0, 60) + "â€¦"
  );

  const passed = results.filter((item) => item.passed).length;
  const failed = results.length - passed;
  summary.replaceChildren();
  const ok = document.createElement("span");
  ok.className = `pill ${failed === 0 ? "ok" : "bad"}`;
  ok.textContent = `${passed} passed`;
  const bad = document.createElement("span");
  bad.className = `pill ${failed === 0 ? "ok" : "bad"}`;
  bad.textContent = `${failed} failed`;
  summary.append(ok, bad);

  const payload = { passed, failed, total: results.length, results };
  window.__HARNESS_RESULTS__ = payload;
  jsonOutput.textContent = JSON.stringify(payload, null, 2);
}

main().catch((error) => {
  record("Harness crashed", false, error.message);
  summary.replaceChildren();
  const pill = document.createElement("span");
  pill.className = "pill bad";
  pill.textContent = "Harness failed";
  summary.append(pill);
  jsonOutput.textContent = String(error.stack ?? error);
  window.__HARNESS_RESULTS__ = { passed: 0, failed: results.length + 1, total: results.length + 1, results, error: String(error) };
});
