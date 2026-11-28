/**
 * Native <dialog> wrapper with promise-based actions and focus restoration.
 */

import { h } from "../core/dom.js";

let dialogCounter = 0;

export function openDialog({
  title,
  body = null,
  actions = [],
  size = "md",
  className = "",
}) {
  dialogCounter += 1;
  const titleId = `dialog-title-${dialogCounter}`;
  const previousFocus = document.activeElement;

  const dialog = h(
    "dialog",
    {
      class: `dialog ${size === "lg" ? "dialog-lg" : ""} ${className}`.trim(),
      "aria-labelledby": titleId,
    },
    h(
      "div",
      { class: "dialog-body" },
      h("h2", { class: "dialog-title", id: titleId, text: title }),
      body
    ),
    h("div", { class: "dialog-actions" })
  );

  const actionBar = dialog.querySelector(".dialog-actions");
  let resolved = false;
  let resolve;

  const close = (value) => {
    if (resolved) return;
    resolved = true;
    dialog.close();
    dialog.remove();
    resolve(value);
    if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) {
      previousFocus.focus({ preventScroll: true });
    }
  };

  const promise = new Promise((res) => {
    resolve = res;
  });

  for (const action of actions) {
    const button = h("button", {
      class: `btn ${
        action.variant === "danger"
          ? "btn-danger"
          : action.variant === "primary"
            ? "btn-primary"
            : action.variant === "ghost"
              ? "btn-ghost"
              : "btn-secondary"
      }`,
      type: "button",
      text: action.label,
      on: { click: () => close(action.value ?? action.label) },
    });
    if (action.autofocus) button.autofocus = true;
    actionBar.appendChild(button);
  }

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    close("cancel");
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close("cancel");
  });

  document.body.appendChild(dialog);
  dialog.showModal();

  const initial = dialog.querySelector("[autofocus]");
  initial?.focus();

  return promise;
}
