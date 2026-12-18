// Unit tests of the worker URL check of the Trusted Types policy
// (assets/docs/ts/lib/trusted_worker.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkWorkerUrl } from "../../assets/docs/ts/lib/trusted_worker.ts";

const ORIGIN = "https://docs.homelab-alpha.nl";

describe("trusted worker URL", () => {
  it("accepts a worker script of this site", () => {
    assert.equal(
      checkWorkerUrl("/docs/js/bcrypt_worker.min.abc.js", ORIGIN),
      `${ORIGIN}/docs/js/bcrypt_worker.min.abc.js`,
    );
  });

  it("refuses another origin, path, or kind of URL", () => {
    for (const url of [
      "https://evil.example/docs/js/x.js",
      "//evil.example/docs/js/x.js",
      "/other/x.js",
      "/docs/js/x.json",
      "data:text/javascript,1",
      "blob:https://docs.homelab-alpha.nl/1",
      "javascript:alert(1)",
      "/docs/js/../../evil.js",
    ]) {
      assert.throws(() => checkWorkerUrl(url, ORIGIN), TypeError, url);
    }
  });
});
