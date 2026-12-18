// The output forms of the Bcrypt tool, without the DOM, so the unit tests can
// run them in Node.js (tests/unit/bcrypt_htpasswd.test.ts): the hash alone, an
// htpasswd line (username:hash), or that line for a Docker Compose file, where
// every $ is written $$ so Compose does not read it as a variable.

export type Version = "2b" | "2y";
export type Output = "hash" | "htpasswd" | "compose";

export const MAX_USERNAME = 255;

// $2b$ and $2y$ give the same hash for passwords up to 72 bytes; only the
// prefix differs. Apache's htpasswd writes $2y$.
export function withVersion(hash: string, version: Version): string {
  return hash.replace(/^\$2[aby]\$/, `$${version}$`);
}

// An htpasswd username: not empty, at most 255 characters, and no colon (the
// separator), whitespace, or control characters.
export function validUsername(name: string): boolean {
  return name.length > 0 && [...name].length <= MAX_USERNAME && !/[:\s\p{Cc}]/u.test(name);
}

// The text to show and copy. A form with a username needs a valid one; the
// caller checks validUsername first.
export function format(hash: string, username: string, output: Output): string {
  if (output === "hash") return hash;
  const line = `${username}:${hash}`;
  return output === "compose" ? line.replaceAll("$", "$$$$") : line;
}
