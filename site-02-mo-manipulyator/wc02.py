#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Считает слова видимого текста в <main> каждой собранной страницы site-02.
Метод идентичен tools/similarity_check.py (тот же экстрактор и токенайзер)."""
import os
import sys

sys.path.insert(0, r"C:\Users\kamne\Downloads\kran-network-v3\tools")
from similarity_check import (  # noqa: E402
    extract_text, tokenize, url_path_for, is_service_page, iter_pages, is_non_indexable,
)

for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8")
    except Exception:
        pass

BUILD = r"C:\Users\kamne\Downloads\kran-network-v3\site-02-mo-manipulyator\app\.output\public"
rows = []
for fp in iter_pages(BUILD):
    if is_service_page(fp, BUILD):
        continue
    raw = open(fp, encoding="utf-8", errors="replace").read()
    if is_non_indexable(raw):
        continue
    n = len(tokenize(extract_text(raw)))
    rows.append((n, url_path_for(BUILD, fp)))
rows.sort()
thin = 0
for n, url in rows:
    mark = "ТОНКАЯ" if n < 400 else "      "
    if n < 400:
        thin += 1
    print(f"{mark} {n:>5}  {url}")
print(f"\nВсего страниц: {len(rows)}; тонких (<400 слов): {thin}")
