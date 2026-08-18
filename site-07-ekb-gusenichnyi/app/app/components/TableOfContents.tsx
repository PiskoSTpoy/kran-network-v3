"use client";

import { useEffect, useRef, useState } from "react";

// Волна 11: оглавление статьи. Работает так:
// 1) На маунте находит <article> и все h2 внутри. Если их < 3 — компонент рисует пустое
//    (короткая статья / страница без статьи — оглавление избыточно).
// 2) Каждой h2 без id проставляется автогенерированный id вида `toc-N` — стабильный по
//    порядку, безопасен для якорной навигации. Существующие id сохраняются.
// 3) Рендерятся два варианта: desktop-панель (position: fixed, справа) и mobile — <details>
//    в потоке в начале статьи (imperative-рендер в host-узле). CSS в globals.css скрывает
//    ненужный вариант для текущей ширины экрана.
// 4) IntersectionObserver отслеживает, какая h2 сейчас в верхней трети viewport —
//    соответствующий пункт получает активное состояние. Наблюдатель НЕ завязан на
//    prefers-reduced-motion: подсветка — информация, а не движение, поэтому остаётся.
// Прогрессивное усиление: без JS ничего не рендерится, но h1/h2 всё равно являются
// нормальными заголовками, а якоря вида #toc-0 работают сразу после первого прохода JS.

type Heading = { id: string; text: string };

export default function TableOfContents() {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  // Imperative DOM-хендл, не React-состояние: сам host не рендерится через JSX, поэтому
  // ref, а не useState — реактивность нам не нужна (второй эффект и так пересобирается
  // по headings/activeId), а react-hooks/immutability запрещает мутировать значение из useState.
  const mobileHostRef = useRef<HTMLElement | null>(null);

  // Скан статьи + подготовка host'а для мобильного <details>
  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article");
    if (!article) return;

    const h2s = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2"));
    if (h2s.length < 3) return;

    const collected: Heading[] = h2s.map((h, i) => {
      if (!h.id) h.id = `toc-${i}`;
      return { id: h.id, text: (h.textContent || "").trim() };
    });
    // Единственный способ узнать заголовки статьи — прочитать уже смонтированный DOM
    // (article рендерится через dangerouslySetInnerHTML/MDX, не через React-пропы), так что
    // деривация во время рендера невозможна; сюда же завязана мутация id у h2 и перенос
    // mobile-host'а по DOM, так что useSyncExternalStore тут не подходит (не идемпотентно).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHeadings(collected);

    // хост для мобильного <details> — перед первым параграфом статьи (после h1/eyebrow),
    // чтобы оглавление всплывало в самом начале контента.
    const firstP = article.querySelector("p");
    const host = document.createElement("div");
    host.className = "toc-mobile-host";
    if (firstP && firstP.parentNode === article) {
      article.insertBefore(host, firstP);
    } else {
      article.prepend(host);
    }
    mobileHostRef.current = host;

    const observer = new IntersectionObserver(
      (entries) => {
        // берём самый верхний из пересечённых сейчас — так активный пункт совпадает
        // с тем разделом, который у пользователя перед глазами.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px", threshold: 0 }
    );

    h2s.forEach((h) => observer.observe(h));

    return () => {
      observer.disconnect();
      host.remove();
      mobileHostRef.current = null;
    };
  }, []);

  // Imperative-рендер мобильного <details> в host. Всегда вызываемый эффект — ничего не
  // делает, пока host / headings не готовы. Пересобирается при смене activeId, чтобы
  // подсветка активного пункта работала и в мобильной версии. host лежит в ref (не в
  // state), поэтому в зависимостях его нет — он появляется в том же эффекте mount'а,
  // что и headings, так что смены headings/activeId достаточно, чтобы перезапустить рендер.
  useEffect(() => {
    const mobileHost = mobileHostRef.current;
    if (!mobileHost) return;
    mobileHost.innerHTML = "";
    if (headings.length === 0) return;

    const details = document.createElement("details");
    details.className = "toc-mobile";
    const summary = document.createElement("summary");
    summary.textContent = `Содержание · ${headings.length} раздел${plural(headings.length)}`;
    details.appendChild(summary);

    const ol = document.createElement("ol");
    ol.className = "toc__list toc__list--mobile";
    headings.forEach((h) => {
      const li = document.createElement("li");
      li.className = "toc__item" + (h.id === activeId ? " toc__item--active" : "");
      const a = document.createElement("a");
      a.href = `#${h.id}`;
      a.textContent = h.text;
      // закрываем details после клика по пункту — привычное поведение мобильных TOC
      a.addEventListener("click", () => {
        details.open = false;
      });
      li.appendChild(a);
      ol.appendChild(li);
    });
    details.appendChild(ol);
    mobileHost.appendChild(details);
  }, [headings, activeId]);

  if (headings.length === 0) return null;

  return (
    <aside className="toc-desktop" aria-label="Содержание статьи">
      <div className="toc__title">В этой статье</div>
      <ol className="toc__list toc__list--desktop">
        {headings.map((h) => (
          <li
            key={h.id}
            className={"toc__item" + (activeId === h.id ? " toc__item--active" : "")}
          >
            <a href={`#${h.id}`}>{h.text}</a>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function plural(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "а";
  return "ов";
}
