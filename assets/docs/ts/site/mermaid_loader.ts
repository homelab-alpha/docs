// Mermaid loader for pages with a diagram (layouts/docs/single.html). Mermaid
// is large, so it loads only when a diagram comes near the visible part of the
// page, not on page load. The template passes the URL of mermaid.min.js and,
// in production, its integrity hash through the params of js.Build.
import { mermaidIntegrity, mermaidSrc } from "@params";

const diagrams = document.querySelectorAll("pre.mermaid");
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
      mermaid.initialize({
        startOnLoad: false,
        // The default, set on purpose: labels are escaped and click events in
        // diagrams are off.
        securityLevel: "strict",
        logLevel: "error",
        align: "center",
        theme: "null",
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
