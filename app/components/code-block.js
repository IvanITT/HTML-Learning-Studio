import { h, icon } from "../core/dom.js";
import { highlightHTML } from "../simulator/highlight.js";

export function createCodeBlock({
  code,
  filename = "index.html",
  language = "HTML",
  copyLabel = "Copy",
  copiedLabel = "Copied",
  showHead = true,
  className = "",
}) {
  const codeElement = h("code");
  codeElement.innerHTML = highlightHTML(code);

  let copyButton = null;
  if (showHead) {
    copyButton = h(
      "button",
      {
        class: "code-copy",
        type: "button",
        "aria-label": copyLabel,
        title: copyLabel,
      },
      icon("copy"),
      h("span", { text: copyLabel })
    );

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code);
        copyButton.querySelector("span").textContent = copiedLabel;
        copyButton.querySelector("use").setAttribute("href", "assets/icons/sprite.svg#i-check");
        window.setTimeout(() => {
          copyButton.querySelector("span").textContent = copyLabel;
          copyButton.querySelector("use").setAttribute("href", "assets/icons/sprite.svg#i-copy");
        }, 1600);
      } catch {
        // Clipboard can be blocked; the code is still selectable.
      }
    });
  }

  return h(
    "div",
    { class: `code-block ${className}`.trim() },
    showHead
      ? h(
          "div",
          { class: "code-head" },
          h(
            "span",
            { class: "code-dots", "aria-hidden": "true" },
            h("span"),
            h("span"),
            h("span")
          ),
          h("span", { class: "code-filename", text: filename }),
          h("span", { class: "hint-text", text: language }),
          copyButton
        )
      : null,
    h("pre", null, codeElement)
  );
}
