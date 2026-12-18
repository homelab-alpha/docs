// Unit tests of the output forms of the Bcrypt tool
// (assets/docs/ts/tools/bcrypt/htpasswd.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { format, validUsername, withVersion } from "../../assets/docs/ts/tools/bcrypt/htpasswd.ts";
import { hash, verify } from "../../assets/docs/ts/tools/security-shared/bcrypt.ts";

const HASH = "$2b$10$be3YLMS6EbOfX2bzqN4FO.0CQFuGWOmSHtrKiui1/7ekHLQcLxYLK";

describe("bcrypt htpasswd: version", () => {
  it("changes only the prefix", () => {
    assert.equal(withVersion(HASH, "2y"), `$2y$${HASH.slice(4)}`);
    assert.equal(withVersion(HASH, "2b"), HASH);
    assert.equal(withVersion(withVersion(HASH, "2y"), "2b"), HASH);
  });

  it("gives a $2y$ hash that still verifies", () => {
    const made = hash("StrongUniqueUserPassword1234", new Uint8Array(16).fill(7), 4);
    assert.ok(verify("StrongUniqueUserPassword1234", withVersion(made, "2y")));
    assert.ok(!verify("wrong", withVersion(made, "2y")));
  });
});

describe("bcrypt htpasswd: username", () => {
  it("accepts usual names and refuses a colon, spaces, or control characters", () => {
    for (const name of ["admin", "user.name", "jan-piet_2", "e@mail.nl", "ünïcode"])
      assert.ok(validUsername(name), name);
    for (const name of ["", "a:b", "a b", "tab\there", "new\nline", "x".repeat(256)]) {
      assert.ok(!validUsername(name), JSON.stringify(name));
    }
    assert.ok(validUsername("x".repeat(255)));
  });
});

describe("bcrypt htpasswd: output", () => {
  it("writes the hash, the htpasswd line, and the Compose form", () => {
    assert.equal(format(HASH, "admin", "hash"), HASH);
    assert.equal(format(HASH, "admin", "htpasswd"), `admin:${HASH}`);
    assert.equal(
      format(HASH, "admin", "compose"),
      "admin:$$2b$$10$$be3YLMS6EbOfX2bzqN4FO.0CQFuGWOmSHtrKiui1/7ekHLQcLxYLK",
    );
  });
});
