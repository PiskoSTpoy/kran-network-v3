<script setup lang="ts">
// Бренд/телефон — из app/utils/contacts.ts (общий источник для шапки, футера,
// мобильной CTA-панели и формы заявки), Nuxt импортирует их автоматически.
const BRAND = SITE_BRAND
const PHONE = SITE_PHONE
const TEL_HREF = SITE_TEL_HREF
const SITE = 'https://site-02-mo-manipulyator.example'

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${SITE}/#business`,
        name: BRAND,
        telephone: '+70000000020',
        email: 'info@site-02-mo-manipulyator.example',
        url: SITE,
        priceRange: '₽₽',
        address: { '@type': 'PostalAddress', addressRegion: 'Московская область', addressCountry: 'RU' },
        geo: { '@type': 'GeoCoordinates', latitude: 55.8094, longitude: 37.9581 },
        areaServed: 'Московская область',
        openingHours: 'Mo-Su 00:00-24:00',
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: BRAND, url: SITE, inLanguage: 'ru-RU' }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${SITE}/#organization`, name: BRAND, url: SITE }),
    },
  ],
})
</script>

<template>
  <a href="#main-content" class="skip-link">Перейти к основному содержимому</a>
  <header class="nav">
    <div class="nav__row wrap">
      <NuxtLink class="brand" to="/">{{ BRAND }}</NuxtLink>
      <nav class="nav__links" aria-label="Основная навигация">
        <!-- aria-current-value="false": vue-router считает «/#konfigurator» точным
             совпадением с «/» (хеш не входит в path) и вешает aria-current="page".
             Скринридер называл бы якорь внутри страницы «текущей страницей». -->
        <NuxtLink to="/#konfigurator" aria-current-value="false">Конфигуратор</NuxtLink>
        <NuxtLink to="/gruzy/">Грузы</NuxtLink>
        <NuxtLink to="/napravleniya/">Направления</NuxtLink>
        <NuxtLink to="/park/">Парк</NuxtLink>
        <NuxtLink to="/documents/">Документы</NuxtLink>
        <NuxtLink to="/faq/">Вопросы</NuxtLink>
        <a :href="TEL_HREF">{{ PHONE }}</a>
      </nav>

      <!-- Мобильное меню: нативный <details> — раскрывается и с клавиатуры, и без JS.
           До этой волны на ширине ≤760px навигация просто пропадала (.nav__links: display none)
           и внутренние страницы были недостижимы с телефона. -->
      <details class="nav__mobile">
        <summary class="nav__burger">
          <span class="nav__burger-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </span>
          <span>Меню</span>
        </summary>
        <nav class="nav__panel" aria-label="Основная навигация">
          <NuxtLink to="/">Главная</NuxtLink>
          <NuxtLink to="/#konfigurator" aria-current-value="false">Конфигуратор</NuxtLink>
          <NuxtLink to="/gruzy/">Грузы</NuxtLink>
          <NuxtLink to="/napravleniya/">Направления</NuxtLink>
          <NuxtLink to="/park/">Парк техники</NuxtLink>
          <NuxtLink to="/keysy/">Примеры задач</NuxtLink>
          <NuxtLink to="/documents/">Документы</NuxtLink>
          <NuxtLink to="/uslugi/lyubaya-tehnika-cherez-set/">Любая техника через сеть</NuxtLink>
          <NuxtLink to="/blog/">Блог</NuxtLink>
          <NuxtLink to="/faq/">Вопросы</NuxtLink>
          <a class="nav__panel-tel" :href="TEL_HREF">{{ PHONE }}</a>
        </nav>
      </details>
    </div>
  </header>
  <!-- tabindex="-1" — без него skip-link в части браузеров переводит только точку прокрутки,
       но не сам фокус, и следующий Tab возвращает пользователя в шапку (найдено в живом
       a11y-аудите 16.08.2026; тот же паттерн уже верно стоит на site-01/03). -->
  <div id="main-content" tabindex="-1"><slot /></div>
  <footer class="footer wrap">
    <span>© 2026 {{ BRAND }} · [SITE_02_DOMAIN]</span>
    <a :href="TEL_HREF">{{ PHONE }}</a>
  </footer>

  <!-- Мобильная CTA-панель. Только CSS и две обычные ссылки: работает без JS,
       не мутирует DOM после гидратации (и потому не может повторить гонку
       гидратации из Волны 10). Компенсирующий padding-bottom для body — в main.css
       (--mcta-h), чтобы футер не оказывался под панелью. -->
  <nav class="mcta" aria-label="Быстрые действия">
    <NuxtLink class="mcta__btn mcta__btn--order" to="/#order" aria-current-value="false">
      <span class="mcta__ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="2.5" y="12" width="8" height="6" rx="1" /><path d="M10.5 14h4l3 3.2V18h-7z" /><circle cx="6" cy="19.2" r="1.6" /><circle cx="15.5" cy="19.2" r="1.6" /><path d="M6 9V6.5A1.5 1.5 0 0 1 7.5 5H12l3 4" /></svg>
      </span>
      Заказать манипулятор
    </NuxtLink>
    <a class="mcta__btn mcta__btn--call" :href="TEL_HREF" :aria-label="`Позвонить по телефону ${PHONE}`">
      <span class="mcta__ico" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" /></svg>
      </span>
      Позвонить
    </a>
  </nav>
