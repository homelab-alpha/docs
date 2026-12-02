#!/usr/bin/env python3
"""Keep the lastmod date of the content pages accurate.

Hugo takes lastmod from the front matter first and from Git after that
(config/_default/hugo.toml, [frontmatter]). Git alone is not accurate enough:
moving a file, reformatting it, or changing only its URL or tags gives it a new
date, and search engines then see every page as changed (sitemap lastmod,
IndexNow). A page counts as changed when its title, its description, or its
text changes; whitespace and the other front matter do not count.

set [file ...]  Write lastmod to the front matter of the pages (default: every
                Markdown file under content/): the author date of the last
                commit that changed the page, following renames. A page with
                changes that are not committed yet gets the current time.
check <base>    For the pages changed since the base ref (for example
                origin/main), report each one whose title, description, or text
                changed while its lastmod stayed the same. Exit code 1 when
                there is one. Used by .github/scripts/lint.sh.

Standard library only; needs Git and the history of the files.

Usage:
  python3 .github/scripts/content_lastmod.py set [file ...]
  python3 .github/scripts/content_lastmod.py check origin/main
"""

import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

CONTENT = "content/"
FRONT_MATTER = re.compile(r"\A---\n(.*?\n)---\n?(.*)\Z", re.DOTALL)
LASTMOD_LINE = re.compile(r'^lastmod:[ \t]*"?([^"\n]*)"?[ \t]*\n', re.MULTILINE)


def git(*args):
    """Run git and return its output, or None when it fails."""
    result = subprocess.run(["git", *args], capture_output=True, text=True, check=False)
    return result.stdout if result.returncode == 0 else None


def split(text):
    """Return (front matter, body) of a page; the front matter is empty when there is none."""
    match = FRONT_MATTER.match(text)
    return (match.group(1), match.group(2)) if match else ("", text)


def field(front, name):
    """Return the value of a top-level front matter field, folded to one line."""
    match = re.search(rf"^{name}:(.*(?:\n[ \t]+.*)*)", front, re.MULTILINE)
    return " ".join(match.group(1).split()).strip("\"'") if match else ""


def meaning(text):
    """What counts for lastmod: the title, the description, and the text, without whitespace changes."""
    front, body = split(text)
    return (field(front, "title"), field(front, "description"), " ".join(body.split()))


def history(path):
    """Return [(author date, path at that commit, commit)] for path, newest first, following renames."""
    out = git("log", "--follow", "--format=@%H %aI", "--name-only", "--", path) or ""
    entries, commit, date = [], None, None
    for line in out.splitlines():
        if line.startswith("@"):
            commit, date = line[1:].split(" ", 1)
        elif line.strip() and commit:
            entries.append((date, line.strip(), commit))
            commit = None
    return entries


def last_change(path):
    """Return the author date of the last commit that changed the meaning of path."""
    current = Path(path).read_text(encoding="utf-8")
    entries = history(path)
    if not entries:
        return datetime.now().astimezone().isoformat(timespec="seconds")
    newest = git("show", f"{entries[0][2]}:{entries[0][1]}")
    if newest is None or meaning(newest) != meaning(current):
        # Changed in the working tree since the last commit.
        return datetime.now().astimezone().isoformat(timespec="seconds")
    for (date, old_path, commit), older in zip(entries, entries[1:] + [None]):
        if older is None:
            return date
        before = git("show", f"{older[2]}:{older[1]}")
        after = git("show", f"{commit}:{old_path}")
        if before is None or after is None or meaning(before) != meaning(after):
            return date
    return entries[-1][0]


def set_lastmod(text, date):
    """Return text with lastmod in its front matter: replaced, or added after url (else after title)."""
    front, body = split(text)
    if not front:
        return text
    line = f'lastmod: "{date}"\n'
    if LASTMOD_LINE.search(front):
        front = LASTMOD_LINE.sub(line, front, count=1)
    else:
        anchor = re.search(r"^url:.*\n", front, re.MULTILINE) or re.search(r"^title:.*\n", front, re.MULTILINE)
        at = anchor.end() if anchor else 0
        front = front[:at] + line + front[at:]
    return f"---\n{front}---\n{body}"


def content_files(paths):
    """Return the Markdown files to work on."""
    if paths:
        return [p for p in paths if p.startswith(CONTENT) and p.endswith(".md")]
    return sorted((git("ls-files", "--", f"{CONTENT}*.md") or "").split())


def run_set(paths):
    """Write lastmod to the front matter of the pages."""
    changed = 0
    for path in content_files(paths):
        text = Path(path).read_text(encoding="utf-8")
        new = set_lastmod(text, last_change(path))
        if new != text:
            Path(path).write_text(new, encoding="utf-8")
            changed += 1
    print(f"lastmod written to {changed} file(s)")
    return 0


def run_check(base):
    """Report the pages whose meaning changed since base while their lastmod did not."""
    names = git("diff", "--name-only", "--diff-filter=MR", f"{base}...HEAD", "--", f"{CONTENT}*.md")
    if names is None:
        print(f"::error title=lastmod::Could not compare with {base}")
        return 1
    failed = 0
    for path in names.split():
        old_path = path
        renamed = git("diff", "--name-status", "-M", f"{base}...HEAD", "--", path) or ""
        if renamed.startswith("R"):
            old_path = renamed.split("\t")[1]
        before = git("show", f"{base}:{old_path}")
        if before is None or not Path(path).is_file():
            continue
        after = Path(path).read_text(encoding="utf-8")
        old_lastmod = LASTMOD_LINE.search(split(before)[0])
        new_lastmod = LASTMOD_LINE.search(split(after)[0])
        if not old_lastmod or meaning(before) == meaning(after):
            continue
        if new_lastmod and new_lastmod.group(1) != old_lastmod.group(1):
            continue
        line = next((n for n, text in enumerate(after.splitlines(), 1) if text.startswith("lastmod:")), 1)
        print(
            f"{path}:{line}: the title, description, or text changed, but lastmod did not. "
            f'Set lastmod to today, for example lastmod: "{datetime.now().astimezone():%Y-%m-%d}".'
        )
        failed = 1
    return failed


def main(argv):
    """Run the command in argv."""
    if len(argv) >= 2 and argv[1] == "set":
        return run_set(argv[2:])
    if len(argv) == 3 and argv[1] == "check":
        return run_check(argv[2])
    print(__doc__, file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
