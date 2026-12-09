import assert from "node:assert/strict";
import { describe as suite, it } from "node:test";
import { loadTexts } from "../helpers/i18n.ts";
import {
  CronError,
  describe,
  fieldAt,
  fromHash,
  nextRuns,
  parse,
  toHash,
  type Fields,
} from "../../assets/docs/ts/tools/cron-calculator/cron.ts";

const en = { t: loadTexts("en"), lang: "en" };

function fields(expression: string): Fields {
  const parsed = parse(expression);
  assert.equal(parsed.kind, "fields");
  return parsed.fields;
}

suite("cron parse", () => {
  it("parses five fields", () => {
    const [minute, hour, dom, month, dow] = fields("*/15 9-17 1,15 JAN-MAR mon-fri");
    assert.deepEqual([...minute.values], [0, 15, 30, 45]);
    assert.equal(hour.values.size, 9);
    assert.deepEqual([...dom.values], [1, 15]);
    assert.deepEqual([...month.values], [1, 2, 3]);
    assert.deepEqual([...dow.values], [1, 2, 3, 4, 5]);
  });

  it("treats 7 as Sunday", () => {
    assert.deepEqual([...fields("0 0 * * 7")[4].values], [0]);
  });

  it("knows the @ keywords", () => {
    const parsed = parse("@daily");
    assert.equal(parsed.kind, "fields");
    assert.equal(parsed.kind === "fields" && parsed.special, "0 0 * * *");
    assert.deepEqual(parse("@reboot"), { kind: "reboot" });
    assert.throws(() => parse("@sometimes"), CronError);
  });

  it("counts the fields of an incomplete expression", () => {
    assert.deepEqual(parse(""), { kind: "count", count: 0 });
    assert.deepEqual(parse("* * *"), { kind: "count", count: 3 });
  });

  it("names the field of an error", () => {
    for (const [expression, field, token] of [
      ["60 * * * *", "minute", "60"],
      ["* 24 * * *", "hour", "24"],
      ["* * 0 * *", "dom", "0"],
      ["* * * 13 *", "month", "13"],
      ["* * * * 8", "dow", "8"],
      ["* 5-2 * * *", "hour", "5-2"],
      ["*/0 * * * *", "minute", "*/0"],
    ] as const) {
      assert.throws(
        () => parse(expression),
        (error) => error instanceof CronError && error.field === field && error.token === token,
      );
    }
  });
});

suite("cron describe", () => {
  it("explains common expressions", () => {
    assert.equal(describe(fields("30 4 * * *"), en), "At 04:30.");
    assert.equal(describe(fields("0 9 * * 1-5"), en), "At 09:00 on every day-of-week from Monday through Friday.");
    assert.equal(describe(fields("*/5 * * * *"), en), "At every 5th minute.");
  });
});

suite("cron next runs", () => {
  it("finds the next runs after a moment", () => {
    const after = new Date(2026, 0, 1, 12, 0);
    const runs = nextRuns(fields("0 9 * * 1"), after, 3);
    assert.deepEqual(
      runs.map((run) => [run.getFullYear(), run.getMonth() + 1, run.getDate(), run.getHours(), run.getMinutes()]),
      [
        [2026, 1, 5, 9, 0],
        [2026, 1, 12, 9, 0],
        [2026, 1, 19, 9, 0],
      ],
    );
  });

  it("runs on either day field when both are restricted (Vixie cron)", () => {
    const after = new Date(2026, 0, 1, 0, 0);
    const days = nextRuns(fields("0 0 13 * 5"), after, 3).map((run) => run.getDate());
    // Friday 2 January, Friday 9 January, Tuesday 13 January.
    assert.deepEqual(days, [2, 9, 13]);
  });

  it("finds no run for a date that never comes", () => {
    assert.deepEqual(nextRuns(fields("0 0 30 2 *"), new Date(2026, 0, 1)), []);
  });
});

suite("cron helpers", () => {
  it("finds the field under the caret", () => {
    assert.equal(fieldAt("5 4 * * *", 0), 0);
    assert.equal(fieldAt("5 4 * * *", 2), 1);
    assert.equal(fieldAt("5  4", 2), -1);
  });

  it("reads and writes shared links", () => {
    assert.equal(fromHash("5_4_*_*_*"), "5 4 * * *");
    assert.equal(fromHash("introduction"), null);
    assert.equal(fromHash("%E0%A4%A"), null);
    assert.equal(toHash(" 5  4 * * * "), "5_4_*_*_*");
    assert.equal(toHash("5 4 * * * #"), null);
  });
});
