import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GROUPS, convert, words, type CaseKey } from "../../assets/docs/ts/tools/case-converter/case.ts";

const SAMPLE = "lorem ipsum dolor sit amet";

describe("case converter", () => {
  it("splits text, camelCase, and acronyms into words", () => {
    assert.deepEqual(words(SAMPLE), ["lorem", "ipsum", "dolor", "sit", "amet"]);
    assert.deepEqual(words("userAccountId"), ["user", "account", "id"]);
    assert.deepEqual(words("HTTPServerError"), ["http", "server", "error"]);
    assert.deepEqual(words("MAX_RETRY_COUNT"), ["max", "retry", "count"]);
    assert.deepEqual(words("docker-compose.yml"), ["docker", "compose", "yml"]);
    assert.deepEqual(words("v2Api"), ["v2", "api"]);
    assert.deepEqual(words("  --  "), []);
  });

  it("keeps letters outside ASCII in a word", () => {
    assert.deepEqual(words("café crème"), ["café", "crème"]);
    assert.equal(convert("éénPersoon", "snake"), "één_persoon");
  });

  it("writes every case of the sample", () => {
    const expected: Record<CaseKey, string> = {
      lower: "lorem ipsum dolor sit amet",
      upper: "LOREM IPSUM DOLOR SIT AMET",
      sentence: "Lorem ipsum dolor sit amet",
      capital: "Lorem Ipsum Dolor Sit Amet",
      title: "Lorem Ipsum Dolor Sit Amet",
      no: "lorem ipsum dolor sit amet",
      camel: "loremIpsumDolorSitAmet",
      pascal: "LoremIpsumDolorSitAmet",
      flat: "loremipsumdolorsitamet",
      snake: "lorem_ipsum_dolor_sit_amet",
      constant: "LOREM_IPSUM_DOLOR_SIT_AMET",
      param: "lorem-ipsum-dolor-sit-amet",
      header: "Lorem-Ipsum-Dolor-Sit-Amet",
      cobol: "LOREM-IPSUM-DOLOR-SIT-AMET",
      dot: "lorem.ipsum.dolor.sit.amet",
      path: "lorem/ipsum/dolor/sit/amet",
      inverse: "LOREM IPSUM DOLOR SIT AMET",
      mocking: "LoReM IpSuM DoLoR SiT AmEt",
      reverse: "tema tis rolod muspi merol",
    };
    for (const [key, value] of Object.entries(expected)) {
      assert.equal(convert(SAMPLE, key as CaseKey), value, key);
    }
  });

  it("keeps small words lowercase in title case, except first and last", () => {
    assert.equal(convert("a guide to the linux file system", "title"), "A Guide to the Linux File System");
    assert.equal(convert("what to look for", "title"), "What to Look For");
    assert.equal(convert("a guide to the linux file system", "capital"), "A Guide To The Linux File System");
  });

  it("swaps the case of each character in inverse case", () => {
    assert.equal(convert("Hello World", "inverse"), "hELLO wORLD");
  });

  it("reverses by character, not by UTF-16 unit", () => {
    assert.equal(convert("ab😀", "reverse"), "😀ba");
  });

  it("gives an empty result for empty text", () => {
    for (const group of GROUPS) {
      for (const key of group.cases) assert.equal(convert("", key), "", key);
    }
  });

  it("lists every case once", () => {
    const keys = GROUPS.flatMap((group) => group.cases);
    assert.equal(new Set(keys).size, keys.length);
    assert.equal(keys.length, 19);
  });
});
