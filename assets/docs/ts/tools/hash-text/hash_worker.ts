// The Web Worker of Hash Text (layouts/_shortcodes/hash_text.html). Hashing up
// to 1 MiB with 14 algorithms takes about a second; in a worker it does not
// freeze the page, and the page ends a job that a newer text replaced. The
// worker is a file of this site (the CSP allows worker-src 'self' only) and
// keeps nothing between jobs.
// First: remove the network and code loading from this worker (worker_lockdown.ts).
import "../security-shared/worker_lockdown.ts";
import { HashError, hashAll } from "./hash.ts";

export interface HashJob {
  id: number;
  text: string;
  key: string;
}

export type HashAnswer =
  { id: number; rows: { algorithm: string; bytes: Uint8Array }[] } | { id: number; error: string };

const scope = self as unknown as {
  addEventListener(type: "message", listener: (event: MessageEvent<HashJob>) => void): void;
  postMessage(message: HashAnswer): void;
};

scope.addEventListener("message", (event) => {
  const job = event.data;
  hashAll(job.text, job.key).then(
    (rows) =>
      scope.postMessage({ id: job.id, rows: rows.map((row) => ({ algorithm: row.algorithm.id, bytes: row.bytes })) }),
    (e: unknown) => scope.postMessage({ id: job.id, error: e instanceof HashError ? e.key : "hash_error_worker" }),
  );
});
