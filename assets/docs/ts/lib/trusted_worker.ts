// Starts a Web Worker on a page with Trusted Types (require-trusted-types-for
// 'script' in layouts/_partials/docs/csp.html): the browser then refuses a
// plain string as a worker URL. The one policy, "site-worker" (the only name
// that the CSP allows), accepts only a script of this site under /docs/js/ on
// the same origin, so nothing else can start a worker through it.

interface TrustedTypePolicy {
  createScriptURL(url: string): unknown;
}
interface TrustedTypesFactory {
  createPolicy(name: string, rules: { createScriptURL(url: string): string }): TrustedTypePolicy;
}

let policy: TrustedTypePolicy | null = null;

// A worker script of this site: /docs/js/<name>.js, with a plain file name
// (letters, digits, dot, underscore, hyphen), no query, fragment, escapes, or
// spaces, as a path or as a URL of this origin.
const WORKER_PATH = /^\/docs\/js\/[A-Za-z0-9_.-]+\.js$/;

// The URL of a worker script of this site, or an error for anything else.
export function checkWorkerUrl(url: string, origin: string): string {
  const path = url.startsWith(`${origin}/`) ? url.slice(origin.length) : url;
  if (!WORKER_PATH.test(path) || path.includes("..")) throw new TypeError("not a worker script of this site");
  const parsed = new URL(path, origin);
  if (parsed.origin !== origin || parsed.pathname !== path) throw new TypeError("not a worker script of this site");
  return parsed.href;
}

export function startWorker(url: string): Worker {
  const factory = (window as unknown as { trustedTypes?: TrustedTypesFactory }).trustedTypes;
  if (!factory) return new Worker(checkWorkerUrl(url, location.origin));
  policy ??= factory.createPolicy("site-worker", {
    createScriptURL: (value) => checkWorkerUrl(value, location.origin),
  });
  return new Worker(policy.createScriptURL(url) as string);
}
