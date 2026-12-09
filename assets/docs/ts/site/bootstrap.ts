// The Bootstrap components that the site uses, from the Hugo module
// hugo-mod-bootstrap-scss (assets/js/bootstrap/). See
// https://github.com/twbs/bootstrap/blob/main/js/index.umd.js
import Collapse from "js/bootstrap/src/collapse";
import Dropdown from "js/bootstrap/src/dropdown";
import ScrollSpy from "js/bootstrap/src/scrollspy";
import Tab from "js/bootstrap/src/tab";
import Tooltip from "js/bootstrap/src/tooltip";
import SelectorEngine from "js/bootstrap/src/dom/selector-engine";

// Headings can have an id that is not a valid CSS selector, such as
// "1-introduction" or "section-3.5". ScrollSpy looks them up with
// querySelector("#1-introduction"), which throws. Escape such an id instead.
const findOne = SelectorEngine.findOne;
SelectorEngine.findOne = function (selector: string, element: Element = document.documentElement) {
  try {
    return findOne.call(this, selector, element);
  } catch (error) {
    if (selector.startsWith("#")) {
      return element.querySelector(`#${CSS.escape(selector.slice(1))}`);
    }
    throw error;
  }
};

// The other scripts use these two.
window.Collapse = Collapse;
window.Tooltip = Tooltip;

export default { Collapse, Dropdown, ScrollSpy, Tab, Tooltip };
