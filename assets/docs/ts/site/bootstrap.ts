// The Bootstrap components that the site uses, from the Hugo module
// hugo-mod-bootstrap-scss (assets/js/bootstrap/). See
// https://github.com/twbs/bootstrap/blob/main/js/index.umd.js
import Collapse from "js/bootstrap/src/collapse";
import Tooltip from "js/bootstrap/src/tooltip";

// The other scripts use these two.
window.Collapse = Collapse;
window.Tooltip = Tooltip;

export default { Collapse, Tooltip };
