// Site behavior of the docs pages, in this order: the sidebar (toggle and its
// saved state, the mobile menu, keyboard use, and groups), the back-to-top
// button, the relative date of the last change, and the Bootstrap tooltips.
import { relativeTime } from "../lib/relative_time.ts";

const DESKTOP = "(min-width: 1025px)";
const NARROW = "(max-width: 1024px)";

const pageWrapper = document.querySelector<HTMLElement>(".page-wrapper");
const toggle = document.getElementById("close-sidebar");
const sidebar = document.getElementById("sidebar");

// The sidebar button. On desktop the choice is saved, so the sidebar keeps its
// state on the next page; inline/sidebar_state.ts reads it before the first
// paint.
if (toggle && pageWrapper) {
  toggle.addEventListener("click", () => {
    pageWrapper.classList.toggle("toggled");
    if (window.matchMedia(DESKTOP).matches) {
      try {
        localStorage.setItem("sidebar-state", pageWrapper.classList.contains("toggled") ? "expanded" : "collapsed");
      } catch {
        // Storage is not available (for example in private mode). The state is not saved.
      }
    }
  });
}

// Follow the window size. The class "toggled" means open on a large window and
// closed on a small one, so it must change when the window crosses the
// breakpoint. Otherwise a sidebar that was collapsed on desktop opens by itself
// on mobile.
window.matchMedia(DESKTOP).addEventListener("change", (event) => {
  if (!pageWrapper) return;
  let collapsed = false;
  try {
    collapsed = localStorage.getItem("sidebar-state") === "collapsed";
  } catch {
    // Storage is not available. The sidebar opens on a large window.
  }
  pageWrapper.classList.toggle("toggled", event.matches ? !collapsed : true);
});

// Mobile: a click outside the sidebar, or on one of its links, closes it.
if (!window.matchMedia("(min-width: 1024px)").matches && toggle && sidebar && pageWrapper) {
  document.addEventListener("click", (event) => {
    const target = event.target as Node | null;
    if (!toggle.contains(target) && !sidebar.contains(target)) pageWrapper.classList.add("toggled");
  });
  document.querySelectorAll(".sidebar-root-link, .sidebar-nested-link").forEach((link) => {
    link.addEventListener("click", () => pageWrapper.classList.add("toggled"));
  });
}

// Keyboard use of the menu on narrow screens (WCAG 2.4.3, 2.4.11): opening it
// moves the focus to the current page in it, and it closes when the focus moves
// to the dimmed page behind it. mobile_bar.ts keeps aria-expanded in step and
// closes the menu on Escape.
if (toggle && sidebar && pageWrapper) {
  const narrow = window.matchMedia(NARROW);
  const isOpen = () => narrow.matches && !pageWrapper.classList.contains("toggled");

  toggle.addEventListener("click", () => {
    if (!isOpen()) return;
    const target =
      sidebar.querySelector<HTMLElement>('.sidebar-menu a[aria-current="page"]') ??
      sidebar.querySelector<HTMLElement>(".sidebar-menu a[href], .sidebar-menu button");
    if (!target) return;
    // The menu becomes visible after its class changes (also with Reduce
    // Motion, where the transition is very short), so try for a few frames.
    let frames = 0;
    const focus = () => {
      target.focus();
      if (document.activeElement !== target && isOpen() && ++frames < 30) requestAnimationFrame(focus);
    };
    requestAnimationFrame(focus);
  });

  document.addEventListener("focusin", (event) => {
    const target = event.target as Node | null;
    if (isOpen() && !sidebar.contains(target) && !toggle.contains(target)) {
      pageWrapper.classList.add("toggled");
    }
  });
}

// Sidebar groups: open and close a group, and keep aria-expanded in step.
document.querySelectorAll<HTMLButtonElement>("#sidebar .sidebar-dropdown > button").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.parentElement;
    if (!item) return;
    const open = !item.classList.contains("active");
    item.classList.toggle("active", open);
    button.nextElementSibling?.classList.toggle("d-block", open);
    button.setAttribute("aria-expanded", String(open));
  });
});

// Back-to-top button: shown after 500 pixels of scrolling. A listener, not an
// onclick attribute, so the Content Security Policy needs no inline handlers.
const backToTop = document.getElementById("back-to-top");
if (backToTop) {
  window.addEventListener(
    "scroll",
    () => {
      const scrolled = document.body.scrollTop > 500 || document.documentElement.scrollTop > 500;
      backToTop.style.display = scrolled ? "block" : "none";
    },
    { passive: true },
  );
  backToTop.addEventListener("click", () => {
    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
  });
}

// Date of the last change of the page, as a relative time in the language of
// the page ("9 days ago", "9 dagen geleden"); without a script the full date
// stays.
const lastChange = document.getElementById("relativetime");
if (lastChange) {
  const text = relativeTime(
    new Date(lastChange.getAttribute("data-authdate") ?? ""),
    new Date(),
    document.documentElement.lang,
  );
  if (text) lastChange.textContent = text;
}

// Bootstrap tooltips (bootstrap.ts puts Tooltip on window).
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((element) => new window.Tooltip(element));
