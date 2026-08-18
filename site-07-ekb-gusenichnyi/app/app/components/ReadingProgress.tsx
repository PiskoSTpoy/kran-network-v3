"use client";

import { useEffect, useRef } from "react";

// Волна 11: тонкая полоса вверху страницы, заполняется по мере прочтения статьи.
// Прогресс считается по позиции скролла ВНУТРИ <article>, а не всей страницы:
// когда верхний край статьи ушёл на верх viewport — 0%, когда её нижний край
// достиг низа viewport — 100%. Полоса живёт `position: fixed` под шапкой,
// анимируется через `transform: scaleX(...)` (compositor-слой, не тревожит layout).
// Прогрессивное усиление: без JS (или пока JS не отработал) полоса не отрисована
// вовсе — она инжектится в DOM только этим компонентом; аналогично, если на
// странице нет <article> (например, /blog хаб), полоса не появляется.
// Reduced-motion: убираем transition на transform — прогресс всё равно меняется,
// но без плавной анимации между кадрами (соответствует духу правила: движение,
// не несущее информации, гасится; сам факт индикатора остаётся).
export default function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>("article");
    if (!article) return;

    const bar = barRef.current;
    if (!bar) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      bar.style.transition = "transform 90ms linear";
    }

    let ticking = false;

    const compute = () => {
      ticking = false;
      const rect = article.getBoundingClientRect();
      const viewportH = window.innerHeight;
      // общий «путь» скролла: высота статьи + один экран (пока статья не вылезла нижним
      // краем на нижнюю границу вьюпорта). Если статья короче экрана — прогресс сразу 100%.
      const total = rect.height - viewportH;
      let progress: number;
      if (total <= 0) {
        progress = 1;
      } else {
        // rect.top становится отрицательным по мере ухода статьи вверх
        progress = Math.min(1, Math.max(0, -rect.top / total));
      }
      bar.style.transform = `scaleX(${progress})`;
      bar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={barRef}
      className="reading-progress"
      role="progressbar"
      aria-label="Прогресс чтения статьи"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    />
  );
}
