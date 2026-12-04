// Site behavior, in this order: the top menu, the sidebar (state, mobile
// menu, keyboard use, and groups), the sticky top bar, the back-to-top button,
// the drop-down menus, the active sidebar item, the relative date of the last
// change, and the Bootstrap tooltips.

// Open and close the top menu on a narrow screen
function toggleMenu() {
  document.getElementById("isToggle").classList.toggle("open");
  var isOpen = document.getElementById("navigation");
  if (isOpen.style.display === "block") {
    isOpen.style.display = "none";
  } else {
    isOpen.style.display = "block";
  }
}

// The closest ancestor of an element that matches a selector
function getClosest(elem, selector) {
  // Element.matches() for old browsers that only have a prefixed version
  if (!Element.prototype.matches) {
    Element.prototype.matches =
      Element.prototype.matchesSelector ||
      Element.prototype.mozMatchesSelector ||
      Element.prototype.msMatchesSelector ||
      Element.prototype.oMatchesSelector ||
      Element.prototype.webkitMatchesSelector ||
      function (s) {
        var matches = (this.document || this.ownerDocument).querySelectorAll(s),
          i = matches.length;
        while (--i >= 0 && matches.item(i) !== this) {}
        return i > -1;
      };
  }

  // Get the closest matching element
  for (; elem && elem !== document; elem = elem.parentNode) {
    if (elem.matches(selector)) return elem;
  }
  return null;
}

function activateMenu() {
  var menuItems = document.getElementsByClassName("sub-menu-item");
  if (menuItems) {
    var matchingMenuItem = null;
    for (var idx = 0; idx < menuItems.length; idx++) {
      if (menuItems[idx].href === window.location.href) {
        matchingMenuItem = menuItems[idx];
      }
    }

    if (matchingMenuItem) {
      matchingMenuItem.classList.add("active");
      var immediateParent = getClosest(matchingMenuItem, "li");
      if (immediateParent) {
        immediateParent.classList.add("active");
      }

      var parent = getClosest(matchingMenuItem, ".parent-menu-item");
      if (parent) {
        parent.classList.add("active");
        var parentMenuitem = parent.querySelector(".menu-item");
        if (parentMenuitem) {
          parentMenuitem.classList.add("active");
        }
        var parentOfParent = getClosest(parent, ".parent-parent-menu-item");
        if (parentOfParent) {
          parentOfParent.classList.add("active");
        }
      } else {
        var parentOfParent = getClosest(matchingMenuItem, ".parent-parent-menu-item");
        if (parentOfParent) {
          parentOfParent.classList.add("active");
        }
      }
    }
  }
}

// Sidebar Menu
function activateSidebarMenu() {
  var current = location.pathname.substring(location.pathname.lastIndexOf("/") + 1);
  if (current !== "" && document.getElementById("sidebar")) {
    var menuItems = document.querySelectorAll("#sidebar button");
    for (var i = 0, len = menuItems.length; i < len; i++) {
      if (menuItems[i].getAttribute("href").indexOf(current) !== -1) {
        menuItems[i].parentElement.className += " active";
        if (menuItems[i].closest(".sidebar-submenu")) {
          menuItems[i].closest(".sidebar-submenu").classList.add("d-block");
        }
        if (menuItems[i].closest(".sidebar-dropdown")) {
          menuItems[i].closest(".sidebar-dropdown").classList.add("active");
        }
      }
    }
  }
}

if (document.getElementById("close-sidebar")) {
  document.getElementById("close-sidebar").addEventListener("click", function () {
    const pageWrapper = document.getElementsByClassName("page-wrapper")[0];
    pageWrapper.classList.toggle("toggled");
    // Remember the choice on desktop, so the sidebar keeps its state on the next page.
    // The inline script in layouts/docs/baseof.html reads this key before the first paint.
    if (window.matchMedia("(min-width: 1025px)").matches) {
      try {
        localStorage.setItem("sidebar-state", pageWrapper.classList.contains("toggled") ? "expanded" : "collapsed");
      } catch (e) {
        // Storage is not available (for example in private mode). The state is not saved.
      }
    }
  });
}

// Follow the window size. The class "toggled" means open on a large window and
// closed on a small one, so it must change when the window crosses the breakpoint.
// Otherwise a sidebar that was collapsed on desktop opens by itself on mobile.
window.matchMedia("(min-width: 1025px)").addEventListener("change", function (event) {
  const pageWrapper = document.getElementsByClassName("page-wrapper")[0];
  if (!pageWrapper) return;
  let collapsed = false;
  try {
    collapsed = localStorage.getItem("sidebar-state") === "collapsed";
  } catch (e) {
    // Storage is not available. The sidebar opens on a large window.
  }
  pageWrapper.classList.toggle("toggled", event.matches ? !collapsed : true);
});

// Close Sidebar (mobile)
if (!window.matchMedia("(min-width: 1024px)").matches) {
  if (document.getElementById("close-sidebar")) {
    const closeSidebar = document.getElementById("close-sidebar");
    const sidebar = document.getElementById("sidebar");
    const sidebarMenuLinks = Array.from(document.querySelectorAll(".sidebar-root-link,.sidebar-nested-link"));
    // Close sidebar by clicking outside
    document.addEventListener("click", function (elem) {
      if (!closeSidebar.contains(elem.target) && !sidebar.contains(elem.target))
        document.getElementsByClassName("page-wrapper")[0].classList.add("toggled");
    });
    // Close sidebar immediately when clicking sidebar menu item
    sidebarMenuLinks.forEach((menuLink) => {
      menuLink.addEventListener("click", function () {
        document.getElementsByClassName("page-wrapper")[0].classList.add("toggled");
      });
    });
  }
}

