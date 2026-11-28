/**
 * Sandboxed preview.
 *
 * The learner document is normalized with DOMParser, stripped of scripts and
 * automatic navigation, and rendered with `sandbox=""` plus a strict CSP. It has
 * no same-origin access, no scripts, no network, no forms, and no storage.
 */

import { h } from "../core/dom.js";
import { buildSandboxedDocument } from "./sandbox.js";
export function createPreview({ label, title = "Vista previa" }) {
  const iframe = h("iframe", {
    class: "preview-frame",
    title: label,
    sandbox: "",
    referrerpolicy: "no-referrer",
  });
  iframe.setAttribute("sandbox", "");

  const statusDot = h("span", { class: "dot" });
  const statusText = h("span", { text: "" });
  const status = h("span", { class: "preview-status" }, statusDot, statusText);

  const address = h(
    "div",
    { class: "preview-address" },
    h("span", { class: "lock", "aria-hidden": "true", text: "◍" }),
    h("span", { text: title })
  );

  const frameWrap = h("div", { class: "preview-frame-wrap" }, address, iframe);

  function render(code) {
    iframe.srcdoc = buildSandboxedDocument(code);
    const now = new Date();
    statusText.textContent = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return { element: frameWrap, iframe, render, status };
}
