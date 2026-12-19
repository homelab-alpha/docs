// Unit tests of the relative date of a docs page (assets/docs/ts/lib/relative_time.ts).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { relativeTime } from "../../assets/docs/ts/lib/relative_time.ts";

const NOW = new Date("2026-12-19T12:00:00Z");
const ago = (seconds: number) => new Date(NOW.getTime() - seconds * 1000);

describe("relative time", () => {
  it("speaks English and Dutch", () => {
    assert.equal(relativeTime(ago(9 * 86400), NOW, "en"), "9 days ago");
    assert.equal(relativeTime(ago(9 * 86400), NOW, "nl"), "9 dagen geleden");
    assert.equal(relativeTime(ago(86400), NOW, "en"), "yesterday");
    assert.equal(relativeTime(ago(86400), NOW, "nl"), "gisteren");
  });

  it("picks the largest whole unit", () => {
    assert.equal(relativeTime(ago(30), NOW, "en"), "30 seconds ago");
    assert.equal(relativeTime(ago(5 * 60), NOW, "en"), "5 minutes ago");
    assert.equal(relativeTime(ago(3 * 3600), NOW, "en"), "3 hours ago");
    assert.equal(relativeTime(ago(65 * 86400), NOW, "en"), "2 months ago");
    assert.equal(relativeTime(ago(2 * 365 * 86400), NOW, "nl"), "2 jaar geleden");
    assert.equal(relativeTime(NOW, NOW, "en"), "now");
  });

  it("gives nothing for a date that cannot be read", () => {
    assert.equal(relativeTime(new Date("not a date"), NOW, "en"), "");
  });
});
