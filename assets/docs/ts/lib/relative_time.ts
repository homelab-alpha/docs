// "9 days ago" in the language of the page, with the browser's own
// Intl.RelativeTimeFormat (in place of Day.js and its relativeTime plugin).
// Used by site/app.ts for the date of the last change of a docs page
// (layouts/_partials/docs/gitinfo.html); tested in tests/unit/relative_time.test.ts.

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
  ["second", 1],
];

// The time from now to a date, such as "9 days ago" or "vorige maand", or ""
// for a date that cannot be read.
export function relativeTime(date: Date, now: Date, lang: string): string {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  if (!Number.isFinite(seconds)) return "";
  const format = new Intl.RelativeTimeFormat(lang || "en", { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === "second") return format.format(Math.round(seconds / size), unit);
  }
  return "";
}
