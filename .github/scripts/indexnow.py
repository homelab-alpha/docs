#!/usr/bin/env python3
"""Tell search engines through IndexNow which URLs of the site changed.

IndexNow (https://www.indexnow.org) lets a site report new, changed, and
removed URLs to Bing and the other search engines that take part, so they do
not have to wait for the next crawl. The Build & Deploy workflow uses two
commands:

changes  Compare the sitemaps of the built site with the live sitemaps, before
         the deploy. Write the URLs that are new, have another lastmod, or are
         gone to the output file, as one line of JSON. A live sitemap that cannot be read counts
         as empty only when it returns 404 (the first deploy); any other error
         prints an empty list, so nothing is reported by mistake.
submit   Send the URLs in $INDEXNOW_URLS (JSON) to the IndexNow API, after the
         deploy. The key file must be live first: the search engine reads it to
         check that the request comes from the owner of the site.

A failed request is a warning, not an error: the site is already deployed, and
the search engines still find the changes in the sitemaps.

The key is public by design; it is the name and the content of the key file in
static/. Standard library only.

Usage:
  python3 .github/scripts/indexnow.py changes <site folder> <output file>
  INDEXNOW_KEY=... INDEXNOW_URLS='[...]' python3 .github/scripts/indexnow.py submit
"""

import json
import os
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urlsplit

ENDPOINT = "https://api.indexnow.org/indexnow"
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
# Each URL goes to the deploy job in an environment variable. Linux limits one
# variable to 128 KiB, so stay well below it. The site has a few hundred URLs.
MAX_URLS = 1000
TIMEOUT = 30
USER_AGENT = "homelab-alpha-docs-indexnow/1.0"


def warn(title, message):
    """Print a GitHub Actions warning."""
    print(f"::warning title={title}::{message}")


def fetch(url):
    """Return the body of url as bytes, or None for a 404."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        if error.code == 404:
            return None
        raise


def parse_urlset(data):
    """Map each <loc> of a sitemap to its <lastmod> (empty when absent)."""
    entries = {}
    for url in ET.fromstring(data).findall("sm:url", NS):
        loc = (url.findtext("sm:loc", "", NS) or "").strip()
        if loc:
            entries[loc] = (url.findtext("sm:lastmod", "", NS) or "").strip()
    return entries


def sitemap_locs(data):
    """Return the sitemaps listed in a sitemap index."""
    root = ET.fromstring(data)
    return [(s.findtext("sm:loc", "", NS) or "").strip() for s in root.findall("sm:sitemap", NS)]


def built_sitemaps(site):
    """Read the sitemaps of the built site: {sitemap URL: {loc: lastmod}}."""
    index = (site / "sitemap.xml").read_bytes()
    root = ET.fromstring(index)
    if root.tag.endswith("urlset"):
        # A site with one language has no sitemap index.
        return {"": parse_urlset(index)}
    result = {}
    for loc in sitemap_locs(index):
        path = site / urlsplit(loc).path.lstrip("/")
        result[loc] = parse_urlset(path.read_bytes())
    return result


def changes(site):
    """Return the URLs that are new, changed, or gone compared with the live site."""
    built = built_sitemaps(site)
    urls = []
    for sitemap_url, new in built.items():
        old = {}
        if sitemap_url:
            data = fetch(sitemap_url)
            if data is not None:
                old = parse_urlset(data)
        urls += [loc for loc, lastmod in new.items() if old.get(loc) != lastmod]
        urls += [loc for loc in old if loc not in new]
    return sorted(set(urls))


def submit(key, urls):
    """Send urls to the IndexNow API; problems are warnings."""
    hosts = {urlsplit(u).netloc for u in urls}
    if len(hosts) != 1:
        warn("IndexNow", f"The URLs must have one host, not {sorted(hosts)}; nothing was sent")
        return
    host = hosts.pop()
    key_location = f"https://{host}/{key}.txt"

    # The search engine checks the key file, so it must be live with the key.
    try:
        live_key = (fetch(key_location) or b"").decode("utf-8").strip()
    except (urllib.error.URLError, OSError) as error:
        warn("IndexNow", f"Could not read the key file {key_location}: {error}; nothing was sent")
        return
    if live_key != key:
        warn("IndexNow", f"The key file {key_location} does not hold the key; nothing was sent")
        return

    body = json.dumps({"host": host, "key": key, "keyLocation": key_location, "urlList": urls}).encode("utf-8")
    request = urllib.request.Request(
        ENDPOINT,
        data=body,
        method="POST",
        headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": USER_AGENT},
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
            # 200: received; 202: received, the key is checked later.
            print(f"::notice title=IndexNow::✅ Sent {len(urls)} URL(s), HTTP {response.status}")
    except urllib.error.HTTPError as error:
        # 400 bad request, 403 key not valid, 422 URL not of this host, 429 too many requests.
        warn("IndexNow", f"The API answered HTTP {error.code} {error.reason}")
    except (urllib.error.URLError, OSError) as error:
        warn("IndexNow", f"Could not reach the API: {error}")


def run_changes(site, output):
    """Write the changed URLs of the site to output as JSON."""
    try:
        urls = changes(site)
    except (urllib.error.URLError, OSError, ET.ParseError) as error:
        warn("IndexNow", f"Could not compare the sitemaps: {error}; no URLs will be sent")
        urls = []
    if len(urls) > MAX_URLS:
        warn("IndexNow", f"{len(urls)} URLs changed; only the first {MAX_URLS} are sent")
        urls = urls[:MAX_URLS]
    output.write_text(json.dumps(urls, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{len(urls)} changed URL(s)")
    for url in urls:
        print(url)
    return 0


def run_submit():
    """Check $INDEXNOW_KEY and $INDEXNOW_URLS, then send the URLs."""
    key = os.environ.get("INDEXNOW_KEY", "")
    if not key.isalnum() or not 8 <= len(key) <= 128:
        print("::error title=IndexNow::INDEXNOW_KEY must be 8 to 128 letters or digits")
        return 1
    try:
        urls = json.loads(os.environ.get("INDEXNOW_URLS") or "[]")
    except json.JSONDecodeError:
        print("::error title=IndexNow::INDEXNOW_URLS is not valid JSON")
        return 1
    if not isinstance(urls, list) or not all(isinstance(u, str) and u.startswith("https://") for u in urls):
        print("::error title=IndexNow::INDEXNOW_URLS must be a list of https:// URLs")
        return 1
    if not urls:
        print("::notice title=IndexNow::No changed URLs; nothing to send")
        return 0
    submit(key, urls[:MAX_URLS])
    return 0


def main(argv):
    """Run the command in argv."""
    command = argv[1] if len(argv) > 1 else ""
    if command == "changes" and len(argv) == 4:
        return run_changes(Path(argv[2]), Path(argv[3]))
    if command == "submit":
        return run_submit()
    print(__doc__, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
