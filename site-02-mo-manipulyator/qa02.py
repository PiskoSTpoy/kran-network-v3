#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""QA собранной статики site-02: битые внутренние ссылки, дубли title/description,
единственность h1, валидность JSON-LD, наличие блока источников."""
import json
import os
import re
import sys
from collections import defaultdict
from html import unescape

for s in (sys.stdout, sys.stderr):
    try:
        s.reconfigure(encoding='utf-8')
    except Exception:
        pass

BUILD = r"C:\Users\kamne\Downloads\kran-network-v3\site-02-mo-manipulyator\app\.output\public"
SKIP_DIRS = {'_nuxt'}

pages = {}
for dirpath, dirnames, filenames in os.walk(BUILD):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    for fn in filenames:
        if fn.endswith('.html'):
            p = os.path.join(dirpath, fn)
            rel = os.path.relpath(p, BUILD).replace('\\', '/')
            pages[rel] = open(p, encoding='utf-8', errors='replace').read()

REDIRECT = re.compile(r'http-equiv="refresh"', re.I)
real = {k: v for k, v in pages.items() if not REDIRECT.search(v)}
redirects = {k: v for k, v in pages.items() if REDIRECT.search(v)}
service = {'404.html', '500.html', '200.html'}
real = {k: v for k, v in real.items() if os.path.basename(k) not in service}

print(f'Страниц контента: {len(real)}; редирект-заглушек: {len(redirects)}')

def url_of(rel):
    if rel.endswith('index.html'):
        return '/' + rel[:-len('index.html')]
    return '/' + rel

known = set()
for rel in pages:
    known.add(url_of(rel))
# также без завершающего слеша
known_noslash = {u.rstrip('/') or '/' for u in known}

problems = []

# --- битые внутренние ссылки ---
HREF = re.compile(r'href="(/[^"#?]*)(?:[#?][^"]*)?"')
for rel, html in real.items():
    for m in HREF.finditer(html):
        target = m.group(1)
        if target.startswith('/_nuxt') or target.endswith(('.xml', '.ico', '.txt', '.json', '.js', '.css')):
            continue
        if target in known or target.rstrip('/') in known_noslash:
            continue
        problems.append(f'БИТАЯ ССЫЛКА {target} на странице {url_of(rel)}')

# --- title / description / h1 ---
titles = defaultdict(list)
descs = defaultdict(list)
for rel, html in real.items():
    u = url_of(rel)
    t = re.search(r'<title[^>]*>(.*?)</title>', html, re.S)
    t = unescape(t.group(1)).strip() if t else ''
    d = re.search(r'<meta[^>]+name="description"[^>]+content="([^"]*)"', html)
    d = unescape(d.group(1)).strip() if d else ''
    if not t:
        problems.append(f'НЕТ TITLE: {u}')
    if not d:
        problems.append(f'НЕТ DESCRIPTION: {u}')
    if len(d) > 160:
        problems.append(f'DESCRIPTION {len(d)} симв. (>160): {u}')
    if len(t) > 70:
        problems.append(f'TITLE {len(t)} симв. (>70): {u}')
    titles[t].append(u)
    descs[d].append(u)
    h1 = re.findall(r'<h1\b', html)
    if len(h1) != 1:
        problems.append(f'H1 = {len(h1)} (нужен 1): {u}')
    if '<main' not in html:
        problems.append(f'НЕТ <main>: {u}')

for t, us in titles.items():
    if len(us) > 1:
        problems.append(f'ДУБЛЬ TITLE «{t[:50]}»: {us}')
for d, us in descs.items():
    if len(us) > 1:
        problems.append(f'ДУБЛЬ DESCRIPTION: {us}')

# --- JSON-LD ---
LD = re.compile(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', re.S)
for rel, html in real.items():
    u = url_of(rel)
    blocks = LD.findall(html)
    types = []
    for b in blocks:
        try:
            data = json.loads(unescape(b))
        except Exception as e:
            problems.append(f'JSON-LD не парсится на {u}: {e}')
            continue
        types.append(data.get('@type'))
        s = json.dumps(data, ensure_ascii=False)
        if 'AggregateRating' in s or '"Review"' in s:
            problems.append(f'ЗАПРЕЩЁННАЯ РАЗМЕТКА (Review/AggregateRating) на {u}')
    depth = u.strip('/').count('/') + (1 if u.strip('/') else 0)
    if depth >= 1 and 'BreadcrumbList' not in types:
        problems.append(f'НЕТ BreadcrumbList на вложенной {u} (есть: {types})')
    if '<details class="faq__item"' in html and 'FAQPage' not in types:
        problems.append(f'Есть FAQ-блок, но нет FAQPage: {u}')
    if u.startswith('/blog/') and u != '/blog/' and 'Article' not in types:
        problems.append(f'НЕТ Article на статье {u}')

# --- дубли id в разметке ---
ID_RE = re.compile(r'\sid="([^"]+)"')
for rel, html in real.items():
    seen = defaultdict(int)
    for i in ID_RE.findall(html):
        seen[i] += 1
    dupes = [i for i, n in seen.items() if n > 1]
    if dupes:
        problems.append(f'ДУБЛЬ id {dupes}: {url_of(rel)}')

# --- блок источников ---
for rel, html in real.items():
    u = url_of(rel)
    if 'srcbox__title' not in html:
        problems.append(f'НЕТ блока «Источники, проверено»: {u}')

# --- запрещённые классы визарда ---
for rel, html in pages.items():
    for cls in ('calc__progress', 'calc__step'):
        if cls in html:
            problems.append(f'ОСТАЛСЯ КЛАСС ВИЗАРДА {cls}: {url_of(rel)}')

if problems:
    print(f'\nПРОБЛЕМ: {len(problems)}')
    for p in problems:
        print('  •', p)
    sys.exit(1)
print('\nQA OK: битых ссылок нет, title/description уникальны, по одному h1, JSON-LD валиден, блок источников везде.')
