/**
 * Exercise evaluation.
 *
 * Student HTML is parsed into an inert document: no scripts run, no resources
 * load. Checks are declarative and return localized feedback assembled here.
 */

import { pick } from "../i18n/i18n.js";
import { runCheck } from "./checks.js";

function localized(field, lang) {
  return pick(field, lang);
}

export function evaluate(code, exercise, lang = "es") {
  const source = String(code ?? "");
  let doc = null;
  let parseError = null;

  try {
    doc = new DOMParser().parseFromString(source, "text/html");
  } catch (error) {
    parseError = error;
  }

  const results = exercise.requirements.map((requirement) => {
    let outcome;
    try {
      if (!doc || parseError) {
        throw parseError ?? new Error("Document could not be parsed");
      }
      outcome = runCheck(requirement.check, { doc, source });
    } catch (error) {
      outcome = {
        passed: false,
        detail: `Check error: ${error.message}`,
      };
    }

    return {
      id: requirement.id,
      required: requirement.required !== false,
      passed: Boolean(outcome.passed),
      detail: outcome.detail ?? "",
      label: localized(requirement.label, lang),
      message: localized(requirement.message, lang),
      why: localized(requirement.why, lang),
      hint: requirement.hint ? localized(requirement.hint, lang) : "",
    };
  });

  const requiredResults = results.filter((result) => result.required);
  const advisoryResults = results.filter((result) => !result.required);
  const passedRequired = requiredResults.filter((result) => result.passed).length;
  const score = requiredResults.length ? passedRequired / requiredResults.length : 0;
  const firstFailure = requiredResults.find((result) => !result.passed);
  const nextSteps = requiredResults
    .filter((result) => !result.passed)
    .slice(0, 3)
    .map((result) => ({
      id: result.id,
      label: result.label,
      hint: result.hint,
    }));

  return {
    score,
    completed: requiredResults.length > 0 && passedRequired === requiredResults.length,
    results,
    requiredResults,
    advisoryResults,
    counts: {
      requiredTotal: requiredResults.length,
      requiredPassed: passedRequired,
      advisoryTotal: advisoryResults.length,
      advisoryPassed: advisoryResults.filter((result) => result.passed).length,
    },
    nextSteps,
    nextHint: firstFailure?.hint ?? "",
    checkedAt: Date.now(),
  };
}

export function summarize(result) {
  return {
    score: Math.round(result.score * 100),
    completed: result.completed,
    passed: result.counts.requiredPassed,
    total: result.counts.requiredTotal,
  };
}
