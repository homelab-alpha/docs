// Toolbar menus next to the theme menu (darkmode_switch.ts):
// - the reading menu (layouts/_partials/reading-menu.html);
// - the language menu (layouts/_partials/language-menu.html), when the site has
//   more than one language;
// - the pages menu (layouts/_partials/pages-menu.html): Docs, Tools, Links, and
//   E-reader.
// Each opens a panel under its button; Escape, a click outside, or moving the
// focus out of the menu closes it.
//
// The reading settings are saved in localStorage, and inline/darkmode_init.ts
// applies them before the first paint, as attributes on <html>:
// - "read-font": "legible" or "dyslexic" (data-read-font);
// - "read-size": "s", "l", or "xl" (data-read-size); absent is "m";
// - "read-spacing": "wide" (data-read-spacing);
// - "read-narrow": "on" (data-read-narrow);
// - "read-motion": "reduce" or "normal"; absent follows the system setting
//   (prefers-reduced-motion). data-read-motion="reduce" when motion is reduced.
//
// The code options are in the reading menu too, and the options button of each
// code block (layouts/_partials/docs/code-block.html) opens a copy of that
// section next to the block. They are saved and applied the same way:
// - "code-size": "s" or "l" (data-code-size); absent is "m";
// - "code-linenos", "code-font" (JetBrains Mono), "code-dark": on by default,
//   "off" when turned off (data-code-linenos="off", data-code-font="off",
//   data-code-dark="off");
// - "code-wrap", "code-ws": off by default, "on" when turned on
//   (data-code-wrap="on", data-code-ws="on").
// Visible whitespace needs markers around the spaces, tabs, and line ends of
// the code; they are added the first time it is turned on.
import { required } from "../lib/dom.ts";
import { settings } from "../lib/storage.ts";

const root = document.documentElement;

function wire(panel: HTMLElement | null, onOpen: () => void): void {
  const menu = panel?.closest<HTMLElement>(".theme-menu");
  if (!panel || !menu) return;
  const button = required(menu, ".theme-menu-button");
  const close = (focusButton: boolean) => {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (focusButton) button.focus();
  };
  button.addEventListener("click", () => {
    if (panel.hidden) {
      panel.hidden = false;
      button.setAttribute("aria-expanded", "true");
      onOpen();
    } else {
      close(false);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close(menu.contains(document.activeElement));
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target as Node | null)) close(false);
  });
  menu.addEventListener("focusout", (event) => {
    // Ignore focus that goes to an element around the menu (a click on a
    // row can focus a container with tabindex="-1").
    const to = event.relatedTarget as Node | null;
    if (to && !menu.contains(to) && !to.contains(menu)) close(false);
  });
}

// Language menu and pages menu: move the focus to the current item.
for (const id of ["language-menu-panel", "pages-menu-panel"]) {
  const list = document.getElementById(id);
  wire(list, () => {
    (list?.querySelector<HTMLElement>('[aria-current="true"]') ?? list?.querySelector<HTMLElement>("a"))?.focus();
  });
}

// Reading menu.
const panel = document.getElementById("reading-menu-panel");
if (panel) readingMenu(panel);

