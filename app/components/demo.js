import { h } from "../core/dom.js";
import { buildSandboxedDocument } from "../simulator/sandbox.js";

export function createDemoFrame({ html, label }) {
  const iframe = h("iframe", {
    title: label,
    sandbox: "",
    referrerpolicy: "no-referrer",
  });
  iframe.setAttribute("sandbox", "");
  iframe.srcdoc = buildSandboxedDocument(html);
  return iframe;
}
