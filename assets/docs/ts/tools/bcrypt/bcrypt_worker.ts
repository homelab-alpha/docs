// The Web Worker of the Bcrypt tool (layouts/_shortcodes/bcrypt.html). bcrypt
// is slow on purpose; in a worker it does not freeze the page, and the page
// can cancel it by ending the worker. The page sends a job, the worker answers
// with the result and the time it took. The worker is a file of this site
// (the CSP allows worker-src 'self' only) and keeps nothing between jobs.
// First: remove the network and code loading from this worker (worker_lockdown.ts).
import "../security-shared/worker_lockdown.ts";
import { hash, verify } from "../security-shared/bcrypt.ts";
import { randomBytes } from "../security-shared/random.ts";

export type Job =
  | { id: number; mode: "hash"; password: string; cost: number }
  | { id: number; mode: "check"; password: string; stored: string };

export type Answer =
  | { id: number; mode: "hash"; hash: string; ms: number }
  | { id: number; mode: "check"; match: boolean; ms: number }
  | { id: number; mode: "error" };

const scope = self as unknown as {
  addEventListener(type: "message", listener: (event: MessageEvent<Job>) => void): void;
  postMessage(message: Answer): void;
};

scope.addEventListener("message", (event) => {
  const job = event.data;
  const start = performance.now();
  try {
    if (job.mode === "hash") {
      const result = hash(job.password, randomBytes(16), job.cost);
      scope.postMessage({ id: job.id, mode: "hash", hash: result, ms: performance.now() - start });
    } else {
      const match = verify(job.password, job.stored);
      scope.postMessage({ id: job.id, mode: "check", match, ms: performance.now() - start });
    }
  } catch {
    scope.postMessage({ id: job.id, mode: "error" });
  }
});
