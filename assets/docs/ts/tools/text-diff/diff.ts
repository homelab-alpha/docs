// The diff of the text diff tool, without the DOM: the Myers algorithm
// ("An O(ND) Difference Algorithm and Its Variations", 1986) on lines or on
// words, and the rows of the split and unified views. Tested by
// tests/unit/text_diff.test.ts.

export type EditKind = "equal" | "delete" | "insert";

export interface Edit<T> {
  kind: EditKind;
  // The item of the original (equal, delete) or of the changed text (insert).
  value: T;
  // For "equal": the item of the changed text, which can differ when the
  // comparison ignores whitespace.
  other?: T;
}

// The most lines of a text that the tool compares, and the most changed lines
// it looks for (the D of Myers). Time grows with lines × changes and memory
// with changes², so past MAX_EDITS the changed middle shows as one block.
export const MAX_LINES = 5000;
export const MAX_EDITS = 2000;
// The most changed words that a changed line is marked by.
export const MAX_WORD_EDITS = 400;

// The shortest list of edits that turns a into b. The common start and end are
// taken off first, so a small change in a long text stays fast. With more than
// maxEdits changes, the middle is deleted and inserted as a whole, and
// "limited" is true.
export function diff<T>(
  a: readonly T[],
  b: readonly T[],
  equal: (x: T, y: T) => boolean = Object.is,
  maxEdits = Infinity,
): Edit<T>[] & { limited?: boolean } {
  let start = 0;
  while (start < a.length && start < b.length && equal(a[start] as T, b[start] as T)) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && equal(a[endA - 1] as T, b[endB - 1] as T)) {
    endA--;
    endB--;
  }
  const edits: Edit<T>[] & { limited?: boolean } = [];
  for (let i = 0; i < start; i++) edits.push({ kind: "equal", value: a[i] as T, other: b[i] as T });
  const middleA = a.slice(start, endA);
  const middleB = b.slice(start, endB);
  const middle = myers(middleA, middleB, equal, maxEdits);
  if (middle) {
    edits.push(...middle);
  } else {
    edits.limited = true;
    middleA.forEach((value) => edits.push({ kind: "delete", value }));
    middleB.forEach((value) => edits.push({ kind: "insert", value }));
  }
  for (let i = 0; i < a.length - endA; i++) {
    edits.push({ kind: "equal", value: a[endA + i] as T, other: b[endB + i] as T });
  }
  return edits;
}

