// Queue Plausible events until its script has loaded (layouts/_partials/docs/head/plausible.html).
window.plausible =
  window.plausible ??
  function (...args: unknown[]) {
    const plausible = window.plausible as NonNullable<Window["plausible"]>;
    (plausible.q = plausible.q ?? []).push(args);
  };
