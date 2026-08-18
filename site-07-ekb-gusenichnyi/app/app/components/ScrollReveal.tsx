"use client";

import { useEffect } from "react";

// Волна 10: включатель scroll-reveal сайт-вайд. Ничего не рендерит — только находит элементы
// с классом .reveal (расставлены точечно на секциях главной) и по мере входа во вьюпорт
// добавляет .reveal--visible (см. globals.css). При prefers-reduced-motion не трогает разметку
// вообще — секции остаются в исходном полностью видимом состоянии.
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (!els.length) return;

    els.forEach((el) => el.setAttribute("data-reveal-armed", ""));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal--visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
