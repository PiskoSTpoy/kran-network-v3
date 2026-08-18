"""Static-site / local-server QA crawler.

Usage:
    python check_site.py <url_or_dir> [--max-pages 200]

Crawls same-origin pages (URL mode) or all *.html files (directory mode) and reports:
broken internal links, broken images/css/js references, empty href="#", <img> without
alt, pages missing <title> or viewport meta. Exit code 1 if any problem found.
"""
import argparse
import sys
import urllib.parse
import urllib.request
from collections import deque
from html.parser import HTMLParser
from pathlib import Path

TIMEOUT = 8
SKIP_SCHEMES = ("mailto:", "tel:", "javascript:", "data:", "whatsapp:", "tg:")


class RefParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.assets, self.problems = [], [], []
        self.has_title = False
        self.has_viewport = False
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self._in_title = True
        if tag == "meta" and a.get("name", "").lower() == "viewport":
            self.has_viewport = True
        if tag == "a":
            href = (a.get("href") or "").strip()
            if href in ("", "#"):
                self.problems.append('empty href="#"')
            elif not href.lower().startswith(SKIP_SCHEMES) and not href.startswith("#"):
                self.links.append(href)
        if tag == "img":
            src = (a.get("src") or "").strip()
            if src and not src.lower().startswith(SKIP_SCHEMES):
                self.assets.append(src)
            if not (a.get("alt") or "").strip():
                self.problems.append(f"img without alt: {src[:60] or '(no src)'}")
        if tag == "link" and "stylesheet" in (a.get("rel") or ""):
            if a.get("href"):
                self.assets.append(a["href"])
        if tag == "script" and a.get("src"):
            self.assets.append(a["src"])

    def handle_data(self, data):
        if self._in_title and data.strip():
            self.has_title = True

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False


def fetch(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": "site-visual-qa/1.0"})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        ctype = r.headers.get("Content-Type", "")
        body = r.read() if "html" in ctype else b""
        return r.status, ctype, body


def check_url_mode(start: str, max_pages: int):
    origin = urllib.parse.urlsplit(start)._replace(path="", query="", fragment="").geturl()
    seen, queue, problems, checked_assets = set(), deque([start]), {}, {}
    while queue and len(seen) < max_pages:
        url = queue.popleft()
        base = url.split("#")[0]
        if base in seen:
            continue
        seen.add(base)
        page_problems = []
        try:
            status, ctype, body = fetch(base)
        except Exception as e:
            problems[base] = [f"page unreachable: {e}"]
            continue
        if status >= 400:
            problems[base] = [f"HTTP {status}"]
            continue
        if "html" not in ctype:
            continue
        p = RefParser()
        try:
            p.feed(body.decode("utf-8", "replace"))
        except Exception as e:
            page_problems.append(f"html parse error: {e}")
        if not p.has_title:
            page_problems.append("missing <title>")
        if not p.has_viewport:
            page_problems.append("missing viewport meta")
        page_problems += p.problems
        for ref in p.links + p.assets:
            absu = urllib.parse.urljoin(base, ref).split("#")[0]
            if not absu.startswith(origin):
                continue  # external links are out of scope (and slow)
            if absu in checked_assets:
                ok = checked_assets[absu]
            else:
                try:
                    st, _, _ = fetch(absu)
                    ok = st < 400
                except Exception:
                    ok = False
                checked_assets[absu] = ok
            if not ok:
                page_problems.append(f"broken ref: {ref}")
            elif ref in p.links and absu not in seen:
                queue.append(absu)
        if page_problems:
            problems[base] = sorted(set(page_problems))
    return len(seen), problems


def check_dir_mode(root: Path, max_pages: int):
    pages = list(root.rglob("*.html"))[:max_pages]
    problems = {}
    for page in pages:
        p = RefParser()
        p.feed(page.read_text(encoding="utf-8", errors="replace"))
        page_problems = []
        if not p.has_title:
            page_problems.append("missing <title>")
        if not p.has_viewport:
            page_problems.append("missing viewport meta")
        page_problems += p.problems
        for ref in p.links + p.assets:
            if "://" in ref or ref.startswith("//"):
                continue
            target = (page.parent / urllib.parse.unquote(ref.split("#")[0].split("?")[0])).resolve()
            if ref.startswith("/"):
                target = (root / urllib.parse.unquote(ref.lstrip("/").split("#")[0].split("?")[0])).resolve()
            if target.is_dir():
                target = target / "index.html"
            if not target.exists():
                page_problems.append(f"broken ref: {ref}")
        if page_problems:
            problems[str(page.relative_to(root))] = sorted(set(page_problems))
    return len(pages), problems


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("target")
    ap.add_argument("--max-pages", type=int, default=200)
    args = ap.parse_args()

    if args.target.startswith("http"):
        n, problems = check_url_mode(args.target, args.max_pages)
    else:
        root = Path(args.target)
        if not root.is_dir():
            sys.exit(f"Not a directory or URL: {args.target}")
        n, problems = check_dir_mode(root, args.max_pages)

    print(f"pages checked: {n}")
    if not problems:
        print("CLEAN: no problems found")
        return
    total = sum(len(v) for v in problems.values())
    print(f"PROBLEMS: {total} on {len(problems)} pages\n")
    for page, items in problems.items():
        print(page)
        for it in items:
            print(f"  - {it}")
    sys.exit(1)


if __name__ == "__main__":
    main()
