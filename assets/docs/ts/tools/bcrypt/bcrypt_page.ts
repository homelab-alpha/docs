// Bcrypt tool (layouts/_shortcodes/bcrypt.html): make a bcrypt hash, check a
// password against one, and take a hash apart. The hash can be shown as an
// htpasswd line or for Docker Compose, as $2b$ or $2y$ (htpasswd.ts): those
// change only the text, so they need no new hash. The work runs in a Web Worker
// (bcrypt_worker.ts, its URL in the data-worker attribute), so the page stays
// responsive and "Cancel" can end it. The texts come from the data-i18n
// attribute (i18n keys bcrypt_*). Every value goes into the page as text,
// never as HTML. The shared safety rules are in security-shared/guard.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { startWorker } from "../../lib/trusted_worker.ts";
import { fill } from "../../lib/text.ts";
import { parse, tooLong } from "../security-shared/bcrypt.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import { format, validUsername, withVersion, type Output, type Version } from "./htpasswd.ts";
import type { Answer, Job } from "./bcrypt_worker.ts";

export const DEFAULT_COST = 10;
export const MIN_COST = 4;
export const MAX_COST = 15;
// From this cost the tool warns that it takes seconds; below 10 that it is
// too fast for passwords today.
export const SLOW_COST = 14;
export const WEAK_COST = 10;

// A job for the worker without its number (Omit does not spread over a union).
type Message = Job extends infer J ? (J extends Job ? Omit<J, "id"> : never) : never;

const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");

