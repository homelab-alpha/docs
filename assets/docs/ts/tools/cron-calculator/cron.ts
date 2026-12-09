// The logic of the crontab calculator, without the DOM: it parses a cron
// expression the way Vixie cron and cronie do, explains it in words, and finds
// the next runs. Tested by tests/unit/cron.test.ts.
import { fill, listFormat } from "../../lib/text.ts";

export type FieldKey = "minute" | "hour" | "dom" | "month" | "dow";

interface FieldSpec {
  key: FieldKey;
  min: number;
  max: number;
  names?: readonly string[];
  offset?: number;
}

export interface Item {
  type: "all" | "range" | "value";
  from: number;
  to: number;
  step: number;
}

export interface Field {
  key: FieldKey;
  items: Item[];
  values: Set<number>;
  // The field is "*": every value.
  every: boolean;
  // The field starts with "*" (Vixie cron: a day field that starts with "*"
  // does not restrict the day, so the other day field decides on its own).
  star: boolean;
}

export type Fields = readonly [Field, Field, Field, Field, Field];

export type Parsed =
  { kind: "fields"; fields: Fields; special?: string } | { kind: "reboot" } | { kind: "count"; count: number };

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const FIELDS: readonly FieldSpec[] = [
  { key: "minute", min: 0, max: 59 },
  { key: "hour", min: 0, max: 23 },
  { key: "dom", min: 1, max: 31 },
  { key: "month", min: 1, max: 12, names: MONTHS, offset: 1 },
  { key: "dow", min: 0, max: 7, names: DAYS, offset: 0 },
];
const SPECIALS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};
export const RUNS = 5;
// The longest expression the input takes (maxlength in the shortcode).
export const MAX_LENGTH = 256;
const YEARS_AHEAD = 5;

// An error in a field (field is null for an unknown @ keyword).
export class CronError extends Error {
  readonly field: FieldKey | null;
  readonly token: string;

  constructor(field: FieldKey | null, token: string) {
    super(token);
    this.field = field;
    this.token = token;
  }
}

// One number or name of a field.
function parseNumber(text: string, field: FieldSpec): number {
  if (/^\d+$/.test(text)) {
    const n = Number(text);
    if (n >= field.min && n <= field.max) return n;
  } else if (field.names) {
    const index = field.names.indexOf(text.toUpperCase());
    if (index >= 0) return index + (field.offset ?? 0);
  }
  throw new CronError(field.key, text);
}

// A field: a list of items, each "*", "n", "a-b", with an optional "/step".
function parseField(text: string, field: FieldSpec): Field {
  const items: Item[] = [];
  const values = new Set<number>();
  for (const part of text.split(",")) {
    const match = /^([^/]+)(?:\/(\d+))?$/.exec(part);
    if (!match) throw new CronError(field.key, part || ",");
    const base = match[1] ?? "";
    const stepText = match[2];
    const step = stepText === undefined ? 1 : Number(stepText);
    if (step < 1 || step > field.max) throw new CronError(field.key, part);
    let item: Item;
    if (base === "*") {
      item = { type: "all", from: field.min, to: field.key === "dow" ? 6 : field.max, step };
    } else if (base.includes("-")) {
      const [a = "", b = "", extra] = base.split("-");
      if (extra !== undefined) throw new CronError(field.key, part);
      const from = parseNumber(a, field);
      const to = parseNumber(b, field);
      if (from > to) throw new CronError(field.key, part);
      item = { type: "range", from, to, step };
    } else {
      const from = parseNumber(base, field);
      // "n/step" runs from n to the end of the field.
      item =
        stepText === undefined
          ? { type: "value", from, to: from, step: 1 }
          : { type: "range", from, to: field.max, step };
    }
    if (item.type === "value") {
      values.add(field.key === "dow" ? item.from % 7 : item.from);
    } else {
      for (let n = item.from; n <= item.to; n += item.step) values.add(field.key === "dow" ? n % 7 : n);
    }
    items.push(item);
  }
  const first = items[0];
  const every = items.length === 1 && first?.type === "all" && first.step === 1;
  return { key: field.key, items, values, every, star: text.startsWith("*") };
}

export function parse(expression: string): Parsed {
  const text = expression.trim();
  if (text.startsWith("@")) {
    const lower = text.toLowerCase();
    if (lower === "@reboot") return { kind: "reboot" };
    const special = SPECIALS[lower];
    if (special === undefined) throw new CronError(null, text);
    const parsed = parse(special);
    return parsed.kind === "fields" ? { ...parsed, special } : parsed;
  }
  const parts = text.split(/\s+/);
  if (parts.length !== 5) return { kind: "count", count: text === "" ? 0 : parts.length };
  const fields = parts.map((part, i) => parseField(part, FIELDS[i] as FieldSpec));
  return { kind: "fields", fields: fields as unknown as Fields };
}