function readingMenu(panel: HTMLElement): void {
  const { read, write } = settings();

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const values: Record<string, string[]> = {
    "read-font": ["legible", "dyslexic"],
    "read-size": ["s", "l", "xl"],
    "read-spacing": ["wide"],
  };
  const defaults: Record<string, string> = { "read-font": "default", "read-size": "m", "read-spacing": "normal" };
  const readKeys = Object.keys(values);

  // Code switches and their defaults. Only a value other than the default is
  // saved and set as an attribute.
  const codeSwitches: Record<string, boolean> = {
    "code-linenos": true,
    "code-font": true,
    "code-wrap": false,
    "code-dark": true,
    "code-ws": false,
  };
  const codeKeys = Object.keys(codeSwitches);
  const codeSection = panel.querySelector<HTMLElement>("[data-code-options]");

  interface State {
    choices: Record<string, string>;
    narrow: boolean;
    motion: boolean;
    codeSize: string;
    code: Record<string, boolean>;
  }

  const state = (): State => {
    const choices: Record<string, string> = {};
    for (const key of readKeys) {
      const value = read(key);
      choices[key] = value !== null && (values[key] ?? []).includes(value) ? value : (defaults[key] ?? "");
    }
    const motion = read("read-motion");
    const size = read("code-size");
    const code: Record<string, boolean> = {};
    for (const key of codeKeys) {
      const value = read(key);
      code[key] = value === "on" ? true : value === "off" ? false : (codeSwitches[key] ?? false);
    }
    return {
      choices,
      narrow: read("read-narrow") === "on",
      motion: motion === null ? motionQuery.matches : motion === "reduce",
      codeSize: size === "s" || size === "l" ? size : "m",
      code,
    };
  };

  // Markers for visible whitespace: a span around each space and tab, and an
  // empty span before each line end. The text of the code stays the same, so
  // copying is not affected; CSS shows the markers when data-code-ws is set.
  const markWhitespace = () => {
    document.querySelectorAll(".code-block:not([data-ws-marked]) .cl").forEach((line) => {
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      const nodes: Text[] = [];
      while (walker.nextNode()) nodes.push(walker.currentNode as Text);
      nodes.forEach((node) => {
        if (!/[ \t\n]/.test(node.nodeValue ?? "")) return;
        const fragment = document.createDocumentFragment();
        (node.nodeValue ?? "").split(/([ \t\n])/).forEach((part) => {
          if (part === " " || part === "\t") {
            const span = document.createElement("span");
            span.className = part === " " ? "ws-space" : "ws-tab";
            span.textContent = part;
            fragment.append(span);
          } else if (part === "\n") {
            const span = document.createElement("span");
            span.className = "ws-eol";
            fragment.append(span, part);
          } else if (part) {
            fragment.append(part);
          }
        });
        node.replaceWith(fragment);
      });
    });
    document.querySelectorAll(".code-block").forEach((block) => block.setAttribute("data-ws-marked", ""));
  };

  const apply = () => {
    const s = state();
    for (const key of readKeys) {
      const value = s.choices[key] ?? "";
      if (value === defaults[key]) {
        root.removeAttribute(`data-${key}`);
      } else {
        root.setAttribute(`data-${key}`, value);
      }
      panel.querySelectorAll<HTMLInputElement>(`input[name="${key}"]`).forEach((input) => {
        input.checked = input.value === value;
      });
    }
    root.toggleAttribute("data-read-narrow", s.narrow);
    root.toggleAttribute("data-read-motion", s.motion);
    required<HTMLInputElement>(panel, 'input[name="read-narrow"]').checked = s.narrow;
    required<HTMLInputElement>(panel, 'input[name="read-motion"]').checked = s.motion;

    if (s.codeSize === "m") {
      root.removeAttribute("data-code-size");
    } else {
      root.setAttribute("data-code-size", s.codeSize);
    }
    for (const key of codeKeys) {
      if (s.code[key] === codeSwitches[key]) {
        root.removeAttribute(`data-${key}`);
      } else {
        root.setAttribute(`data-${key}`, s.code[key] ? "on" : "off");
      }
    }
    document.querySelectorAll<HTMLInputElement>("[data-code-option]").forEach((input) => {
      const key = input.dataset["codeOption"] ?? "";
      input.checked = key === "code-size" ? input.value === s.codeSize : (s.code[key] ?? false);
    });
    if (s.code["code-ws"]) markWhitespace();
  };

  // The code font is loaded with font-display: optional (fonts/_fonts.scss),
  // so a font that arrives late is not used on the page that is shown. When a
  // visitor turns the code font on, they want to see it: add the same font
  // with font-display: swap, once.
  let codeFontAdded = false;
  const showCodeFont = () => {
    if (codeFontAdded || !("FontFace" in window)) return;
    codeFontAdded = true;
    const face = new FontFace("JetBrains Mono", 'url("/docs/fonts/jetbrains-mono-latin-wght-normal.woff2")', {
      weight: "100 800",
      display: "swap",
      unicodeRange:
        "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, " +
        "U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    });
    document.fonts.add(face);
    face.load().catch(() => {
      // The font could not be loaded: the fallback font stays.
    });
  };

  // A change in the code options, in the reading menu or next to a code block.
  const changeCode = (input: HTMLInputElement) => {
    const key = input.dataset["codeOption"] ?? "";
    if (key === "code-font" && input.checked) showCodeFont();
    if (key === "code-size") {
      write(key, input.value === "m" ? null : input.value);
    } else {
      write(key, input.checked === codeSwitches[key] ? null : input.checked ? "on" : "off");
    }
    apply();
  };

  panel.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    if (input.dataset["codeOption"]) {
      changeCode(input);
    } else if (input.name in values) {
      write(input.name, input.value === defaults[input.name] ? null : input.value);
    } else if (input.name === "read-narrow") {
      write("read-narrow", input.checked ? "on" : null);
    } else if (input.name === "read-motion") {
      // The same as the system setting: follow the system again.
      write("read-motion", input.checked === motionQuery.matches ? null : input.checked ? "reduce" : "normal");
    }
    apply();
  });

  required(panel, ".reading-menu-reset").addEventListener("click", () => {
    [...readKeys, "read-narrow", "read-motion", "code-size", ...codeKeys].forEach((key) => write(key, null));
    apply();
  });

  wire(panel, () => {
    panel.querySelector<HTMLInputElement>('input[name="read-font"]:checked')?.focus();
  });

  // Options button of the code blocks: opens a copy of the code options of the
  // reading menu under the button. One panel serves every block; it moves to
  // the block whose button was used.
  const codeButtons = document.querySelectorAll<HTMLButtonElement>(".code-block .code-options-button");
  if (codeSection && codeButtons.length > 0) {
    codeOptions(codeSection, codeButtons, changeCode, apply);
  }

  motionQuery.addEventListener("change", apply);
  window.addEventListener("storage", apply);
  apply();
}