document.querySelectorAll<HTMLElement>(".bcrypt-tool").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const labels = { copied: text("copied"), failed: text("copy_failed") };
  const workerUrl = root.dataset["worker"] ?? "";
  const username = required<HTMLInputElement>(root, ".bcrypt-username");
  const password = required<HTMLInputElement>(root, ".bcrypt-password");
  const radios = [...root.querySelectorAll<HTMLInputElement>('.bcrypt-choices input[type="radio"]')];
  const outputNote = required(root, ".bcrypt-output-note");
  const cost = required<HTMLInputElement>(root, ".bcrypt-cost");
  const costValue = required(root, ".bcrypt-cost-value");
  const costNote = required(root, ".bcrypt-cost-note");
  const lengthNote = required(root, ".bcrypt-length-note");
  const hashButton = required<HTMLButtonElement>(root, ".bcrypt-hash");
  const cancel = required<HTMLButtonElement>(root, ".bcrypt-cancel");
  const busy = required(root, ".bcrypt-busy");
  const result = required(root, ".bcrypt-result");
  const resultCode = required(root, ".bcrypt-result code");
  const took = required(root, ".bcrypt-took");
  const checkPassword = required<HTMLInputElement>(root, ".bcrypt-check-password");
  const stored = required<HTMLInputElement>(root, ".bcrypt-stored");
  const checkButton = required<HTMLButtonElement>(root, ".bcrypt-check");
  const verdict = required(root, ".bcrypt-verdict");
  const error = required(root, ".bcrypt-error");
  const parts = required(root, ".bcrypt-parts");
  const part = (key: string) => required(root, `.bcrypt-parts [data-part="${key}"] td`);

  let worker: Worker | null = null;
  let job = 0;
  // The newest hash as made ($2b$), and the text shown and copied.
  let made = "";
  let current = "";

  const choice = (name: string) => radios.find((r) => r.name.endsWith(`-${name}`) && r.checked)?.value ?? "";

  // Shows the newest hash in the chosen version and output form; with an
  // htpasswd form and no valid username, it shows the error instead.
  function showResult(): void {
    if (made === "") return;
    const version = (choice("version") || "2b") as Version;
    const output = (choice("output") || "hash") as Output;
    const hashed = withVersion(made, version);
    const name = username.value.trim();
    const needsName = output !== "hash";
    showError(needsName && !validUsername(name) ? "bcrypt_error_username" : "");
    current = needsName && !validUsername(name) ? "" : format(hashed, name, output);
    resultCode.textContent = current;
    outputNote.textContent = text(`bcrypt_output_note_${output}`);
    stored.value = hashed;
    showParts();
  }

  const rounds = (n: number) => numberFormat.format(2 ** n);

  function showCost(): void {
    const n = Number(cost.value);
    costValue.textContent = fill(text("bcrypt_cost_value"), { 0: n, 1: rounds(n) });
    const note = n >= SLOW_COST ? "bcrypt_cost_slow" : n < WEAK_COST ? "bcrypt_cost_weak" : "";
    costNote.textContent = note ? text(note) : "";
    costNote.hidden = note === "";
  }

  function showLength(): void {
    lengthNote.hidden = !tooLong(password.value) && !tooLong(checkPassword.value);
  }

  function showParts(): void {
    const value = stored.value.trim();
    const p = value === "" ? null : parse(value);
    parts.hidden = p === null;
    if (!p) return;
    part("version").textContent = p.version;
    part("cost").textContent = fill(text("bcrypt_cost_value"), { 0: p.cost, 1: rounds(p.cost) });
    part("salt").textContent = p.salt;
    part("hash").textContent = p.hash;
  }

  function setBusy(on: boolean): void {
    busy.hidden = !on;
    cancel.hidden = !on;
    hashButton.disabled = on;
    checkButton.disabled = on;
  }

  function showError(key: string): void {
    error.textContent = key ? text(key) : "";
    error.hidden = key === "";
  }

  function stop(): void {
    worker?.terminate();
    worker = null;
    job++;
    setBusy(false);
  }

  function run(message: Message, done: (answer: Answer) => void): void {
    stop();
    try {
      worker = startWorker(workerUrl);
    } catch {
      showError("bcrypt_error_worker");
      return;
    }
    const id = ++job;
    worker.addEventListener("message", (event: MessageEvent<Answer>) => {
      if (event.data.id !== id) return;
      stop();
      done(event.data);
    });
    worker.addEventListener("error", () => {
      stop();
      showError("bcrypt_error_worker");
    });
    setBusy(true);
    worker.postMessage({ ...message, id } as Job);
  }

  hashButton.addEventListener("click", () => {
    showError("");
    if (password.value === "") {
      showError("bcrypt_error_empty");
      return;
    }
    run({ mode: "hash", password: password.value, cost: Number(cost.value) }, (answer) => {
      if (answer.mode !== "hash") {
        showError("bcrypt_error_worker");
        return;
      }
      made = answer.hash;
      result.hidden = false;
      took.textContent = fill(text("bcrypt_took"), { 0: numberFormat.format(Math.round(answer.ms)) });
      verdict.hidden = true;
      showResult();
    });
  });

  checkButton.addEventListener("click", () => {
    showError("");
    verdict.hidden = true;
    if (!parse(stored.value)) {
      showError("bcrypt_error_hash");
      return;
    }
    run({ mode: "check", password: checkPassword.value, stored: stored.value.trim() }, (answer) => {
      if (answer.mode !== "check") {
        showError("bcrypt_error_worker");
        return;
      }
      verdict.textContent = fill(text(answer.match ? "bcrypt_match" : "bcrypt_no_match"), {
        0: numberFormat.format(Math.round(answer.ms)),
      });
      verdict.classList.toggle("is-match", answer.match);
      verdict.hidden = false;
    });
  });

  cancel.addEventListener("click", stop);
  username.addEventListener("input", showResult);
  radios.forEach((radio) => radio.addEventListener("change", showResult));
  cost.addEventListener("input", showCost);
  password.addEventListener("input", showLength);
  checkPassword.addEventListener("input", showLength);
  stored.addEventListener("input", () => {
    verdict.hidden = true;
    showParts();
  });
  root.querySelectorAll<HTMLElement>(".bcrypt-show").forEach((button) => {
    const field = required<HTMLInputElement>(root, `#${button.getAttribute("aria-controls") ?? ""}`);
    button.addEventListener("click", () => {
      const visible = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(visible));
      field.type = visible ? "text" : "password";
    });
  });
  copyButton(required(root, ".bcrypt-result .tool-calc-copy"), () => current, labels);

  function clear(): void {
    stop();
    made = "";
    current = "";
    for (const field of [username, password, checkPassword, stored]) field.value = "";
    resultCode.textContent = "";
    result.hidden = true;
    verdict.hidden = true;
    parts.hidden = true;
    showError("");
  }

  // Start from the defaults of the page, not from what a browser restores.
  function start(): void {
    clear();
    cost.value = String(DEFAULT_COST);
    radios.forEach((radio) => (radio.checked = radio.defaultChecked));
    root.querySelectorAll<HTMLElement>(".bcrypt-show").forEach((button) => {
      button.setAttribute("aria-pressed", "false");
      const field = root.querySelector<HTMLInputElement>(`#${button.getAttribute("aria-controls") ?? ""}`);
      if (field) field.type = "password";
    });
    showCost();
    showLength();
  }
  startSecurityTool(root, { start, clear });
});
