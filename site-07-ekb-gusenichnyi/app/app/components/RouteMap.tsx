"use client";

import { useEffect, useRef, useState } from "react";
import { SOURCES } from "../lib/cranes";

// Волна 19. Схематичная карта-линия двух маршрутов, которые уже фигурируют в тексте
// расчёта перевозки (SHEET_ROUTES в lib/cranes.ts, SpecSheet.tsx — файл не трогаем):
// федеральная Р-242 (Екатеринбург — Первоуральск) и региональный Серовский тракт
// (Екатеринбург — Нижний Тагил). Компонент не дублирует и не пересчитывает лист
// SpecSheet — это отдельная, самостоятельная визуализация тех же двух направлений.
//
// ПАРАЛЛАКС — тот же паттерн, что был в удалённой HeroIllustration (Волна 10, лог см.
// в content-plan.md): два слоя разной глубины (bgRef — координатная сетка и силуэт
// узла Екатеринбурга, fgRef — сами линии маршрутов), сдвиг через style.transform на
// compositor-слое (без влияния на layout), throttling через requestAnimationFrame,
// mousemove — только при matchMedia('(pointer: fine)'), scroll — всегда. Полностью
// отключается при prefers-reduced-motion, включая живую подписку на смену настройки
// посреди сессии.
//
// HOVER — наведение (или фокус клавиатурой) на маршрут раскрывает срок согласования
// из тех же данных, что в SHEET_ROUTES: "use client" здесь оправдан именно этим —
// статичная подпись у линии не заменяет интерактивную выноску.

type RouteId = "federal" | "regional" | null;

export default function RouteMap() {
  const bgRef = useRef<SVGGElement | null>(null);
  const fgRef = useRef<SVGGElement | null>(null);
  const [active, setActive] = useState<RouteId>(null);

  useEffect(() => {
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerFine = window.matchMedia("(pointer: fine)").matches;

    let raf = 0;
    let mx = 0.5;
    let my = 0.5;
    let sc = 0;
    let enabled = !reduceQuery.matches;
    const svg = fgRef.current?.ownerSVGElement ?? null;

    function apply() {
      raf = 0;
      if (!enabled || !bgRef.current || !fgRef.current) return;
      const dx = (mx - 0.5) * 2;
      const dy = (my - 0.5) * 2;
      const scrollShift = Math.max(-1, Math.min(1, sc / 600));
      bgRef.current.style.transform = `translate(${dx * 4}px, ${dy * 3 + scrollShift * 3}px)`;
      fgRef.current.style.transform = `translate(${dx * 9}px, ${dy * 6 + scrollShift * 7}px)`;
    }

    function queue() {
      if (!raf) raf = requestAnimationFrame(apply);
    }

    function onMove(e: MouseEvent) {
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mx = (e.clientX - rect.left) / rect.width;
      my = (e.clientY - rect.top) / rect.height;
      queue();
    }
    function onScroll() {
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      sc = rect.top - window.innerHeight * 0.5;
      queue();
    }
    function reset() {
      if (bgRef.current) bgRef.current.style.transform = "";
      if (fgRef.current) fgRef.current.style.transform = "";
    }

    function onReduceChange() {
      enabled = !reduceQuery.matches;
      if (!enabled) reset();
      else queue();
    }

    if (enabled) {
      if (pointerFine) window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    reduceQuery.addEventListener("change", onReduceChange);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      reduceQuery.removeEventListener("change", onReduceChange);
      if (raf) cancelAnimationFrame(raf);
      reset();
    };
  }, []);

  return (
    <div className="route-map">
      <div className="route-map__head">
        <span className="eyebrow">Схема маршрута</span>
        <p className="route-map__note">
          Два направления, которые определяют срок из строки «Чьи дороги на маршруте» выше.
          Наведите или переведите фокус на линию.
        </p>
      </div>

      <svg
        className="route-map__svg"
        viewBox="0 0 520 260"
        role="img"
        aria-label="Схематичная карта: федеральная трасса Р-242 от Екатеринбурга до Первоуральска и региональный Серовский тракт от Екатеринбурга до Нижнего Тагила"
        preserveAspectRatio="xMidYMid meet"
      >
        <g ref={bgRef} className="route-map__bg" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 65} y1="0" x2={i * 65} y2="260" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 65} x2="520" y2={i * 65} />
          ))}
        </g>

        <g ref={fgRef} className="route-map__fg">
          {/* Серовский тракт: Екатеринбург → Нижний Тагил, региональная, севернее.
              aria-label — иначе фокусируемый <g> внутри svg[role="img"] уходит в
              accessibility tree как безымянный "generic": итоговое имя браузер
              собирает конкатенацией текстовых узлов без пробелов ("Нижний
              ТагилСеровский трактрегиональная…"), скринридер на Tab озвучивает кашу.
              Явный aria-label — то же содержание, но связной фразой. */}
          <g
            className={"route-map__route route-map__route--regional" + (active === "regional" ? " is-active" : "")}
            tabIndex={0}
            role="group"
            aria-label="Маршрут до Нижнего Тагила — Серовский тракт, региональная дорога, до +5 рабочих дней к сроку разрешения"
            onMouseEnter={() => setActive("regional")}
            onMouseLeave={() => setActive((v) => (v === "regional" ? null : v))}
            onFocus={() => setActive("regional")}
            onBlur={() => setActive((v) => (v === "regional" ? null : v))}
          >
            <path className="route-map__line" d="M180 176 C 150 130, 150 70, 190 30" fill="none" strokeWidth="3" />
            <circle className="route-map__node" cx="190" cy="30" r="6" />
            <text x="204" y="26" className="route-map__city">Нижний Тагил</text>
            <text x="140" y="98" className="route-map__road">Серовский тракт</text>
            <text x="140" y="114" className="route-map__hint">региональная · до +5 раб. дней</text>
          </g>

          {/* Р-242: Екатеринбург → Первоуральск, федеральная, западнее. aria-label —
              см. комментарий у регионального маршрута выше. */}
          <g
            className={"route-map__route route-map__route--federal" + (active === "federal" ? " is-active" : "")}
            tabIndex={0}
            role="group"
            aria-label="Маршрут до Первоуральска — Р-242, федеральная дорога, только один согласующий владелец дороги"
            onMouseEnter={() => setActive("federal")}
            onMouseLeave={() => setActive((v) => (v === "federal" ? null : v))}
            onFocus={() => setActive("federal")}
            onBlur={() => setActive((v) => (v === "federal" ? null : v))}
          >
            <path className="route-map__line" d="M180 176 C 110 168, 60 150, 26 118" fill="none" strokeWidth="3" />
            <circle className="route-map__node" cx="26" cy="118" r="6" />
            <text x="34" y="112" className="route-map__city">Первоуральск</text>
            <text x="60" y="196" className="route-map__road">Р-242</text>
            <text x="60" y="212" className="route-map__hint">федеральная · один согласующий</text>
          </g>

          {/* узел Екатеринбурга — общая точка обоих маршрутов */}
          <circle className="route-map__hub" cx="180" cy="176" r="8" />
          <text x="192" y="200" className="route-map__city route-map__city--hub">Екатеринбург</text>
        </g>
      </svg>

      <p className="route-map__foot">
        <a href={SOURCES.roadR242.url} target="_blank" rel="noopener">{SOURCES.roadR242.label}</a>
        {" · "}
        <a href={SOURCES.roadSerov.url} target="_blank" rel="noopener">{SOURCES.roadSerov.label}</a>
      </p>
    </div>
  );
}
