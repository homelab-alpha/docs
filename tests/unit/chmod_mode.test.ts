import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseNumeric,
  parseSymbolic,
  quote,
  toCommandSymbolic,
  toNumeric,
  toSymbolic,
} from "../../assets/docs/ts/tools/chmod-calculator/mode.ts";

describe("chmod mode", () => {
  it("formats a mode in numeric, symbolic, and command form", () => {
    assert.equal(toNumeric(0o755), "755");
    assert.equal(toNumeric(0o4755), "4755");
    assert.equal(toNumeric(0), "000");
    assert.equal(toSymbolic(0o755), "rwxr-xr-x");
    assert.equal(toSymbolic(0o644), "rw-r--r--");
    assert.equal(toCommandSymbolic(0o750), "u=rwx,g=rx,o=");
  });

  it("shows the special bits as s, S, t, and T", () => {
    assert.equal(toSymbolic(0o4755), "rwsr-xr-x");
    assert.equal(toSymbolic(0o2745), "rwxr-Sr-x");
    assert.equal(toSymbolic(0o1777), "rwxrwxrwt");
    assert.equal(toSymbolic(0o1776), "rwxrwxrwT");
    assert.equal(toCommandSymbolic(0o4755), "u=rwxs,g=rx,o=rx");
  });

  it("parses the numeric form", () => {
    assert.equal(parseNumeric("755"), 0o755);
    assert.equal(parseNumeric("4755"), 0o4755);
    assert.equal(parseNumeric("75"), null);
    assert.equal(parseNumeric("789"), null);
    assert.equal(parseNumeric("17777"), null);
  });

  it("parses the symbolic form, with or without the file type", () => {
    assert.equal(parseSymbolic("rwxr-xr-x"), 0o755);
    assert.equal(parseSymbolic("-rw-r--r--"), 0o644);
    assert.equal(parseSymbolic("drwxrwxrwt"), 0o1777);
    assert.equal(parseSymbolic("rwSr--r--"), 0o4644);
    assert.equal(parseSymbolic("rwxr-xr-"), null);
    assert.equal(parseSymbolic("rwxr-xr-s"), null);
  });

  it("round-trips every mode", () => {
    for (let mode = 0; mode <= 0o7777; mode++) {
      assert.equal(parseNumeric(toNumeric(mode)), mode);
      assert.equal(parseSymbolic(toSymbolic(mode)), mode);
    }
  });

  it("quotes file names for the shell", () => {
    assert.equal(quote("script.sh"), "script.sh");
    assert.equal(quote("my file"), "'my file'");
    assert.equal(quote("it's"), "'it'\\''s'");
    assert.equal(quote("-rf"), "-- -rf");
    assert.equal(quote("a\nb"), "$'a\\x0ab'");
    assert.equal(quote("a\u202eb"), "$'a\\u202eb'");
  });
});
