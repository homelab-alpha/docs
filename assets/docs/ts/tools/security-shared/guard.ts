// The safety rules that every security tool shares (Security category of
// /tools/). See "Security tools" in README.md.
//
// - A tool does not start inside a frame of another site (clickjacking): the
//   site cannot send frame-ancestors, because GitHub Pages sets no headers and
//   the CSP meta tag ignores it.
// - Every field gets spellcheck, autocorrect, autocapitalize, and autocomplete
//   off: an enhanced spell checker sends what you type to a server, and a
//   browser would restore it after a reload. The shortcodes set them too;
//   tests/unit/security_tools.test.ts checks that.
// - When the page is hidden or left (pagehide), the tool clears every value, so
//   nothing stays in the back/forward cache; on pageshow it starts again.
// - Nothing is saved (no localStorage, sessionStorage, or IndexedDB) and
//   nothing goes into the address bar.

// True when the page is inside a frame. Comparing window.top with window.self
// works across origins; an error means a frame of another origin too.
export function isFramed(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function harden(root: HTMLElement): void {
  root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((field) => {
    field.spellcheck = false;
    field.setAttribute("autocomplete", "off");
    field.setAttribute("autocapitalize", "off");
    field.setAttribute("autocorrect", "off");
  });
}

export interface SecurityTool {
  // Fills the tool with fresh values (at the start and after pageshow).
  start(): void;
  // Removes every value from the fields and the page.
  clear(): void;
}

// Starts a security tool in its root element, which the shortcode renders
// hidden. In a frame, the root stays hidden and the notice element
// (.security-framed) is shown instead.
export function startSecurityTool(root: HTMLElement, tool: SecurityTool): void {
  if (isFramed()) {
    const notice = root.parentElement?.querySelector<HTMLElement>(".security-framed");
    if (notice) notice.hidden = false;
    return;
  }
  harden(root);
  window.addEventListener("pagehide", () => tool.clear());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) tool.start();
  });
  tool.start();
  root.hidden = false;
}
