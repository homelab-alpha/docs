// Password Strength (layouts/_shortcodes/password_strength.html). Every change
// analyses the password again, after a short pause while typing. The word list
// comes from the params of js.Build (no network request); the texts come from
// the data-i18n attribute (i18n keys strength_* and time_*). Every value goes
// into the page as text, never as HTML. The logic is in strength.ts; the
// shared safety rules are in security-shared/guard.ts.
/*! The common passwords: SecLists, Copyright (c) 2018 Daniel Miessler, MIT License,
 *  https://github.com/danielmiessler/SecLists (assets/docs/data/seclists/LICENSE). */
import { commonPasswords } from "@params";
import { required, texts } from "../../lib/dom.ts";
import { fill } from "../../lib/text.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import { QUANTUM_BITS } from "../token-generator/token.ts";
import { ATTACKS, analyse, dictionary, duration, score, seconds, tips, type Attack, type Match } from "./strength.ts";

const words = dictionary(commonPasswords);
const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");
const bitsFormat = new Intl.NumberFormat(document.documentElement.lang || "en", { maximumFractionDigits: 0 });
const plural = new Intl.PluralRules(document.documentElement.lang || "en");

document.querySelectorAll<HTMLElement>(".password-strength").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const input = required<HTMLInputElement>(root, ".password-strength-field input");
  const show = required(root, ".password-strength-show");
  const stats = required(root, ".password-strength-stats");
  const meter = required(root, ".password-strength-meter");
  const verdict = required(root, ".password-strength-verdict");
  const results = required(root, ".password-strength-results");
  const quantum = required(root, ".password-strength-quantum");
  const pool = required(root, ".password-strength-pool");
  const marked = required(root, ".password-strength-marked");
  const patternList = required(root, ".password-strength-patterns");
  const patternNote = required(root, ".password-strength-patterns-note");
  const tipList = required(root, ".password-strength-tips");
  const tipGroup = required(root, ".password-strength-tips-group");
  let timer = 0;

  const bits = (value: number) => fill(text("strength_bits"), { 0: bitsFormat.format(value) });
  const visible = () => show.getAttribute("aria-pressed") === "true";

  function time(value: number): string {
    const { key, count } = duration(value);
    if (key === "time_instant" || key === "time_forever") return text(key);
    const form = plural.select(count) === "one" ? "one" : "other";
    return fill(text(`${key}_${form}`), { 0: numberFormat.format(count) });
  }

  function describe(match: Match): string {
    const kind = text(`strength_kind_${match.kind}`);
    const length = fill(text("strength_chars"), { 0: numberFormat.format([...match.token].length) });
    const parts = [kind];
    if (match.rank !== undefined) parts.push(fill(text("strength_rank"), { 0: numberFormat.format(match.rank) }));
    if (match.l33t) parts.push(text("strength_l33t"));
    parts.push(length);
    if (visible()) parts.push(match.token);
    return parts.join(" · ");
  }

  function render(): void {
    const password = input.value;
    const a = analyse(password, words);
    stats.textContent = fill(text("strength_chars"), { 0: numberFormat.format(a.length) });
    if (a.length === 0) {
      meter.dataset["score"] = "";
      verdict.textContent = text("strength_empty");
      results.hidden = true;
      marked.replaceChildren();
      patternList.replaceChildren();
      tipList.replaceChildren();
      return;
    }
    const level = score(a.bits);
    meter.dataset["score"] = String(level);
    verdict.textContent = `${text(`strength_score_${level}`)} · ${bits(a.bits)}`;
    required(results, '[data-value="patterns"]').textContent = bits(a.bits);
    required(results, '[data-value="random"]').textContent = bits(a.bruteBits);
    required(results, '[data-value="grover"]').textContent = bits(a.bits / 2);
    quantum.textContent = fill(text(a.bits >= QUANTUM_BITS ? "strength_quantum_yes" : "strength_quantum_no"), {
      0: QUANTUM_BITS,
    });
    (Object.keys(ATTACKS) as Attack[]).forEach((attack) => {
      required(results, `[data-attack="${attack}"]`).textContent = time(seconds(a.bits, attack));
    });
    results.querySelectorAll<HTMLElement>("[data-set]").forEach((item) => {
      const on = a.sets[item.dataset["set"] as keyof typeof a.sets];
      item.classList.toggle("is-on", on);
    });
    pool.textContent = fill(text("strength_pool"), { 0: numberFormat.format(a.pool) });

    const found = a.cover.filter((m) => m.kind !== "random");
    // The marked password, only while it is shown.
    marked.hidden = !visible();
    marked.replaceChildren(
      ...(visible()
        ? a.cover.map((m) => {
            const span = document.createElement(m.kind === "random" ? "span" : "mark");
            span.textContent = m.token;
            if (m.kind !== "random") span.dataset["kind"] = m.kind;
            return span;
          })
        : []),
    );
    patternList.replaceChildren(
      ...found.map((m) => {
        const li = document.createElement("li");
        li.dataset["kind"] = m.kind;
        li.textContent = describe(m);
        return li;
      }),
    );
    patternNote.textContent =
      found.length === 0 ? text("strength_patterns_none") : visible() ? "" : text("strength_patterns_hidden");
    patternNote.hidden = patternNote.textContent === "";

    const list = tips(a);
    tipGroup.hidden = list.length === 0;
    tipList.replaceChildren(
      ...list.map((key) => {
        const li = document.createElement("li");
        li.textContent = text(key);
        return li;
      }),
    );
    results.hidden = false;
  }

  const later = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(render, 120);
  };

  function clear(): void {
    window.clearTimeout(timer);
    input.value = "";
    render();
  }

  input.addEventListener("input", later);
  show.addEventListener("click", () => {
    const on = !visible();
    show.setAttribute("aria-pressed", String(on));
    input.type = on ? "text" : "password";
    render();
  });

  // Start from an empty, hidden field, not from what a browser restores.
  function start(): void {
    input.value = "";
    input.type = "password";
    show.setAttribute("aria-pressed", "false");
    render();
  }
  startSecurityTool(root, { start, clear });
});
