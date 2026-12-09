// Crontab calculator (layouts/_shortcodes/cron_calculator.html). It explains a
// cron expression in words and lists the next runs in the time zone of the
// browser. The texts come from the data-i18n attribute (i18n keys cron_*);
// month and day names come from Intl. The logic is in cron.ts.
import { required, setChildren, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { CronError, describe, fieldAt, fromHash, nextRuns, parse, toHash, type Parsed } from "./cron.ts";

const roots = document.querySelectorAll<HTMLElement>(".cron-calc");
const lang = document.documentElement.lang || "en";

// dateStyle is Safari 14.1+; older browsers get an explicit date format.
const dateFormat = (() => {
  const format = new Intl.DateTimeFormat(lang, { dateStyle: "full", timeStyle: "short" });
  if (format.resolvedOptions().dateStyle) return format;
  return new Intl.DateTimeFormat(lang, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
})();

roots.forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const input = required<HTMLInputElement>(root, ".tool-calc-input");
  const result = required(root, ".tool-calc-result");
  const error = required(root, ".tool-calc-error");
  const labels = root.querySelectorAll<HTMLElement>(".cron-calc-fields li");
  const next = required(root, ".cron-calc-next");
  const list = required(root, ".cron-calc-runs");
  const zone = required(root, ".cron-calc-zone");
  const clear = required(root, ".tool-calc-clear");

  zone.textContent = fill(text("cron_time_zone"), { 0: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" });

  function showError(message: string, field?: string): void {
    error.textContent = message;
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    result.textContent = "";
    next.hidden = true;
    labels.forEach((label) => label.classList.toggle("is-invalid", label.dataset["field"] === field));
  }

  // An empty input is not an error: a muted hint, no red text.
  function showEmpty(): void {
    result.textContent = text("cron_empty");
    result.classList.add("is-empty");
    next.hidden = true;
  }

  function update(): void {
    error.hidden = true;
    result.classList.remove("is-empty");
    input.removeAttribute("aria-invalid");
    labels.forEach((label) => label.classList.remove("is-invalid"));
    let parsed: Parsed;
    try {
      parsed = parse(input.value);
    } catch (e) {
      if (!(e instanceof CronError)) throw e;
      if (e.field === null) showError(fill(text("cron_error_special"), { 0: e.token }));
      else showError(fill(text("cron_error_field"), { 0: text(`cron_field_${e.field}`), 1: e.token }), e.field);
      return;
    }
    if (parsed.kind === "reboot") {
      result.textContent = text("cron_reboot");
      next.hidden = true;
      return;
    }
    if (parsed.kind === "count") {
      if (parsed.count === 0) showEmpty();
      else showError(fill(text("cron_error_count"), { 0: parsed.count }));
      return;
    }
    result.textContent = describe(parsed.fields, { t, lang });
    if (parsed.special) result.textContent += ` ${fill(text("cron_same_as"), { 0: parsed.special })}`;
    const runs = nextRuns(parsed.fields);
    setChildren(
      list,
      ...runs.map((run) => {
        const item = document.createElement("li");
        const time = document.createElement("time");
        time.dateTime = run.toISOString();
        time.textContent = dateFormat.format(run);
        item.append(time);
        return item;
      }),
    );
    if (runs.length === 0) {
      const item = document.createElement("li");
      item.textContent = text("cron_no_runs");
      list.append(item);
    }
    next.hidden = false;
  }

  function markField(): void {
    const active = fieldAt(input.value, input.selectionStart ?? -1);
    labels.forEach((label, i) => label.classList.toggle("is-active", i === active && document.activeElement === input));
  }

  function writeHash(): void {
    if (roots.length !== 1) return;
    const value = toHash(input.value);
    if (value !== null) history.replaceState(null, "", value ? `#${value}` : location.pathname);
  }

  // The clear button (and Escape) empties the input.
  const syncClear = () => (clear.hidden = input.value === "");
  clear.addEventListener("click", () => {
    input.value = "";
    update();
    syncClear();
    writeHash();
    input.focus();
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && input.value !== "") {
      event.preventDefault();
      clear.click();
    }
  });

  input.addEventListener("input", () => {
    update();
    markField();
    syncClear();
    writeHash();
  });
  ["keyup", "click", "focus", "blur", "select"].forEach((type) => input.addEventListener(type, markField));
  root.querySelectorAll<HTMLElement>(".tool-calc-chip[data-value]").forEach((chip) =>
    chip.addEventListener("click", () => {
      input.value = chip.dataset["value"] ?? "";
      update();
      syncClear();
      writeHash();
    }),
  );

  // Start from the default of the page: a browser can restore what was in the
  // input before a reload, such as an empty input after "clear". Only a link
  // in the address bar wins over the default.
  input.value = input.defaultValue;
  if (roots.length === 1) {
    const shared = fromHash(location.hash.slice(1));
    if (shared !== null) input.value = shared;
  }
  update();
  syncClear();
  root.hidden = false;
});
