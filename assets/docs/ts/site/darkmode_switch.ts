// Theme menu (layouts/_partials/mode-switch.html). The choices are saved in
// localStorage:
// - "theme-override": "light" or "dark"; absent means follow the system.
// - "theme-light", "theme-dark": the variant of each mode ("colorblind",
//   "tritanopia", and for dark "dimmed"); absent means the default.
// - "contrast-light", "contrast-dark": "more" or "normal"; absent means follow
//   the system setting (prefers-contrast: more).
// inline/darkmode_init.ts applies them before the first paint; this script
// applies a change and keeps the menu in step.
import { required } from "../lib/dom.ts";
import { settings } from "../lib/storage.ts";

type Shown = "light" | "dark";

const panel = document.getElementById("theme-menu-panel");
const menu = panel?.closest<HTMLElement>(".theme-menu");
if (panel && menu) {
  const button = required(menu, ".theme-menu-button");
  const root = document.documentElement;
  const { read, write } = settings();

  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const contrastQuery = window.matchMedia("(prefers-contrast: more)");
  const variants: Record<Shown, string[]> = {
    light: ["colorblind", "tritanopia"],
    dark: ["dimmed", "colorblind", "tritanopia"],
  };

  const variant = (shown: Shown) => {
    const value = read(`theme-${shown}`);
    return value !== null && variants[shown].includes(value) ? value : "default";
  };
  const contrast = (shown: Shown) => {
    const value = read(`contrast-${shown}`);
    return value === null ? contrastQuery.matches : value === "more";
  };
  const state = () => {
    const override = read("theme-override");
    const mode = override === "light" || override === "dark" ? override : "system";
    return {
      mode,
      light: variant("light"),
      dark: variant("dark"),
      contrastLight: contrast("light"),
      contrastDark: contrast("dark"),
    };
  };

  const check = (selector: string, checked: (input: HTMLInputElement) => boolean) => {
    panel.querySelectorAll<HTMLInputElement>(selector).forEach((input) => {
      input.checked = checked(input);
    });
  };

  const apply = () => {
    const s = state();
    const dark = s.mode === "system" ? darkQuery.matches : s.mode === "dark";
    const shown: Shown = dark ? "dark" : "light";
    let theme: string = shown;
    if (s[shown] !== "default") {
      theme += `_${s[shown]}`;
    }
    if (dark ? s.contrastDark : s.contrastLight) {
      theme += "_high_contrast";
    }
    root.toggleAttribute("data-dark-mode", dark);
    root.setAttribute("data-theme-mode", s.mode);
    if (theme === shown) {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", theme);
    }

    // Keep the controls in step, also after a change in another tab.
    check('input[name="theme-mode"]', (input) => input.value === s.mode);
    check('input[name="theme-light"]', (input) => input.value === s.light);
    check('input[name="theme-dark"]', (input) => input.value === s.dark);
    check('input[name="contrast-light"]', () => s.contrastLight);
    check('input[name="contrast-dark"]', () => s.contrastDark);
  };

  panel.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    if (input.name === "theme-mode") {
      write("theme-override", input.value === "system" ? null : input.value);
    } else if (input.name === "theme-light" || input.name === "theme-dark") {
      write(input.name, input.value === "default" ? null : input.value);
    } else if (input.name === "contrast-light" || input.name === "contrast-dark") {
      // The same as the system setting: follow the system again.
      write(input.name, input.checked === contrastQuery.matches ? null : input.checked ? "more" : "normal");
    }
    apply();
  });

  const open = () => {
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    panel.querySelector<HTMLInputElement>('input[name="theme-mode"]:checked')?.focus();
  };
  const close = (focusButton: boolean) => {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (focusButton) button.focus();
  };

  button.addEventListener("click", () => (panel.hidden ? open() : close(false)));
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

  darkQuery.addEventListener("change", apply);
  contrastQuery.addEventListener("change", apply);
  window.addEventListener("storage", apply);
  apply();
}