function myers<T>(
  a: readonly T[],
  b: readonly T[],
  equal: (x: T, y: T) => boolean,
  maxEdits: number,
): Edit<T>[] | null {
  const n = a.length;
  const m = b.length;
  if (n === 0) return b.map((value) => ({ kind: "insert", value }));
  if (m === 0) return a.map((value) => ({ kind: "delete", value }));
  const max = n + m;
  const offset = max + 1;
  const v = new Int32Array(2 * max + 3);
  const at = (k: number) => v[k + offset] ?? 0;
  const trace: Int32Array[] = [];

  for (let d = 0; d <= max; d++) {
    if (d > maxEdits) return null;
    // Only the diagonals -d - 1 to d + 1 matter for this step; keeping just
    // those keeps the memory at O(D²) instead of O(D × (N + M)).
    trace.push(v.slice(offset - d - 1, offset + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? at(k + 1) : at(k - 1) + 1;
      let y = x - k;
      while (x < n && y < m && equal(a[x] as T, b[y] as T)) {
        x++;
        y++;
      }
      v[k + offset] = x;
      if (x >= n && y >= m) return backtrack(trace, a, b);
    }
  }
  return [];
}

function backtrack<T>(trace: Int32Array[], a: readonly T[], b: readonly T[]): Edit<T>[] {
  const edits: Edit<T>[] = [];
  let x = a.length;
  let y = b.length;
  for (let d = trace.length - 1; d >= 0; d--) {
    const v = trace[d] as Int32Array;
    const at = (k: number) => v[k + d + 1] ?? 0;
    const k = x - y;
    const prevK = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1;
    const prevX = at(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      edits.push({ kind: "equal", value: a[x - 1] as T, other: b[y - 1] as T });
      x--;
      y--;
    }
    if (d > 0) {
      if (x === prevX) edits.push({ kind: "insert", value: b[y - 1] as T });
      else edits.push({ kind: "delete", value: a[x - 1] as T });
    }
    x = prevX;
    y = prevY;
  }
  return edits.reverse();
}

// Lines compared exactly, or with the whitespace ignored: runs of spaces count
// as one, and spaces at the start and end do not count.
export function diffLines(
  a: string,
  b: string,
  ignoreWhitespace = false,
  maxEdits = MAX_EDITS,
): Edit<string>[] & { limited?: boolean } {
  const normal = (line: string) => (ignoreWhitespace ? line.trim().replace(/\s+/g, " ") : line);
  return diff(splitLines(a), splitLines(b), (x, y) => normal(x) === normal(y), maxEdits);
}

// Lines without their line ends; an empty text has no lines.
export function splitLines(text: string): string[] {
  return text === "" ? [] : text.replace(/\r\n?/g, "\n").split("\n");
}

export interface Part {
  text: string;
  changed: boolean;
}

// The words, spaces, and punctuation of two changed lines, each marked as
// changed or not.
// Unicode property escapes are ES2018; RegExp keeps them out of the ES2017
// build of esbuild.
const WORDS = new RegExp("\\s+|[\\p{L}\\p{N}_]+|[^\\s\\p{L}\\p{N}_]", "gu");

export function diffWords(a: string, b: string): { before: Part[]; after: Part[] } {
  const split = (line: string) => line.match(WORDS) ?? [];
  const before: Part[] = [];
  const after: Part[] = [];
  const add = (parts: Part[], text: string, changed: boolean) => {
    const last = parts[parts.length - 1];
    if (last && last.changed === changed) last.text += text;
    else parts.push({ text, changed });
  };
  const edits = diff(split(a), split(b), Object.is, MAX_WORD_EDITS);
  // Too many changed words: the whole line counts as changed.
  if (edits.limited) return { before: [{ text: a, changed: true }], after: [{ text: b, changed: true }] };
  for (const edit of edits) {
    if (edit.kind === "equal") {
      add(before, edit.value, false);
      add(after, edit.other ?? edit.value, false);
    } else if (edit.kind === "delete") {
      add(before, edit.value, true);
    } else {
      add(after, edit.value, true);
    }
  }
  return { before, after };
}

// A row of the split view: a line of the original on the left, a line of the
// changed text on the right, or both. Deleted and inserted lines next to each
// other are paired, so a changed line shows on one row.
export interface SplitRow {
  left?: { number: number; text: string; kind: EditKind };
  right?: { number: number; text: string; kind: EditKind };
}

export function splitRows(edits: readonly Edit<string>[]): SplitRow[] {
  const rows: SplitRow[] = [];
  let left = 0;
  let right = 0;
  let i = 0;
  while (i < edits.length) {
    const edit = edits[i] as Edit<string>;
    if (edit.kind === "equal") {
      rows.push({
        left: { number: ++left, text: edit.value, kind: "equal" },
        right: { number: ++right, text: edit.other ?? edit.value, kind: "equal" },
      });
      i++;
      continue;
    }
    const deleted: string[] = [];
    const inserted: string[] = [];
    while (i < edits.length && edits[i]?.kind === "delete") deleted.push((edits[i++] as Edit<string>).value);
    while (i < edits.length && edits[i]?.kind === "insert") inserted.push((edits[i++] as Edit<string>).value);
    for (let j = 0; j < Math.max(deleted.length, inserted.length); j++) {
      const row: SplitRow = {};
      const before = deleted[j];
      const after = inserted[j];
      if (before !== undefined) row.left = { number: ++left, text: before, kind: "delete" };
      if (after !== undefined) row.right = { number: ++right, text: after, kind: "insert" };
      rows.push(row);
    }
  }
  return rows;
}

// A row of the unified view: one line with its number in the original, in the
// changed text, or in both.
export interface UnifiedRow {
  kind: EditKind;
  before?: number;
  after?: number;
  text: string;
}

export function unifiedRows(edits: readonly Edit<string>[]): UnifiedRow[] {
  let before = 0;
  let after = 0;
  return edits.map((edit) => {
    if (edit.kind === "equal")
      return { kind: "equal", before: ++before, after: ++after, text: edit.other ?? edit.value };
    if (edit.kind === "delete") return { kind: "delete", before: ++before, text: edit.value };
    return { kind: "insert", after: ++after, text: edit.value };
  });
}

// The number of inserted and deleted lines.
export function summary(edits: readonly Edit<unknown>[]): { inserted: number; deleted: number } {
  let inserted = 0;
  let deleted = 0;
  for (const edit of edits) {
    if (edit.kind === "insert") inserted++;
    if (edit.kind === "delete") deleted++;
  }
  return { inserted, deleted };
}
