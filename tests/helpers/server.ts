// A small static file server for the built site, with gzip, so Lighthouse
// measures it like a real host.

import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import http from "node:http";
import type { Server } from "node:http";
import path from "node:path";
import { createGzip } from "node:zlib";

import { PORT, SITE_DIR } from "./config.ts";

const TYPES: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

const COMPRESS = new Set([".css", ".html", ".js", ".json", ".svg", ".txt", ".webmanifest", ".xml"]);

// The site root, with a separator at the end, so "/site-other" does not count
// as inside "/site".
const ROOT = path.resolve(SITE_DIR) + path.sep;

// The URL path of a request as a clean absolute path ("/a/b/"), or null when it
// cannot be decoded. It never starts with "//", so it is always a local path.
function cleanPath(urlPath: string | undefined): string | null {
  let p: string;
  try {
    p = decodeURIComponent(String(urlPath).split(/[?#]/)[0] ?? "");
  } catch {
    return null;
  }
  const clean = path.posix.normalize("/" + p.replace(/\\/g, "/")).replace(/^\/+/, "/");
  return p.endsWith("/") && !clean.endsWith("/") ? clean + "/" : clean;
}

// The file or folder for a clean path, or null when it is outside the site.
function sitePath(clean: string): string | null {
  const file = path.resolve(ROOT, "." + clean);
  return file === ROOT.slice(0, -1) || file.startsWith(ROOT) ? file : null;
}

// Map a URL path to a file in the site, or null.
export function resolveFile(urlPath: string | undefined): string | null {
  const clean = cleanPath(urlPath);
  const file = clean === null ? null : sitePath(clean);
  if (file === null) return null;
  if (existsSync(file) && statSync(file).isDirectory()) {
    const index = path.join(file, "index.html");
    return existsSync(index) ? index : null;
  }
  return existsSync(file) ? file : null;
}

// Start the server. Resolves to the server; close it with server.close().
export function startServer(): Promise<Server> {
  if (!existsSync(SITE_DIR)) {
    throw new Error(`Built site not found: ${SITE_DIR}. Build it first or set SITE_DIR.`);
  }
  const server = http.createServer((req, res) => {
    let file = resolveFile(req.url);
    let status = 200;
    if (!file) {
      // resolveFile serves a folder without a trailing slash from its
      // index.html, so the server needs no redirect (and sends none: a
      // redirect target from the request URL is an open redirect).
      file = path.join(SITE_DIR, "404.html");
      status = 404;
    }
    const ext = path.extname(file);
    const headers: Record<string, string> = {
      "Content-Type": TYPES[ext] || "application/octet-stream",
      "Cache-Control": "max-age=3600",
    };
    const gzip = COMPRESS.has(ext) && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
    if (gzip) headers["Content-Encoding"] = "gzip";
    res.writeHead(status, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream(file);
    (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
  });
  return new Promise((resolve) => server.listen(PORT, "localhost", () => resolve(server)));
}

// Whether the build has the landing page at / (development build).
export function buildHasLanding(): boolean {
  const index = path.join(SITE_DIR, "index.html");
  return existsSync(index) && /landing-hero/.test(readFileSync(index, "utf8"));
}

export const origin = `http://localhost:${PORT}`;