// Keyboard use of the menu on narrow screens (WCAG 2.4.3, 2.4.11): opening it
// moves the focus to the current page in it, and it closes when the focus moves
// to the dimmed page behind it. mobile-bar.js keeps aria-expanded in step and
// closes the menu on Escape.
(() => {
  const toggle = document.getElementById("close-sidebar");
  const sidebar = document.getElementById("sidebar");
  const pageWrapper = document.querySelector(".page-wrapper");
  if (!toggle || !sidebar || !pageWrapper) return;
  const narrow = window.matchMedia("(max-width: 1024px)");
  const isOpen = () => narrow.matches && !pageWrapper.classList.contains("toggled");

  toggle.addEventListener("click", () => {
    if (!isOpen()) return;
    const target =
      sidebar.querySelector('.sidebar-menu a[aria-current="page"]') ||
      sidebar.querySelector(".sidebar-menu a[href], .sidebar-menu button");
    if (!target) return;
    // The menu becomes visible after its class changes (also with Reduce Motion,
    // where the transition is very short), so try for a few frames.
    let frames = 0;
    const focus = () => {
      target.focus();
      if (document.activeElement !== target && isOpen() && ++frames < 30) requestAnimationFrame(focus);
    };
    requestAnimationFrame(focus);
  });

  document.addEventListener("focusin", (event) => {
    if (isOpen() && !sidebar.contains(event.target) && !toggle.contains(event.target)) {
      pageWrapper.classList.add("toggled");
    }
  });
})();

// Top menu: a link to "javascript:void(0)" opens or closes its submenu
if (document.getElementById("navigation")) {
  var elements = document.getElementById("navigation").getElementsByTagName("a");
  for (var i = 0, len = elements.length; i < len; i++) {
    elements[i].onclick = function (elem) {
      if (elem.target.getAttribute("href") === "javascript:void(0)") {
        var submenu = elem.target.nextElementSibling.nextElementSibling;
        submenu.classList.toggle("open");
      }
    };
  }
}

// Sidebar groups: open and close a group, and keep aria-expanded in step.
if (document.getElementById("sidebar")) {
  document.querySelectorAll("#sidebar .sidebar-dropdown > button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.parentElement;
      const open = !item.classList.contains("active");
      item.classList.toggle("active", open);
      button.nextElementSibling?.classList.toggle("d-block", open);
      button.setAttribute("aria-expanded", String(open));
    });
  });
}

// Make the top bar sticky after 50 pixels of scrolling
function windowScroll() {
  var navbar = document.getElementById("topnav");
  if (navbar === null) {
  } else if (document.body.scrollTop >= 50 || document.documentElement.scrollTop >= 50) {
    navbar.classList.add("nav-sticky");
  } else {
    navbar.classList.remove("nav-sticky");
  }
}

window.addEventListener("scroll", (ev) => {
  ev.preventDefault();
  windowScroll();
});

// Back-to-top button: shown after 500 pixels of scrolling
var mybutton = document.getElementById("back-to-top");
window.onscroll = function () {
  scrollFunction();
};

function scrollFunction() {
  if (mybutton != null) {
    if (document.body.scrollTop > 500 || document.documentElement.scrollTop > 500) {
      mybutton.style.display = "block";
    } else {
      mybutton.style.display = "none";
    }
  }
}

function topFunction() {
  document.body.scrollTop = 0;
  document.documentElement.scrollTop = 0;
}

// A listener, not an onclick attribute, so the Content Security Policy needs
// no inline handlers.
if (mybutton != null) {
  mybutton.addEventListener("click", topFunction);
}

// A click inside a drop-down menu does not close it
if (document.getElementsByClassName("dd-menu")) {
  var ddmenu = document.getElementsByClassName("dd-menu");
  for (var i = 0, len = ddmenu.length; i < len; i++) {
    ddmenu[i].onclick = function (elem) {
      elem.stopPropagation();
    };
  }
}

// Mark the sidebar link of the current page as active
(function () {
  var current = location.pathname.substring(location.pathname.lastIndexOf("/") + 1);
  if (current === "") return;
  var menuItems = document.querySelectorAll(".sidebar-nav a");
  for (var i = 0, len = menuItems.length; i < len; i++) {
    if (menuItems[i].getAttribute("href").indexOf(current) !== -1) {
      menuItems[i].parentElement.className += " active";
    }
  }
})();

// Date of the last change of the page, as a relative time ("3 days ago")
if (document.getElementById("relativetime")) {
  dayjs.extend(window.dayjs_plugin_relativeTime);
  const modId = document.getElementById("relativetime");
  let modAgo = dayjs(modId.getAttribute("data-authdate")).fromNow();
  modId.textContent = modAgo;
}

// Initialize Bootstrap Tooltips
const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
const tooltipList = [...tooltipTriggerList].map((tooltipTriggerEl) => new Tooltip(tooltipTriggerEl));
