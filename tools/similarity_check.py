#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
similarity_check.py — гейт межсайтовой похожести сети kran-network-v3.

ЗАЧЕМ. Сеть из региональных сайтов одной тематики живёт ровно до тех пор, пока
поисковик не признал её аффилиатом. Один из главных машинных признаков аффилиата —
совпадающий текст на страницах разных доменов. Этот скрипт измеряет его числом,
а не на глаз, и годится как гейт в CI: exit code 1 = сеть склеивается.

ЧТО ДЕЛАЕТ.
  1. Находит СОБРАННЫЙ (не исходный) вывод каждого сайта. Сеть разноплатформенная:
     Astro (dist), Eleventy (_site), Nuxt (.output/public), SvelteKit (build или
     .svelte-kit/output/prerendered/pages), Next.js (out или .next/server/app).
     Каталог определяется по факту наличия HTML, а не по конфигу.
  2. Достаёт из каждой страницы ВИДИМЫЙ ОСНОВНОЙ текст. Вырезаются script/style/
     noscript/svg/template/iframe/head, а также сквозной каркас — nav, footer,
     header и элементы с role=navigation|banner|contentinfo|search. Если у страницы
     есть <main>, берётся только его содержимое. Без этого общий шаблон сети дал бы
     ложное срабатывание на любых двух страницах.
  3. Режет текст на 6-граммы слов и считает попарную похожесть
        sim(A,B) = |shingles(A) ∩ shingles(B)| / min(|shingles(A)|, |shingles(B)|)
     Знаменатель — МЕНЬШЕЕ множество (не объединение): так короткая страница,
     целиком вложенная в длинную, честно получает 1.0, а не маскируется размером.
  4. Сравнивает пары страниц в одном из двух режимов:
       МЕЖсайтовый (по умолчанию) — признак аффилиата: один текст на двух доменах.
       ВНУТРИсайтовый (--intra)   — признак дорвея: комбинаторные «услуга × округ»
                                    страницы, отличающиеся только топонимом.
     Это два разных дефекта, и их нельзя мерить одним прогоном: межсайтовый режим
     внутрисайтовые пары игнорирует, поэтому дорвейная склейка внутри сайта жила бы
     незамеченной при зелёном гейте.
  5. Печатает пары выше порога по убыванию + сводку (по парам сайтов / по сайтам).

EXIT CODE.
  0 — превышений нет и все девять сайтов реально измерены.
  1 — есть пары выше порога, ЛИБО у какого-то сайта нет собранного вывода
      (непроверенный сайт — это не «зелено», это слепая зона).
  2 — ошибка запуска (корень не найден и т.п.).

ЗАПУСК.
  python tools/similarity_check.py                      # межсайтовый гейт
  python tools/similarity_check.py --intra              # внутрисайтовый гейт
  python tools/similarity_check.py --intra --site site-01-moscow-avtokran
  python tools/similarity_check.py --threshold 0.15 --top 60
  python tools/similarity_check.py --json report.json
