// ScrollSpy (https://github.com/kimyvgy/simple-scrollspy): marks the heading in
// the table of contents that is in view. Only on pages with a table of contents
// (#toc); the landing page and the links page have none.
window.addEventListener("load", () => {
  if (!document.getElementById("toc")) return;
  scrollSpy("toc", {
    sectionClass: "h1,h2,h3,h4",
    offset: 100, // Distance in pixels from the top of the window, for the toolbar.
  });
});
