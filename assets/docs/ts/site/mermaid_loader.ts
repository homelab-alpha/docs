// Mermaid loader for pages with a diagram (layouts/docs/single.html). Mermaid
// is large, so it loads only when a diagram comes near the visible part of the
// page, not on page load. The template passes the URL of mermaid.min.js and,
// in production, its integrity hash through the params of js.Build.
//
// The diagrams have the class "mermaid-diagram", not "mermaid": the classic
// Mermaid 13 bundle renders every ".mermaid" element by itself as soon as it
// runs on a loaded page, before the initialize() below could set the theme.
import { mermaidIntegrity, mermaidSrc } from "@params";

const diagrams = document.querySelectorAll("pre.mermaid-diagram");
if (diagrams.length > 0) {
  let loading = false;
  const load = () => {
    if (loading) return;
    loading = true;
    observer.disconnect();
    const script = document.createElement("script");
    script.src = mermaidSrc;
    if (mermaidIntegrity) {
      script.integrity = mermaidIntegrity;
      script.crossOrigin = "anonymous";
    }
    script.onload = () => {
      // Mermaid 13 lays out a Gantt chart 1200 px wide unless told otherwise,
      // which shrinks its text in the content column. Lay it out to the width
      // of the column, as Mermaid 12 did.
      const first = diagrams[0] as HTMLElement;
      const style = getComputedStyle(first);
      const width = Math.round(first.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
      mermaid.initialize({
        startOnLoad: false,
        // The default, set on purpose: labels are escaped and click events in
        // diagrams are off.
        securityLevel: "strict",
        // A plain base; the colors come from the site tokens through the
        // --mermaid-* CSS variables (_mermaid.scss), so they follow light,
        // dark, and every theme variant without a new render.
        theme: "base",
        ...(width > 0 && { gantt: { useWidth: width } }),
      });
      mermaid.run({ nodes: diagrams });
    };
    document.head.appendChild(script);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) load();
    },
    { rootMargin: "600px 0px" },
  );
  diagrams.forEach((diagram) => observer.observe(diagram));
}