// The language of the descriptions: the texts (i18n keys cron_*) and the
// formats of the page language.
export interface Words {
  t: Record<string, string>;
  lang: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

function describer({ t, lang }: Words) {
  const text = (key: string) => t[key] ?? key;
  const list = listFormat(lang);
  const ordinalRules =
    typeof Intl.PluralRules === "function"
      ? new Intl.PluralRules(lang, { type: "ordinal" })
      : { select: () => "other" };
  const monthName = (n: number) => new Date(2000, n - 1, 1).toLocaleString(lang, { month: "long" });
  // 2 January 2000 was a Sunday.
  const dayName = (n: number) => new Date(2000, 0, 2 + (n % 7)).toLocaleString(lang, { weekday: "long" });

  // Words for one field, for example "every 2nd hour from 0 through 20".
  const describeField = (field: Field): string => {
    const unit = text(`cron_unit_${field.key}`);
    const each = text(`cron_each_${field.key}`);
    const name = (n: number) => (field.key === "month" ? monthName(n) : field.key === "dow" ? dayName(n) : String(n));
    // An empty suffix falls back to "other", as before.
    const ordinal = (n: number) => n + (t[`cron_ordinal_${ordinalRules.select(n)}`] || text("cron_ordinal_other"));
    const values = field.items.filter((item) => item.type === "value").map((item) => name(item.from));
    const phrases: string[] = [];
    if (values.length > 0) phrases.push(fill(text(`cron_value_${field.key}`), { 0: list.format(values) }));
    for (const item of field.items) {
      if (item.type === "value") continue;
      const words = { each, unit, n: ordinal(item.step), a: name(item.from), b: name(item.to) };
      if (item.type === "all") phrases.push(item.step === 1 ? `${each} ${unit}` : fill(text("cron_step"), words));
      else phrases.push(fill(item.step === 1 ? text("cron_range") : text("cron_range_step"), words));
    }
    return list.format(phrases);
  };
  return { text, list, describeField };
}

// The expression in words, as one sentence.
export function describe(fields: Fields, words: Words): string {
  const { text, list, describeField } = describer(words);
  const [minute, hour, dom, month, dow] = fields;
  const single = (field: Field) => field.items.every((item) => item.type === "value");
  const firstMinute = minute.items[0];
  let sentence: string;
  if (single(minute) && minute.items.length === 1 && firstMinute && single(hour) && hour.items.length <= 6) {
    const m = firstMinute.from;
    const times = [...hour.values].sort((a, b) => a - b).map((h) => `${pad(h)}:${pad(m)}`);
    sentence = fill(text("cron_desc_at_time"), { 0: list.format(times) });
  } else {
    sentence = fill(text("cron_desc_at"), { 0: describeField(minute) });
    if (!hour.every) sentence += ` ${fill(text("cron_desc_past"), { 0: describeField(hour) })}`;
  }
  if (!dom.every && !dow.every) {
    const template = dom.star || dow.star ? text("cron_desc_on_and") : text("cron_desc_on_or");
    sentence += ` ${fill(template, { 0: describeField(dom), 1: describeField(dow) })}`;
  } else if (!dom.every) {
    sentence += ` ${fill(text("cron_desc_on"), { 0: describeField(dom) })}`;
  } else if (!dow.every) {
    sentence += ` ${fill(text("cron_desc_on"), { 0: describeField(dow) })}`;
  }
  if (!month.every) sentence += ` ${fill(text("cron_desc_in"), { 0: describeField(month) })}`;
  return `${sentence.charAt(0).toLocaleUpperCase(words.lang)}${sentence.slice(1)}.`;
}

// The next runs after a moment (default: now), in local time, found by
// skipping whole months, days, and hours.
export function nextRuns(fields: Fields, after: Date = new Date(), count: number = RUNS): Date[] {
  const [minute, hour, dom, month, dow] = fields;
  const runs: Date[] = [];
  const date = new Date(after);
  date.setSeconds(0, 0);
  date.setMinutes(date.getMinutes() + 1);
  const end = new Date(date);
  end.setFullYear(end.getFullYear() + YEARS_AHEAD);
  while (runs.length < count && date < end) {
    if (!month.values.has(date.getMonth() + 1)) {
      date.setMonth(date.getMonth() + 1, 1);
      date.setHours(0, 0, 0, 0);
      continue;
    }
    const domMatch = dom.values.has(date.getDate());
    const dowMatch = dow.values.has(date.getDay());
    const dayMatch = dom.star || dow.star ? domMatch && dowMatch : domMatch || dowMatch;
    if (!dayMatch) {
      date.setDate(date.getDate() + 1);
      date.setHours(0, 0, 0, 0);
      continue;
    }
    if (!hour.values.has(date.getHours())) {
      date.setHours(date.getHours() + 1, 0, 0, 0);
      continue;
    }
    if (minute.values.has(date.getMinutes())) runs.push(new Date(date));
    date.setMinutes(date.getMinutes() + 1, 0, 0);
  }
  return runs;
}

// The index of the field under the caret, or -1 between fields.
export function fieldAt(text: string, caret: number): number {
  let index = -1;
  const pattern = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    index += 1;
    if (caret >= match.index && caret <= match.index + match[0].length) return index;
    if (caret < match.index) return -1;
  }
  return -1;
}

// A shared link: #5_4_*_*_* (spaces as underscores), as on crontab.guru. Only
// the characters of a cron expression, and not more than the input takes;
// anything else (a heading anchor, a malformed link) gives null.
export function fromHash(raw: string): string | null {
  if (!raw || raw.length > MAX_LENGTH * 3) return null;
  let hash: string;
  try {
    hash = decodeURIComponent(raw).replace(/_/g, " ");
  } catch {
    return null;
  }
  if (hash.length > MAX_LENGTH || !/^[\w*/,@ -]+$/.test(hash)) return null;
  try {
    const parsed = parse(hash);
    return parsed.kind === "count" ? null : hash;
  } catch {
    return null;
  }
}

// The hash for an expression, or null when it has characters that are not
// valid in a fragment.
export function toHash(expression: string): string | null {
  const value = expression.trim().replace(/\s+/g, "_");
  return /^[\w*/,@-]*$/.test(value) ? value : null;
}
