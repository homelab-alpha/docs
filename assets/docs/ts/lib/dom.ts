// Small DOM helpers shared by the scripts of the site.

// An element that the template always renders. A missing one is a bug in the
// template, so it stops the script with a clear message.
export function required<T extends Element = HTMLElement>(parent: ParentNode, selector: string): T {
  const element = parent.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing element: ${selector}`);
  }
  return element;
}

// Replace the children of an element. Element.replaceChildren is Safari 14+;
// append is older.
export function setChildren(element: Element, ...children: (Node | string)[]): void {
  element.textContent = "";
  element.append(...children);
}

// The texts of a tool: the JSON in its data-i18n attribute.
export function texts(root: HTMLElement): Record<string, string> {
  return JSON.parse(root.dataset["i18n"] ?? "{}") as Record<string, string>;
}

// A copy button: copies the text that text() returns and says "Copied" for two
// seconds in its status element (screen readers hear it). Without the
// Clipboard API the button is hidden.
export function copyButton(button: HTMLElement, text: () => string, labels: { copied: string; failed: string }): void {
  if (!navigator.clipboard) {
    button.hidden = true;
    return;
  }
  const status = button.querySelector(".code-copy-status");
  let timer: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text());
      button.classList.add("is-copied");
      if (status) status.textContent = labels.copied;
    } catch {
      if (status) status.textContent = labels.failed;
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove("is-copied");
      if (status) status.textContent = "";
    }, 2000);
  });
}