</template>

<style scoped>
.skip-link { position: absolute; left: -9999px; top: 0; z-index: 100; background: var(--accent, #2F7A4F); color: #fff; padding: 12px 20px; font-weight: 700; text-decoration: none; border-radius: 8px; }
.skip-link:focus { left: 8px; top: 8px; }
.nav { position: sticky; top: 0; z-index: 20; background: rgba(247,248,245,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); }
.nav__row { display: flex; justify-content: space-between; align-items: center; height: 76px; }
.brand { font-family: var(--display); font-weight: 900; font-size: 1.05rem; text-decoration: none; color: var(--accent); }
.nav__links { display: flex; gap: 24px; font-size: .88rem; font-weight: 600; }
.nav__links a { text-decoration: none; }
.nav__links a:hover { color: var(--accent); }
/* текущий раздел виден и глазами, а не только через aria-current для скринридера */
.nav__links a[aria-current="page"] { color: var(--accent-ink); font-weight: 700; }
.footer { border-top: 1px solid var(--line); padding-block: 30px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; color: var(--muted); font-size: .85rem; margin-top: 40px; }

/* ---------- Мобильное меню (нативный disclosure, без JS) ---------- */
.nav__mobile { display: none; }
.nav__burger {
  list-style: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid var(--line);
  border-radius: 100px;
  background: var(--card);
  font-size: .88rem;
  font-weight: 700;
  color: var(--accent-ink);
}
.nav__burger::-webkit-details-marker { display: none; }
.nav__burger-ico { display: inline-flex; width: 18px; height: 18px; }
.nav__burger-ico svg { width: 18px; height: 18px; }
.nav__mobile[open] .nav__burger { border-color: var(--accent); background: var(--accent-soft); }
.nav__panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  display: grid;
  padding: 8px var(--pad) 14px;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  box-shadow: var(--shadow-hover);
}
.nav__panel a {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 4px 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: .95rem;
  border-bottom: 1px solid var(--line);
}
.nav__panel a:last-child { border-bottom: none; }
.nav__panel-tel { color: var(--accent-ink); }
.nav__panel a[aria-current="page"] { color: var(--accent-ink); }

/* ---------- Мобильная закреплённая CTA-панель ---------- */
.mcta { display: none; }
.mcta__btn {
  /* ≥44×44 по WCAG 2.5.5 с запасом: 48px по высоте, минимум 44px по ширине */
  min-height: 48px;
  min-width: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 14px;
  border-radius: 100px;
  font-family: var(--sans);
  font-weight: 700;
  font-size: .92rem;
  line-height: 1.2;
  text-align: center;
  text-decoration: none;
}
.mcta__ico { display: inline-flex; flex-shrink: 0; }
.mcta__ico svg { width: 19px; height: 19px; display: block; }
/* контраст (посчитан): #FFF на #2F7A4F = 5.23:1; #26633F на #FFF = 7.15:1;
   рамка #2F7A4F на #FFF = 5.23:1 (нетекстовый минимум 3:1) */
.mcta__btn--order { background: var(--accent); color: #fff; box-shadow: 0 2px 10px rgba(47,122,79,.28); }
.mcta__btn--call { background: var(--card); color: var(--accent-ink); border: 1.5px solid var(--accent); }
.mcta__btn--order:active { background: var(--accent-ink); }
.mcta__btn--call:active { background: var(--accent-soft); }

@media (max-width: 760px) {
  .nav__links { display: none; }
  .nav__mobile { display: block; }
  .mcta {
    display: grid;
    grid-template-columns: 1.4fr 1fr;
    gap: 10px;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    /* выше шапки (20), ToC (15) и reading-progress (30) */
    z-index: 40;
    /* высота = 8 + 48 + max(12, safe-area); зеркалит --mcta-h в main.css */
    padding: 8px 14px max(12px, env(safe-area-inset-bottom));
    background: rgba(255, 255, 255, .97);
    backdrop-filter: blur(10px);
    border-top: 1px solid var(--line);
    box-shadow: 0 -4px 18px rgba(20, 38, 30, .10);
  }
}

/* Появление панели не анимируем вовсе — она отрисована сразу серверным HTML.
   Отдельно глушим переходы состояний при prefers-reduced-motion. */
@media (prefers-reduced-motion: reduce) {
  .mcta__btn, .nav__burger { transition: none; }
}

@media print {
  .mcta, .nav__mobile { display: none !important; }
}
</style>