function codeOptions(
  codeSection: HTMLElement,
  codeButtons: NodeListOf<HTMLButtonElement>,
  changeCode: (input: HTMLInputElement) => void,
  apply: () => void,
): void {
  const popover = document.createElement("div");
  popover.className = "theme-menu-panel code-options-panel";
  popover.id = "code-options-panel";
  popover.setAttribute("role", "group");
  popover.setAttribute("aria-label", required(codeSection, ".theme-menu-heading").textContent ?? "");
  popover.hidden = true;
  const copy = codeSection.cloneNode(true) as HTMLElement;
  copy.removeAttribute("aria-labelledby");
  copy.removeAttribute("data-code-options");
  required(copy, ".theme-menu-heading").removeAttribute("id");
  copy.querySelectorAll("input").forEach((input) => (input.name = `panel-${input.name}`));
  popover.append(copy);
  popover.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    if (input.dataset["codeOption"]) changeCode(input);
  });

  let opener: HTMLButtonElement | null = null;
  const closeCode = (focusButton: boolean) => {
    if (popover.hidden) return;
    popover.hidden = true;
    opener?.setAttribute("aria-expanded", "false");
    if (focusButton) opener?.focus();
  };
  codeButtons.forEach((button) => {
    button.hidden = false;
    button.setAttribute("aria-controls", popover.id);
    button.addEventListener("click", () => {
      if (opener === button && !popover.hidden) {
        closeCode(false);
        opener = null;
        return;
      }
      if (opener) closeCode(false);
      opener = button;
      button.parentElement?.append(popover);
      apply();
      popover.hidden = false;
      button.setAttribute("aria-expanded", "true");
      (popover.querySelector<HTMLInputElement>("input:checked") ?? popover.querySelector("input"))?.focus();
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !popover.hidden) closeCode(popover.contains(document.activeElement));
  });
  document.addEventListener("click", (event) => {
    const target = event.target as Node | null;
    if (opener && !popover.contains(target) && !opener.contains(target)) {
      closeCode(false);
      opener = null;
    }
  });
  popover.addEventListener("focusout", (event) => {
    const to = event.relatedTarget as Node | null;
    // As in wire(): a click on a row can focus a container around it.
    if (to && !popover.contains(to) && to !== opener && !to.contains(popover)) {
      closeCode(false);
      opener = null;
    }
  });
}
