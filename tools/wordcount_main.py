#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""wordcount_main.py — счётчик видимых слов в <main> собранных страниц сайта.

Использует ТУ ЖЕ логику извлечения текста, что и similarity_check.py
(MainTextExtractor: режет script/style/svg/nav/header/footer, берёт только <main>),
чтобы «тонкие страницы» считались одинаковым способом до и после правок.

Запуск:  python tools/wordcount_main.py <путь-к-сайту> [порог]
"""
from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from similarity_check import (  # noqa: E402
    extract_text, tokenize, find_build_dir, iter_pages, is_service_page,
    url_path_for, is_non_indexable,
)


def main(argv: list[str]) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass
    if len(argv) < 2:
        print("usage: wordcount_main.py <site_dir> [threshold]", file=sys.stderr)
        return 2
    site_dir = os.path.abspath(argv[1])
    threshold = int(argv[2]) if len(argv) > 2 else 400
    build_dir = find_build_dir(site_dir)
    if build_dir is None:
        print(f"НЕТ СБОРКИ: {site_dir}", file=sys.stderr)
        return 1
    print(f"Сборка: {build_dir}")
    rows = []
    for path in iter_pages(build_dir):
        if is_service_page(path, build_dir):
            continue
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            raw = fh.read()
        if is_non_indexable(raw):
            continue
        words = len(tokenize(extract_text(raw)))
        rows.append((words, url_path_for(build_dir, path)))
    rows.sort()
    thin = 0
    for words, url in rows:
        mark = "ТОНКАЯ" if words < threshold else "      "
        if words < threshold:
            thin += 1
        print(f"  {mark}  {words:>5}  {url}")
    print(f"\nВсего страниц: {len(rows)}; тонких (<{threshold} слов): {thin}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
