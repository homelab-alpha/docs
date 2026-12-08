// Crontab calculator (layouts/_shortcodes/cron_calculator.html). It parses a
// cron expression the way Vixie cron and cronie do, explains it in words, and
// lists the next runs in the time zone of the browser. The texts come from the
// data-i18n attribute (i18n keys cron_*); month and day names come from Intl.
(() => {
  const roots = document.querySelectorAll(".cron-calc");
  if (roots.length === 0) return;

  const lang = document.documentElement.lang || "en";
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const FIELDS = [
    { key: "minute", min: 0, max: 59 },
    { key: "hour", min: 0, max: 23 },
    { key: "dom", min: 1, max: 31 },
    { key: "month", min: 1, max: 12, names: MONTHS, offset: 1 },
    { key: "dow", min: 0, max: 7, names: DAYS, offset: 0 },
  ];
  const SPECIALS = {
    "@yearly": "0 0 1 1 *",
    "@annually": "0 0 1 1 *",
    "@monthly": "0 0 1 * *",
    "@weekly": "0 0 * * 0",
    "@daily": "0 0 * * *",
    "@midnight": "0 0 * * *",
    "@hourly": "0 * * * *",
  };
  const RUNS = 5;
  // The longest expression the input takes (maxlength in the shortcode).
  const MAX_LENGTH = 256;
  const YEARS_AHEAD = 5;

  // Fallbacks for older browsers (Intl.ListFormat: Safari 14.1, dateStyle:
  // Safari 14.1): a plain comma list and an explicit date format.
  const listFormat =
    typeof Intl.ListFormat === "function"
      ? new Intl.ListFormat(lang, { style: "long", type: "conjunction" })
      : { format: (items) => items.join(", ") };
  const ordinalRules =
    typeof Intl.PluralRules === "function"
      ? new Intl.PluralRules(lang, { type: "ordinal" })
      : { select: () => "other" };
  const monthName = (n) => new Date(2000, n - 1, 1).toLocaleString(lang, { month: "long" });
  // 2 January 2000 was a Sunday.
  const dayName = (n) => new Date(2000, 0, 2 + (n % 7)).toLocaleString(lang, { weekday: "long" });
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
  // Element.replaceChildren is Safari 14+; append is older.
  const setChildren = (element, ...children) => {
    element.textContent = "";
    element.append(...children);
  };
  const pad = (n) => String(n).padStart(2, "0");

  // Replace {name} placeholders in a template.
  const fill = (template, values) =>
    template.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));
  const capitalize = (text) => text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);

  class CronError extends Error {
    constructor(field, token) {
      super(token);
      this.field = field;
      this.token = token;
    }
  }

  // One number or name of a field.
  function parseNumber(text, field) {
    if (/^\d+$/.test(text)) {
      const n = Number(text);
      if (n >= field.min && n <= field.max) return n;
    } else if (field.names) {
      const index = field.names.indexOf(text.toUpperCase());
      if (index >= 0) return index + field.offset;
    }
    throw new CronError(field.key, text);
  }

  // A field: a list of items, each "*", "n", "a-b", with an optional "/step".
  function parseField(text, field) {
    const items = [];
    const values = new Set();
    for (const part of text.split(",")) {
      const match = /^([^/]+)(?:\/(\d+))?$/.exec(part);
      if (!match) throw new CronError(field.key, part || ",");
      const [, base, stepText] = match;
      const step = stepText === undefined ? 1 : Number(stepText);
      if (step < 1 || step > field.max) throw new CronError(field.key, part);
      let item;
      if (base === "*") {
        item = { type: "all", from: field.min, to: field.key === "dow" ? 6 : field.max, step };
      } else if (base.includes("-")) {
        const [a, b, extra] = base.split("-");
        if (extra !== undefined) throw new CronError(field.key, part);
        const from = parseNumber(a, field);
        const to = parseNumber(b, field);
        if (from > to) throw new CronError(field.key, part);
        item = { type: "range", from, to, step };
      } else {
        const from = parseNumber(base, field);
        // "n/step" runs from n to the end of the field.
        item = stepText === undefined ? { type: "value", from } : { type: "range", from, to: field.max, step };
      }
      if (item.type === "value") {
        values.add(field.key === "dow" ? item.from % 7 : item.from);
      } else {
        for (let n = item.from; n <= item.to; n += item.step) values.add(field.key === "dow" ? n % 7 : n);
      }
      items.push(item);
    }
    const every = items.length === 1 && items[0].type === "all" && items[0].step === 1;
    // Vixie cron: a day field that starts with "*" does not restrict the day,
    // so the other day field decides on its own.
    return { key: field.key, items, values, every, star: text.startsWith("*") };
  }

  function parse(expression) {
    const text = expression.trim();
    if (text.startsWith("@")) {
      const lower = text.toLowerCase();
      if (lower === "@reboot") return { reboot: true };
      if (!(lower in SPECIALS)) throw new CronError(null, text);
      return { ...parse(SPECIALS[lower]), special: SPECIALS[lower] };
    }
    const parts = text.split(/\s+/);
    if (parts.length !== 5) return { count: text === "" ? 0 : parts.length };
    return { fields: parts.map((part, i) => parseField(part, FIELDS[i])) };
  }

  // Words for one field, for example "every 2nd hour from 0 through 20".
  function describeField(field, t) {
    const unit = t[`cron_unit_${field.key}`];
    const each = t[`cron_each_${field.key}`];
    const name = (n) => (field.key === "month" ? monthName(n) : field.key === "dow" ? dayName(n) : String(n));
    const ordinal = (n) => n + (t[`cron_ordinal_${ordinalRules.select(n)}`] || t.cron_ordinal_other);
    const values = field.items.filter((item) => item.type === "value").map((item) => name(item.from));
    const phrases = [];
    if (values.length > 0) phrases.push(fill(t[`cron_value_${field.key}`], { 0: listFormat.format(values) }));
    for (const item of field.items) {
      if (item.type === "value") continue;
      const whole = item.type === "all";
      const words = { each, unit, n: ordinal(item.step), a: name(item.from), b: name(item.to) };
      if (whole) phrases.push(item.step === 1 ? `${each} ${unit}` : fill(t.cron_step, words));
      else phrases.push(fill(item.step === 1 ? t.cron_range : t.cron_range_step, words));
    }
    return listFormat.format(phrases);
  }

  function describe(fields, t) {
    const [minute, hour, dom, month, dow] = fields;
    const single = (field) => field.items.every((item) => item.type === "value");
    let text;
    if (single(minute) && minute.items.length === 1 && single(hour) && hour.items.length <= 6) {
      const m = minute.items[0].from;
      const times = [...hour.values].sort((a, b) => a - b).map((h) => `${pad(h)}:${pad(m)}`);
      text = fill(t.cron_desc_at_time, { 0: listFormat.format(times) });
    } else {
      text = fill(t.cron_desc_at, { 0: describeField(minute, t) });
      if (!hour.every) text += ` ${fill(t.cron_desc_past, { 0: describeField(hour, t) })}`;
    }
    if (!dom.every && !dow.every) {
      const template = dom.star || dow.star ? t.cron_desc_on_and : t.cron_desc_on_or;
      text += ` ${fill(template, { 0: describeField(dom, t), 1: describeField(dow, t) })}`;
    } else if (!dom.every) {
      text += ` ${fill(t.cron_desc_on, { 0: describeField(dom, t) })}`;
    } else if (!dow.every) {
      text += ` ${fill(t.cron_desc_on, { 0: describeField(dow, t) })}`;
    }
    if (!month.every) text += ` ${fill(t.cron_desc_in, { 0: describeField(month, t) })}`;
    return `${capitalize(text)}.`;
  }

  // The next runs after now, found by skipping whole months, days, and hours.
  function nextRuns(fields) {
    const [minute, hour, dom, month, dow] = fields;
    const runs = [];
    const date = new Date();
    date.setSeconds(0, 0);
    date.setMinutes(date.getMinutes() + 1);
    const end = new Date(date);
    end.setFullYear(end.getFullYear() + YEARS_AHEAD);
    while (runs.length < RUNS && date < end) {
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

  // The field under the caret, for the labels below the input.
  function fieldAt(text, caret) {
    let index = -1;
    const pattern = /\S+/g;
    let match;
    while ((match = pattern.exec(text))) {
      index += 1;
      if (caret >= match.index && caret <= match.index + match[0].length) return index;
      if (caret < match.index) return -1;
    }
    return -1;
  }

  roots.forEach((root) => {
    const t = JSON.parse(root.dataset.i18n);
    const input = root.querySelector(".tool-calc-input");
    const result = root.querySelector(".tool-calc-result");
    const error = root.querySelector(".tool-calc-error");
    const labels = root.querySelectorAll(".cron-calc-fields li");
    const next = root.querySelector(".cron-calc-next");
    const list = root.querySelector(".cron-calc-runs");
    const zone = root.querySelector(".cron-calc-zone");

    zone.textContent = fill(t.cron_time_zone, { 0: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" });

    function showError(message, field) {
      error.textContent = message;
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      result.textContent = "";
      next.hidden = true;
      labels.forEach((label) => label.classList.toggle("is-invalid", label.dataset.field === field));
    }

    // An empty input is not an error: a muted hint, no red text.
    function showEmpty() {
      result.textContent = t.cron_empty;
      result.classList.add("is-empty");
      next.hidden = true;
    }

    function update() {
      error.hidden = true;
      result.classList.remove("is-empty");
      input.removeAttribute("aria-invalid");
      labels.forEach((label) => label.classList.remove("is-invalid"));
      let parsed;
      try {
        parsed = parse(input.value);
      } catch (e) {
        if (!(e instanceof CronError)) throw e;
        if (e.field === null) showError(fill(t.cron_error_special, { 0: e.token }));
        else showError(fill(t.cron_error_field, { 0: t[`cron_field_${e.field}`], 1: e.token }), e.field);
        return;
      }
      if (parsed.reboot) {
        result.textContent = t.cron_reboot;
        next.hidden = true;
        return;
      }
      if (!parsed.fields) {
        if (parsed.count === 0) showEmpty();
        else showError(fill(t.cron_error_count, { 0: parsed.count }));
        return;
      }
      result.textContent = describe(parsed.fields, t);
      if (parsed.special) result.textContent += ` ${fill(t.cron_same_as, { 0: parsed.special })}`;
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
        item.textContent = t.cron_no_runs;
        list.append(item);
      }
      next.hidden = false;
    }

    function markField() {
      const active = fieldAt(input.value, input.selectionStart ?? -1);
      labels.forEach((label, i) =>
        label.classList.toggle("is-active", i === active && document.activeElement === input),
      );
    }

    // A shared link: #5_4_*_*_* (spaces as underscores), as on crontab.guru.
    // Only the characters of a cron expression, and not more than the input
    // takes; anything else (a heading anchor, a malformed link) is ignored.
    function readHash() {
      const raw = location.hash.slice(1);
      if (!raw || raw.length > MAX_LENGTH * 3) return;
      let hash;
      try {
        hash = decodeURIComponent(raw).replace(/_/g, " ");
      } catch (e) {
        return;
      }
      if (hash.length > MAX_LENGTH || !/^[\w*/,@ -]+$/.test(hash)) return;
      try {
        const parsed = parse(hash);
        if (parsed.fields || parsed.reboot) input.value = hash;
      } catch (e) {
        // Not a cron expression.
      }
    }

    function writeHash() {
      // A cron expression has only characters that are valid in a fragment.
      const value = input.value.trim().replace(/\s+/g, "_");
      if (/^[\w*/,@-]*$/.test(value)) history.replaceState(null, "", value ? `#${value}` : location.pathname);
    }

    // The clear button (and Escape) empties the input.
    const clear = root.querySelector(".tool-calc-clear");
    const syncClear = () => (clear.hidden = input.value === "");
    clear.addEventListener("click", () => {
      input.value = "";
      update();
      syncClear();
      if (roots.length === 1) writeHash();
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
      if (roots.length === 1) writeHash();
    });
    ["keyup", "click", "focus", "blur", "select"].forEach((type) => input.addEventListener(type, markField));
    root.querySelectorAll(".tool-calc-chip[data-value]").forEach((chip) =>
      chip.addEventListener("click", () => {
        input.value = chip.dataset.value;
        update();
        syncClear();
        if (roots.length === 1) writeHash();
      }),
    );

    // Start from the default of the page: a browser can restore what was in
    // the input before a reload, such as an empty input after "clear". Only a
    // link in the address bar wins over the default.
    input.value = input.defaultValue;
    if (roots.length === 1) readHash();
    update();
    syncClear();
    root.hidden = false;
  });
})();
