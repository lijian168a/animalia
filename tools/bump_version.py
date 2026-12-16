#!/usr/bin/env python3
"""Bump Animalia APP_VERSION / BUILD without touching historical records.

Usage:
  python tools/bump_version.py              # patch +1, build date today, counter +1
  python tools/bump_version.py --dry-run
  python tools/bump_version.py --version 10.9.691 --build 2026-12-15-429

Run before tools/release.ps1 -DocsUpdated.  Historical AGENTS change records are
never rewritten; only the current-version block in AGENTS section 22 and the
current status line in 交接-新对话.md are updated.
"""
import argparse
import datetime
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHELL = os.path.join(ROOT, "预览", "framework-shell.js")

VERSION_RE = re.compile(r"var APP_VERSION = '([^']+)'")
BUILD_RE = re.compile(r"var BUILD = '([^']+)'")

CODE_DIRS = ["gallery", "预览"]
CODE_ROOT_FILES = ["framework-shell.js", "动物分类查询.html", "manifest.webmanifest", "sw.js"]


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def iter_code_files():
    seen = set()
    for d in CODE_DIRS:
        base = os.path.join(ROOT, d)
        for dirpath, _, filenames in os.walk(base):
            for name in filenames:
                if name.endswith((".html", ".js", ".webmanifest")):
                    p = os.path.join(dirpath, name)
                    if p not in seen:
                        seen.add(p)
                        yield p
    for name in CODE_ROOT_FILES:
        p = os.path.join(ROOT, name)
        if os.path.isfile(p) and p not in seen:
            seen.add(p)
            yield p


def bump_docs(old_v, old_b, new_v, new_b, dry):
    changed = []
    # 交接: current status only (replace all current references)
    handoff = os.path.join(ROOT, "交接-新对话.md")
    if os.path.isfile(handoff):
        s = read(handoff)
        n = s.replace(old_v, new_v).replace(old_b, new_b)
        if n != s:
            changed.append("交接-新对话.md")
            if not dry:
                write(handoff, n)
    # AGENTS: only section 22 (current version rule block), keep history intact
    agents = os.path.join(ROOT, "AGENTS.md")
    if os.path.isfile(agents):
        s = read(agents)
        start = s.find("## 22.")
        end = s.find("## 23.", start + 1)
        if start >= 0 and end > start:
            block = s[start:end].replace(old_v, new_v).replace(old_b, new_b)
            n = s[:start] + block + s[end:]
            if n != s:
                changed.append("AGENTS.md (§22)")
                if not dry:
                    write(agents, n)
    return changed


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--version")
    parser.add_argument("--build")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    shell = read(SHELL)
    mv, mb = VERSION_RE.search(shell), BUILD_RE.search(shell)
    if not mv or not mb:
        print("FAIL: APP_VERSION / BUILD not found in 预览/framework-shell.js")
        return 1
    old_v, old_b = mv.group(1), mb.group(1)
    m = re.match(r"^(\d+)\.(\d+)\.(\d+)$", old_v)
    if not m:
        print("FAIL: unexpected APP_VERSION:", old_v)
        return 1
    new_v = args.version or "%s.%s.%d" % (m.group(1), m.group(2), int(m.group(3)) + 1)
    bm = re.match(r"^(\d{4}-\d{2}-\d{2})-(\d+)$", old_b)
    today = datetime.date.today().isoformat()
    if args.build:
        new_b = args.build
    elif bm and bm.group(1) == today:
        new_b = "%s-%d" % (today, int(bm.group(2)) + 1)
    else:
        new_b = "%s-1" % today
    if not re.match(r"^\d+\.\d+\.\d+$", new_v):
        print("FAIL: bad --version", new_v)
        return 1
    if not re.match(r"^\d{4}-\d{2}-\d{2}-\d+$", new_b):
        print("FAIL: bad --build", new_b)
        return 1
    if new_v == old_v and new_b == old_b:
        print("Nothing to do:", old_v, old_b)
        return 0

    changed = []
    for p in iter_code_files():
        s = read(p)
        n = s.replace(old_v, new_v).replace(old_b, new_b)
        if n != s:
            changed.append(os.path.relpath(p, ROOT))
            if not args.dry_run:
                write(p, n)
    docs = bump_docs(old_v, old_b, new_v, new_b, args.dry_run)

    print("bump: %s / %s -> %s / %s%s" % (old_v, old_b, new_v, new_b, "  (dry-run)" if args.dry_run else ""))
    print("code files:", len(changed))
    for p in changed:
        print("  " + p)
    print("docs:", ", ".join(docs) if docs else "(none)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
