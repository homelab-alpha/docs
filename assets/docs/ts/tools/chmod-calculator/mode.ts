// The logic of the chmod calculator, without the DOM: file modes as numbers,
// in numeric (755), symbolic (rwxr-xr-x), and command (u=rwx,g=rx,o=rx) form,
// and shell quoting of a file name. Tested by tests/unit/chmod_mode.test.ts.

export interface PermissionClass {
  key: "owner" | "group" | "others";
  letter: "u" | "g" | "o";
  bits: readonly [number, number, number];
  special: number;
  set: "s" | "t";
}

// Owner, group, and others: their letter, read/write/execute bits, and the
// special bit that shows in their execute position.
export const CLASSES: readonly PermissionClass[] = [
  { key: "owner", letter: "u", bits: [0o400, 0o200, 0o100], special: 0o4000, set: "s" },
  { key: "group", letter: "g", bits: [0o40, 0o20, 0o10], special: 0o2000, set: "s" },
  { key: "others", letter: "o", bits: [0o4, 0o2, 0o1], special: 0o1000, set: "t" },
];
export const PERMS = ["read", "write", "execute"] as const;
export const SPECIALS: readonly (readonly [number, "setuid" | "setgid" | "sticky"])[] = [
  [0o4000, "setuid"],
  [0o2000, "setgid"],
  [0o1000, "sticky"],
];

// "755", or four digits when a special bit is set ("4755").
export function toNumeric(mode: number): string {
  const octal = mode.toString(8).padStart(3, "0");
  return mode > 0o777 ? octal.padStart(4, "0") : octal;
}

export function toSymbolic(mode: number): string {
  return CLASSES.map(({ bits, special, set }) => {
    const x = mode & bits[2];
    let exec = x ? "x" : "-";
    if (mode & special) exec = x ? set : set.toUpperCase();
    return `${mode & bits[0] ? "r" : "-"}${mode & bits[1] ? "w" : "-"}${exec}`;
  }).join("");
}

export function parseNumeric(text: string): number | null {
  return /^[0-7]{3,4}$/.test(text) ? parseInt(text, 8) : null;
}

// Nine characters, or ten with the file type first (ls -l).
export function parseSymbolic(text: string): number | null {
  let value = text.trim();
  if (value.length === 10 && /^[-dlcbps]/.test(value)) value = value.slice(1);
  if (!/^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/.test(value)) return null;
  let mode = 0;
  CLASSES.forEach(({ bits, special }, i) => {
    const [r, w, x = ""] = value.slice(i * 3, i * 3 + 3);
    if (r === "r") mode |= bits[0];
    if (w === "w") mode |= bits[1];
    if ("xst".includes(x)) mode |= bits[2];
    if ("sStT".includes(x)) mode |= special;
  });
  return mode;
}

// u=rwx,g=rx,o=rx, with s and t for the special bits.
export function toCommandSymbolic(mode: number): string {
  return CLASSES.map(({ letter, bits, special, set }) => {
    let perms = "";
    if (mode & bits[0]) perms += "r";
    if (mode & bits[1]) perms += "w";
    if (mode & bits[2]) perms += "x";
    if (mode & special) perms += set;
    return `${letter}=${perms}`;
  }).join(",");
}

// Control characters and Unicode direction marks can make the shown command
// differ from the copied one ("Trojan Source"), so they are written as escapes
// in ANSI-C quotes ($'...', Bash and Zsh).
const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/;

// Quote a file name for the shell when it needs it. "--" ends the options, so
// a name that starts with "-" is not read as an option of chmod.
export function quote(name: string): string {
  let quoted: string;
  if (/^[\w./-]+$/.test(name)) {
    quoted = name;
  } else if (UNSAFE.test(name)) {
    const escaped = Array.from(name, (char) => {
      if (char === "\\" || char === "'") return `\\${char}`;
      if (!UNSAFE.test(char)) return char;
      const code = char.codePointAt(0) ?? 0;
      return code < 0x100 ? `\\x${code.toString(16).padStart(2, "0")}` : `\\u${code.toString(16).padStart(4, "0")}`;
    }).join("");
    quoted = `$'${escaped}'`;
  } else {
    quoted = `'${name.replace(/'/g, "'\\''")}'`;
  }
  return name.startsWith("-") ? `-- ${quoted}` : quoted;
}
