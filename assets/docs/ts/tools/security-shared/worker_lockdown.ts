// Imported first by every worker of the security tools (bcrypt_worker.ts,
// hash_worker.ts). The content security policy of a page is a meta tag, and a
// worker does not get it: its policy comes from the HTTP headers of its own
// script, which GitHub Pages does not send. So the worker removes the ways to
// reach the network, or to load more code, from its own scope before any other
// code runs (security audit). The workers need none of them.

const scope = self as unknown as Record<string, unknown>;

export const LOCKED = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "WebTransport", "importScripts"] as const;

for (const name of LOCKED) {
  try {
    Object.defineProperty(scope, name, { value: undefined, writable: false, configurable: false });
  } catch {
    // Already gone or not configurable in this browser: nothing to remove.
  }
}
