// Copy buttons of the code blocks (layouts/docs/_markup/render-codeblock.html).
// The button copies the text of the code, without line numbers, and says
// "Copied" for two seconds; screen readers hear it through the status element.
import { copyButton } from "../lib/dom.ts";

document.querySelectorAll<HTMLElement>(".code-block .code-copy").forEach((button) => {
  copyButton(
    button,
    () => {
      const block = button.closest(".code-block");
      // The code without line numbers. Chroma puts them in .ln (inline) or in
      // the first table column (.lnt).
      const code = block?.querySelector(".lntd:last-child code") ?? block?.querySelector("pre code");
      if (!code) return "";
      const copy = code.cloneNode(true) as Element;
      copy.querySelectorAll(".ln, .lnt").forEach((number) => number.remove());
      return (copy.textContent ?? "").replace(/\n$/, "");
    },
    { copied: button.dataset["copied"] ?? "Copied", failed: button.dataset["failed"] ?? "Copy failed" },
  );
});
