// Hash Text (layouts/_shortcodes/hash_text.html). Every change hashes the text
// again, after a short pause while typing. The hashing runs in a Web Worker
// (hash_worker.ts, its URL in the data-worker attribute), so a long text does
// not freeze the page; a newer change ends the running job. Without a worker
// the page hashes itself. The texts come from the data-i18n
// attribute (i18n keys hash_*). Every value goes into the page as text, never
// as HTML. The logic is in hash.ts; the shared safety rules are in
// security-shared/guard.ts.
import { copyButton, required, texts } from "../../lib/dom.ts";
import { startWorker } from "../../lib/trusted_worker.ts";
import { fill } from "../../lib/text.ts";
import { startSecurityTool } from "../security-shared/guard.ts";
import { ALGORITHMS, HashError, QUANTUM_BITS, encode, hashAll, strength, type Encoding, type Row } from "./hash.ts";
import type { HashAnswer, HashJob } from "./hash_worker.ts";

const numberFormat = new Intl.NumberFormat(document.documentElement.lang || "en");

document.querySelectorAll<HTMLElement>(".hash-text").forEach((root) => {
  const t = texts(root);
  const text = (key: string) => t[key] ?? key;
  const labels = { copied: text("copied"), failed: text("copy_failed") };
  const input = required<HTMLTextAreaElement>(root, ".hash-text-input");
  const key = required<HTMLInputElement>(root, ".hash-text-key input");
  const show = required(root, ".hash-text-show");
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  const stats = required(root, ".hash-text-stats");
  const error = required(root, ".hash-text-error");
  const body = required(root, ".hash-text-table tbody");
  const rowTemplate = required<HTMLTemplateElement>(root, "template.hash-text-row");

  // The newest hashes, kept so a change of encoding needs no new hashing.
  let rows: Row[] = [];
  // The number of the newest run, so an older (slower) result is dropped.
  let run = 0;
  let timer = 0;
  const workerUrl = root.dataset["worker"] ?? "";
  let worker: Worker | null = null;
  // Ends the waiting job, when a newer one replaces it or the page clears.
  let cancel: (() => void) | null = null;
  // Set when the worker could not load or run: the page then hashes itself.
  let broken = false;

  function stopWorker(): void {
    worker?.terminate();
    worker = null;
    cancel?.();
    cancel = null;
  }

  // The rows of a text and key: in the worker, or here when there is none.
  function compute(text: string, keyText: string, id: number): Promise<Row[]> {
    if (cancel) stopWorker();
    if (!worker && workerUrl && !broken) {
      try {
        worker = startWorker(workerUrl);
      } catch {
        worker = null;
      }
    }
    const current = worker;
    if (!current) return hashAll(text, keyText);
    return new Promise((resolve, reject) => {
      const finish = () => {
        current.removeEventListener("message", done);
        current.removeEventListener("error", failed);
        cancel = null;
      };
      // The worker failed to load or run: report it, and hash here next time.
      const failed = () => {
        finish();
        stopWorker();
        broken = true;
        reject(new HashError("hash_error_worker"));
      };
      const done = (event: MessageEvent<HashAnswer>) => {
        if (event.data.id !== id) return;
        finish();
        const answer = event.data;
        if ("error" in answer) {
          reject(new HashError(answer.error));
          return;
        }
        const keyed = keyText !== "";
        resolve(
          answer.rows.flatMap((row) => {
            const algorithm = ALGORITHMS.find((a) => a.id === row.algorithm);
            return algorithm ? [{ algorithm, bytes: row.bytes, strength: strength(algorithm, keyed) }] : [];
          }),
        );
      };
      cancel = () => {
        finish();
        reject(new HashError("hash_stale"));
      };
      current.addEventListener("message", done);
      current.addEventListener("error", failed);
      current.postMessage({ id, text, key: keyText } satisfies HashJob);
    });
  }

  const encoding = () => (radios.find((r) => r.checked)?.value ?? "hex") as Encoding;

  function strengthText(row: Row): [string, string] {
    if (row.strength.kind === "broken") return [text("hash_broken"), "is-broken"];
    if (row.strength.kind === "checksum") return [text("hash_checksum"), "is-broken"];
    const bits = row.strength.bits;
    return [fill(text("hash_bits"), { 0: bits }), bits >= QUANTUM_BITS ? "is-strong" : "is-weak"];
  }

  function showRows(): void {
    const kind = encoding();
    const keyed = key.value !== "";
    body.replaceChildren(
      ...rows.map((row) => {
        const tr = rowTemplate.content.firstElementChild?.cloneNode(true) as HTMLElement;
        const name = keyed ? fill(text("hash_hmac"), { 0: row.algorithm.label }) : row.algorithm.label;
        required(tr, "th").textContent = name;
        const value = encode(row.bytes, kind);
        required(tr, "code").textContent = value;
        const button = required(tr, ".tool-calc-copy");
        button.setAttribute("aria-label", `${text("tool_copy")}: ${name}`);
        copyButton(button, () => value, labels);
        const [label, level] = strengthText(row);
        const badge = required(tr, ".hash-text-strength");
        badge.textContent = label;
        badge.classList.add(level);
        return tr;
      }),
    );
  }

  async function render(): Promise<void> {
    const current = ++run;
    const bytes = new TextEncoder().encode(input.value).length;
    stats.textContent = `${fill(text("hash_chars"), { 0: numberFormat.format([...input.value].length) })} · ${fill(
      text("hash_bytes"),
      { 0: numberFormat.format(bytes) },
    )}`;
    let next: Row[] = [];
    let message = "";
    try {
      next = await compute(input.value, key.value, current);
    } catch (e) {
      if (!(e instanceof HashError)) throw e;
      message = text(e.key);
    }
    // A newer run replaced this one (its job was ended): show nothing.
    if (current !== run) return;
    rows = next;
    error.textContent = message;
    error.hidden = message === "";
    showRows();
  }

  const later = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void render(), 150);
  };

  function clear(): void {
    run++;
    window.clearTimeout(timer);
    stopWorker();
    rows = [];
    input.value = "";
    key.value = "";
    body.replaceChildren();
  }

  input.addEventListener("input", later);
  key.addEventListener("input", later);
  radios.forEach((radio) => radio.addEventListener("change", showRows));
  show.addEventListener("click", () => {
    const visible = show.getAttribute("aria-pressed") !== "true";
    show.setAttribute("aria-pressed", String(visible));
    key.type = visible ? "text" : "password";
  });

  // Start from the defaults of the page, not from what a browser restores.
  function start(): void {
    input.value = input.defaultValue;
    key.value = "";
    key.type = "password";
    show.setAttribute("aria-pressed", "false");
    radios.forEach((radio) => (radio.checked = radio.defaultChecked));
    void render();
  }
  startSecurityTool(root, { start, clear });
});
