// Unit tests of the worker URL check of the Trusted Types policy
// (assets/docs/ts/lib/trusted_worker.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkWorkerUrl } from "../../assets/docs/ts/lib/trusted_worker.ts";

const ORIGIN = "https://homelab-alpha.nl";

describe("trusted worker URL", () => {
  it("accepts a worker script of this site, as a path or a URL of this origin", () => {
    assert.equal(
      checkWorkerUrl("/docs/js/bcrypt_worker.min.abc.js", ORIGIN),
      `${ORIGIN}/docs/js/bcrypt_worker.min.abc.js`,
    );
    assert.equal(checkWorkerUrl(`${ORIGIN}/docs/js/hash_worker.js`, ORIGIN), `${ORIGIN}/docs/js/hash_worker.js`);
  });

  it("refuses another origin, path, or kind of URL", () => {
    for (const url of [
      "https://evil.example/docs/js/x.js",
      "//evil.example/docs/js/x.js",
      "/other/x.js",
      "/docs/js/x.json",
      "data:text/javascript,1",
      "blob:https://homelab-alpha.nl/1",
      "javascript:alert(1)",
      "/docs/js/../../evil.js",
      "/docs/js/..%2fx.js",
      "/docs/js/%2e%2e/x.js",
      "/docs/js/a.js?x=1",
      "/docs/js/a.js#x",
      " /docs/js/a.js",
      "/docs/js/a.mjs",
      "/DOCS/js/a.js",
      "https://homelab-alpha.nl.evil.example/docs/js/a.js",
    ]) {
      assert.throws(() => checkWorkerUrl(url, ORIGIN), TypeError, url);
    }
  });
});