Только стандартная библиотека Python 3.
"""

from __future__ import annotations

import argparse
import hashlib
import html
import json
import os
import re
import sys
import time
from collections import defaultdict
from html.parser import HTMLParser

# ─────────────────────────────── КОНСТАНТЫ ────────────────────────────────

#: Порог похожести. Пара страниц с sim >= THRESHOLD считается склейкой.
#: 0.25 = четверть 6-грамм короткой страницы дословно встречается на другом сайте.
#: Осмысленный текст двух независимых авторов на одну тему даёт 0.02–0.08.
#: Это порог МЕЖсайтового режима (аффилиат-риск) — разные юрлица, ноль оправданий на совпадение.
THRESHOLD = 0.25

#: Порог для --intra (внутрисайтовый, дорвей-риск услуга×округ и т.п.), если --threshold не задан
#: явно. Выше межсайтового: один и тот же сайт легитимно переиспользует общие интерактивные
#: виджеты (калькулятор/матрица с фиксированными регуляторными числами, блок Sources с одинаковыми
#: подписями цитат при совпадении набора норм) — это не дорвей, а нормальная переиспользуемость
#: компонента. Значение и обоснование — из razvivai (§1B: "Similarity within-site cap 80%").
#: Найдено на практике (Волна 17): полный <Sources> с одинаковыми подписями норм на хабе блога
#: и на самой статье давал 0.25-0.36 при межсайтовом пороге — ложное срабатывание для честного
#: сайта, где хаб и статья закономерно ссылаются на одни и те же документы.
INTRA_THRESHOLD_DEFAULT = 0.80

#: Длина словесной n-граммы. 6 слов — стандарт для детекта near-duplicate:
#: короче (3–4) ловит устойчивые термины отрасли, длиннее (8+) пропускает
#: синонимайзинг с переставленными словами.
SHINGLE_N = 6

#: Сколько пар печатать в консоль (в --json уходят все).
DEFAULT_TOP = 40

#: Каталоги сборки по приоритету. Проверяются относительно <site>/ и <site>/app/.
BUILD_DIR_CANDIDATES = (
    "dist",                                 # Astro, Vite
    "_site",                                # Eleventy
    "build",                                # SvelteKit adapter-static
    "out",                                  # Next.js static export
    ".output/public",                       # Nuxt / Nitro static
    ".svelte-kit/output/prerendered/pages",  # SvelteKit prerender без adapter-static
    ".next/server/app",                     # Next.js app router, prerendered HTML
)

#: Каталоги ассетов внутри сборки — там HTML не контент.
#: Только служебные подчёркнутые каталоги фреймворков: каталог с обычным именем
#: (assets/static) может быть настоящим URL-разделом, вырезать его вслепую нельзя.
ASSET_DIR_PARTS = frozenset({"_app", "_nuxt", "_astro", "_next", "node_modules"})

#: Служебные страницы фреймворков — не контент сети.
SERVICE_PAGE_NAMES = frozenset({
    "404", "500", "200", "_not-found", "_global-error", "_error",
})

#: Минимум n-грамм, чтобы страницу вообще имело смысл сравнивать.
#: Ниже этого одна случайно совпавшая 6-грамма даёт похожесть 0.1+ на пустом
#: месте. 10 n-грамм ≈ 15 слов — это уже не страница, а заглушка.
MIN_SHINGLES = 10

#: Теги, содержимое которых не является видимым основным текстом.
DROP_TAGS = frozenset({
    "script", "style", "noscript", "svg", "template", "iframe", "head",
    "nav", "footer", "header",
})

#: ARIA-роли сквозного каркаса.
DROP_ROLES = frozenset({"navigation", "banner", "contentinfo", "search"})

#: Пустые элементы HTML — не участвуют в стеке вложенности.
VOID_TAGS = frozenset({
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
})

#: Токен = слово из кириллицы, латиницы или цифр.
TOKEN_RE = re.compile(r"[0-9a-zA-Zа-яА-Я]+")

#: Разбор <meta ...> для отсева неиндексируемых страниц.
META_TAG_RE = re.compile(r"<meta\b[^>]*>", re.IGNORECASE)
META_ATTR_RE = re.compile(r'([a-zA-Z-]+)\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s">]+))')


def is_non_indexable(raw_html: str) -> bool:
    """True для страниц, которых не будет в индексе: noindex или meta refresh.

    Генераторы сети выпускают 301-заглушки именно так (Astro redirect, Nuxt
    routeRules). Это не контент: у таких заглушек одинаковый служебный текст
    («Redirecting to …»), и без отсева две Astro-заглушки на разных сайтах дали
    бы похожесть под 1.0 на ровном месте — ложное срабатывание гейта.
    """
    for tag in META_TAG_RE.findall(raw_html):
        attrs = {}
        for m in META_ATTR_RE.finditer(tag):
            value = m.group(2) or m.group(3) or m.group(4) or ""
            attrs[m.group(1).lower()] = value.strip().lower()
        if attrs.get("http-equiv") == "refresh":
            return True
        if attrs.get("name") in ("robots", "googlebot") and "noindex" in attrs.get("content", ""):
            return True
    return False


# ────────────────────────── ИЗВЛЕЧЕНИЕ ТЕКСТА ─────────────────────────────

class MainTextExtractor(HTMLParser):
    """Собирает видимый текст страницы, вырезая каркас.

    Ведёт стек открытых тегов, поэтому переживает кривую вложенность и
    незакрытые теги: закрывающий тег схлопывает стек до ближайшего совпадения,
    а не ломает счётчик.
    """

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self._stack: list[tuple[str, bool, bool]] = []  # (tag, is_drop, is_main)
        self._drop_depth = 0
        self._main_depth = 0
        self._all: list[str] = []
        self._main: list[str] = []
        self.saw_main = False

    # -- служебное ---------------------------------------------------------

    @staticmethod
    def _is_drop(tag: str, attrs: list[tuple[str, str | None]]) -> bool:
        if tag in DROP_TAGS:
            return True
        for name, value in attrs:
            if name == "role" and value and value.strip().lower() in DROP_ROLES:
                return True
        return False

    # -- HTMLParser --------------------------------------------------------

    def handle_starttag(self, tag: str, attrs) -> None:
        tag = tag.lower()
        if tag in VOID_TAGS:
            return
        is_drop = self._is_drop(tag, attrs)
        is_main = tag == "main"
        self._stack.append((tag, is_drop, is_main))
        if is_drop:
            self._drop_depth += 1
        if is_main:
            self._main_depth += 1
            self.saw_main = True

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in VOID_TAGS:
            return
        for i in range(len(self._stack) - 1, -1, -1):
            if self._stack[i][0] == tag:
                for _, is_drop, is_main in self._stack[i:]:
                    if is_drop:
                        self._drop_depth -= 1
                    if is_main:
                        self._main_depth -= 1
                del self._stack[i:]
                return
        # закрывающий тег без открывающего — игнорируем

    def handle_data(self, data: str) -> None:
        if self._drop_depth:
            return
        if not data.strip():
            return
        self._all.append(data)
        if self._main_depth:
            self._main.append(data)

    # -- результат ---------------------------------------------------------

    def text(self) -> str:
        """Текст <main>, если он есть и непустой; иначе — весь видимый текст."""
        parts = self._main if (self.saw_main and self._main) else self._all
        return " ".join(parts)


def extract_text(raw_html: str) -> str:
    parser = MainTextExtractor()
    try:
        parser.feed(raw_html)
        parser.close()
    except Exception:
        # Битый HTML не должен ронять гейт: берём то, что успели собрать.
        pass
    return parser.text()


def tokenize(text: str) -> list[str]:
    """Нормализация: регистр, ё→е, только буквенно-цифровые токены."""
    return TOKEN_RE.findall(html.unescape(text).lower().replace("ё", "е"))


def shingles(tokens: list[str], n: int = SHINGLE_N) -> set[int]:
    """Множество 64-битных хэшей словесных n-грамм.

    Хэш стабилен между запусками (blake2b), в отличие от встроенного hash().
    """
    if len(tokens) < n:
        return set()
    out: set[int] = set()
    add = out.add
    digest = hashlib.blake2b
    for i in range(len(tokens) - n + 1):
        gram = " ".join(tokens[i:i + n]).encode("utf-8")
        add(int.from_bytes(digest(gram, digest_size=8).digest(), "big"))
    return out


# ─────────────────────── ОБНАРУЖЕНИЕ СБОРКИ САЙТА ─────────────────────────

def count_html(root: str) -> int:
    total = 0
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in ASSET_DIR_PARTS]
        total += sum(1 for f in filenames if f.endswith(".html"))
    return total


def find_build_dir(site_dir: str) -> str | None:
    """Возвращает каталог сборки с наибольшим числом HTML-страниц.

    Приоритет из BUILD_DIR_CANDIDATES работает как тай-брейк: при равном
    количестве побеждает более «финальный» каталог (build выигрывает у
    .svelte-kit/output/prerendered, out — у .next/server/app).
    """
    best: tuple[int, int, str] | None = None
    for base in (site_dir, os.path.join(site_dir, "app")):
        for rank, candidate in enumerate(BUILD_DIR_CANDIDATES):
            path = os.path.join(base, *candidate.split("/"))
            if not os.path.isdir(path):
                continue
            n = count_html(path)
            if n == 0:
                continue
            key = (n, -rank, path)
            if best is None or key > best:
                best = key
    return best[2] if best else None


def url_path_for(build_dir: str, file_path: str) -> str:
    """Файл сборки → канонический URL-путь.

    dist/faq/index.html          → /faq/
    .next/server/app/faq.html    → /faq/
    _site/index.html             → /
    """
    rel = os.path.relpath(file_path, build_dir).replace(os.sep, "/")
    if rel.endswith("/index.html"):
        rel = rel[: -len("/index.html")]
    elif rel == "index.html":
        rel = ""
    elif rel.endswith(".html"):
        rel = rel[: -len(".html")]
    return "/" + rel + "/" if rel else "/"


def is_service_page(file_path: str, build_dir: str) -> bool:
    rel = os.path.relpath(file_path, build_dir).replace(os.sep, "/")
    stem = rel[:-len(".html")] if rel.endswith(".html") else rel
    if stem.endswith("/index"):
        stem = stem[: -len("/index")]
    return os.path.basename(stem) in SERVICE_PAGE_NAMES or stem in SERVICE_PAGE_NAMES


def is_site_project(site_dir: str) -> bool:
    """Отличает работающий сайт от заготовки (site-10 — только вайрфреймы).

    Заготовка без package.json не считается «несобранным сайтом» и не роняет
    гейт: измерять там нечего по определению.
    """
    return any(
        os.path.isfile(os.path.join(base, "package.json"))
        for base in (site_dir, os.path.join(site_dir, "app"))
    )


def iter_pages(build_dir: str):
    for dirpath, dirnames, filenames in os.walk(build_dir):
        dirnames[:] = [d for d in dirnames if d not in ASSET_DIR_PARTS]
        for name in sorted(filenames):
            if name.endswith(".html"):
                yield os.path.join(dirpath, name)


def build_mtime(build_dir: str) -> float:
    """Время самого свежего HTML в сборке.

    Гейт, прогнанный по вчерашнему dist/, врёт молча. Дата сборки печатается
    рядом с сайтом, чтобы это было видно глазом.
    """
    newest = 0.0
    for path in iter_pages(build_dir):
        try:
            newest = max(newest, os.path.getmtime(path))
        except OSError:
            pass
    return newest


# ───────────────────────────── СБОР ДАННЫХ ────────────────────────────────

class Page:
    __slots__ = ("site", "url", "path", "shingles", "words")

    def __init__(self, site: str, url: str, path: str, sh: set[int], words: int) -> None:
        self.site = site
        self.url = url
        self.path = path
        self.shingles = sh
        self.words = words

    @property
    def label(self) -> str:
        return f"{self.site}{self.url}"


def collect(root: str, verbose: bool = True, only_sites: list[str] | None = None):
    """Возвращает (pages, site_report). site_report — по сайту: каталог, счётчики.

    only_sites — необязательный белый список каталогов сайтов. Неизвестное имя в
    нём это ошибка запуска (ValueError), а не молча пустой прогон: «гейт зелёный,
    потому что ничего не измерено» — худший из возможных результатов.
    """
    site_dirs = sorted(
        d for d in os.listdir(root)
        if d.startswith("site-") and os.path.isdir(os.path.join(root, d))
    )
    if only_sites:
        wanted = {s.strip().strip("/\\") for s in only_sites}
        unknown = sorted(wanted - set(site_dirs))
        if unknown:
            raise ValueError(f"нет таких сайтов: {', '.join(unknown)}")
        site_dirs = [d for d in site_dirs if d in wanted]
    pages: list[Page] = []
    report: list[dict] = []

    for site in site_dirs:
        site_dir = os.path.join(root, site)
        if not is_site_project(site_dir):
            report.append({"site": site, "build_dir": None, "pages": 0, "skipped": 0,
                           "status": "no-project"})
            continue
        build_dir = find_build_dir(site_dir)
        if build_dir is None:
            report.append({"site": site, "build_dir": None, "pages": 0, "skipped": 0,
                           "status": "no-build"})
            continue

        counted = 0
        service = 0
        noindex = 0
        too_short = 0
        for file_path in iter_pages(build_dir):
            if is_service_page(file_path, build_dir):
                service += 1
                continue
            try:
                with open(file_path, "r", encoding="utf-8", errors="replace") as fh:
                    raw = fh.read()
            except OSError as exc:
                print(f"  ! не прочитан {file_path}: {exc}", file=sys.stderr)
                service += 1
                continue
            if is_non_indexable(raw):
                noindex += 1
                continue
            tokens = tokenize(extract_text(raw))
            sh = shingles(tokens)
            if len(sh) < MIN_SHINGLES:
                too_short += 1
                if verbose and sh:
                    print(f"  ! слишком короткая для сравнения ({len(tokens)} слов): "
                          f"{site}{url_path_for(build_dir, file_path)}", file=sys.stderr)
                continue
            pages.append(Page(site, url_path_for(build_dir, file_path), file_path, sh, len(tokens)))
            counted += 1

        report.append({
            "site": site,
            "build_dir": os.path.relpath(build_dir, root).replace(os.sep, "/"),
            "pages": counted,
            "service": service,
            "noindex": noindex,
            "too_short": too_short,
            "built_at": time.strftime("%Y-%m-%d %H:%M", time.localtime(build_mtime(build_dir))),
            "status": "ok",
        })

    return pages, report


def _group_by_site(pages: list[Page]) -> dict[str, list[Page]]:
    by_site: dict[str, list[Page]] = defaultdict(list)
    for page in pages:
        by_site[page.site].append(page)
    return by_site


def _pairs_over(bucket_a: list[Page], bucket_b: list[Page] | None, threshold: float):
    """Пары (sim, a, b, |∩|) выше порога.

    bucket_b=None — сравнение внутри одного списка (верхний треугольник, без
    страницы с самой собой). Иначе — декартово произведение двух списков.
    """
    hits: list[tuple[float, Page, Page, int]] = []
    for i, a in enumerate(bucket_a):
        sa = a.shingles
        len_a = len(sa)
        others = bucket_b if bucket_b is not None else bucket_a[i + 1:]
        for b in others:
            sb = b.shingles
            denom = len_a if len_a < len(sb) else len(sb)
            inter = len(sa & sb)
            if not inter:
                continue
            sim = inter / denom
            if sim >= threshold:
                hits.append((sim, a, b, inter))
    return hits


def compare(pages: list[Page], threshold: float):
    """Все МЕЖсайтовые пары с sim >= threshold, по убыванию."""
    by_site = _group_by_site(pages)
    sites = sorted(by_site)

    hits: list[tuple[float, Page, Page, int]] = []
    for i, site_a in enumerate(sites):
        for site_b in sites[i + 1:]:
            hits += _pairs_over(by_site[site_a], by_site[site_b], threshold)
    hits.sort(key=lambda h: (-h[0], h[1].label, h[2].label))
    return hits


def compare_intra(pages: list[Page], threshold: float):
    """Все ВНУТРИсайтовые пары с sim >= threshold, по убыванию.

    Здесь ловится не аффилиат, а дорвей: страницы «услуга × округ», собранные из
    одного каркаса и различающиеся только топонимом. Знаменатель тот же —
    меньшее множество, поэтому короткая страница-пустышка, целиком вложенная в
    родительскую услугу, честно получает 1.0.
    """
    by_site = _group_by_site(pages)
    hits: list[tuple[float, Page, Page, int]] = []
    for site in sorted(by_site):
        hits += _pairs_over(sorted(by_site[site], key=lambda p: p.url), None, threshold)
    hits.sort(key=lambda h: (-h[0], h[1].label, h[2].label))
    return hits


# ──────────────────────────────── ВЫВОД ───────────────────────────────────

def main(argv: list[str] | None = None) -> int:
    # Кириллица в консоли Windows: переключить поток ДО argparse,
    # иначе --help печатается кракозябрами (cp866).
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass

    default_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    ap = argparse.ArgumentParser(
        description="Гейт похожести: 6-граммы, |пересечение| / |меньшее множество|. "
                    "По умолчанию — межсайтовый (аффилиат), с --intra — внутрисайтовый (дорвей).",
    )
    ap.add_argument("--root", default=default_root, help="корень сети (по умолчанию — родитель tools/)")
    ap.add_argument("--threshold", type=float, default=None,
                    help=f"порог (по умолчанию {THRESHOLD} межсайтовый / "
                         f"{INTRA_THRESHOLD_DEFAULT} для --intra)")
    ap.add_argument("--top", type=int, default=DEFAULT_TOP, help=f"сколько пар печатать (по умолчанию {DEFAULT_TOP})")
    ap.add_argument("--json", metavar="FILE", help="выгрузить полный отчёт в JSON")
    ap.add_argument("--intra", action="store_true",
                    help="сравнивать страницы ВНУТРИ каждого сайта (каннибализация и дорвейные "
                         "комбинации «услуга × округ») вместо межсайтовых пар")
    ap.add_argument("--site", metavar="DIR", action="append",
                    help="ограничить прогон конкретным сайтом (можно повторять); "
                         "для --intra остальные сайты просто не измеряются")
    args = ap.parse_args(argv)
    if args.threshold is None:
        args.threshold = INTRA_THRESHOLD_DEFAULT if args.intra else THRESHOLD

    root = os.path.abspath(args.root)
    if not os.path.isdir(root):
        print(f"Корень сети не найден: {root}", file=sys.stderr)
        return 2

    mode_title = "ВНУТРИСАЙТОВАЯ" if args.intra else "МЕЖСАЙТОВАЯ"
    print("=" * 78)
    print(f"{mode_title} ПОХОЖЕСТЬ · {SHINGLE_N}-граммы · |∩| / |меньшее| · порог {args.threshold:.2f}")
    print(f"Корень: {root}")
    if args.site:
        print(f"Только сайты: {', '.join(args.site)}")
    print("=" * 78)

    try:
        pages, report = collect(root, only_sites=args.site)
    except ValueError as exc:
        print(f"Ошибка --site: {exc}", file=sys.stderr)
        return 2

    print("\nСОБРАННЫЙ ВЫВОД ПО САЙТАМ")
    missing = []
    measured = 0
    for row in report:
        if row["status"] == "no-project":
            print(f"  {row['site']:<28} пропущен — нет проекта (заготовка)")
        elif row["status"] == "no-build":
            missing.append(row["site"])
            print(f"  {row['site']:<28} НЕТ СБОРКИ — сайт НЕ измерен")
        else:
            measured += 1
            print(f"  {row['site']:<28} {row['pages']:>4} стр.  собрано {row['built_at']}  "
                  f"[служебных {row['service']}, noindex/301 {row['noindex']}, коротких {row['too_short']}]")
            print(f"  {'':<28} {row['build_dir']}")
    print(f"  {'ИТОГО':<28} {len(pages):>4} стр. на {measured} сайтах")

    if len(pages) < 2:
        print("\nСравнивать нечего.")
        return 1 if missing else 0

    hits = compare_intra(pages, args.threshold) if args.intra else compare(pages, args.threshold)

    print(f"\nПАР ВЫШЕ ПОРОГА {args.threshold:.2f}: {len(hits)}")
    if hits:
        shown = hits[: args.top]
        print("-" * 78)
        for sim, a, b, inter in shown:
            print(f"  {sim:.3f}  {a.label}")
            print(f"         {b.label}")
            print(f"         общих {SHINGLE_N}-грамм: {inter}   ({a.words} / {b.words} слов)")
        if len(hits) > len(shown):
            print(f"  ... и ещё {len(hits) - len(shown)} пар (полный список — в --json)")

        if args.intra:
            # Сводка: на каких САЙТАХ склеиваются собственные страницы.
            agg_site: dict[str, list[float]] = defaultdict(list)
            for sim, a, _b, _ in hits:
                agg_site[a.site].append(sim)
            print("\nСВОДКА ПО САЙТАМ (пар выше порога / максимум)")
            print("-" * 78)
            for site, sims in sorted(agg_site.items(), key=lambda kv: (-len(kv[1]), -max(kv[1]))):
                print(f"  {len(sims):>3} пар · max {max(sims):.3f}   {site}")
        else:
            # Сводка: какие пары САЙТОВ склеиваются, а не какие страницы.
            agg: dict[tuple[str, str], list[float]] = defaultdict(list)
            for sim, a, b, _ in hits:
                agg[(a.site, b.site)].append(sim)
            print("\nСВОДКА ПО ПАРАМ САЙТОВ (пар выше порога / максимум)")
            print("-" * 78)
            for (sa, sb), sims in sorted(agg.items(), key=lambda kv: (-len(kv[1]), -max(kv[1]))):
                print(f"  {len(sims):>3} пар · max {max(sims):.3f}   {sa} <-> {sb}")
    else:
        print("  Превышений нет.")

    if missing:
        print(f"\nВНИМАНИЕ: не измерены (нет собранного вывода): {', '.join(missing)}")
        print("Соберите эти сайты и перезапустите — иначе результат неполный.")

    if args.json:
        payload = {
            "root": root,
            "mode": "intra" if args.intra else "cross",
            "threshold": args.threshold,
            "shingle_n": SHINGLE_N,
            "sites": report,
            "total_pages": len(pages),
            "pairs_over_threshold": len(hits),
            "pairs": [
                {
                    "similarity": round(sim, 4),
                    "pageA": a.label,
                    "pageB": b.label,
                    "shared_shingles": inter,
                    "wordsA": a.words,
                    "wordsB": b.words,
                    "fileA": os.path.relpath(a.path, root).replace(os.sep, "/"),
                    "fileB": os.path.relpath(b.path, root).replace(os.sep, "/"),
                }
                for sim, a, b, inter in hits
            ],
        }
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, ensure_ascii=False, indent=2)
        print(f"\nJSON: {os.path.abspath(args.json)}")

    ok = not hits and not missing
    if args.intra:
        good = "РЕЗУЛЬТАТ: OK — внутри сайтов страницы не дублируют друг друга."
    else:
        good = "РЕЗУЛЬТАТ: OK — сеть не склеивается по тексту."
    print("\n" + (good if ok else "РЕЗУЛЬТАТ: ПРОВАЛ — см. выше."))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
