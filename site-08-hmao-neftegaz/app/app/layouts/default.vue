<script setup lang="ts">
const BRAND = 'KRAN-YUGRA'
const PHONE = '+7 (903) 519-45-88'
const SITE = 'https://site-08-hmao-neftegaz.example'

// tel: собирается из того же PHONE, что показан в разметке — один источник правды
const TEL = `tel:${PHONE.replace(/[^\d+]/g, '')}`

// Один источник ссылок для десктопного ряда и мобильного меню — чтобы списки
// не разъезжались. Якоря пишем как «/#id»: с подстраницы это переход на главную
// к нужной секции, с главной — обычная прокрутка внутри документа
// (раньше были голые «#calculator» / «#uslugi» — на подстраницах они не вели никуда).
// Волна 16: навигация перестроена под две оси сайта — дата (раздел «Зимники»)
// и маршрут (раздел «Направления»). Ссылки на удалённые разделы (/keysy/,
// /#uslugi, /#calculator) убраны отсюда, а не оставлены «на всякий случай»:
// пункт меню, ведущий на 301, — это лишний прыжок для человека и лишний хоп
// для краулера.
// Волна 23: третий пункт навигации, «Парк техники» — раздел /park/ появился
// после /zimniki/ (дата) и /napravleniya/ (маршрут) как третья ось «машина».
const NAV_LINKS = [
  { to: '/#tablo', label: 'Панель сезона' },
  { to: '/zimniki/', label: 'Зимники' },
  { to: '/napravleniya/', label: 'Направления' },
  { to: '/park/', label: 'Парк техники' },
  { to: '/documents/', label: 'Документы' },
  { to: '/faq/', label: 'Вопросы' },
]

// Мобильное меню — нативный <details>: открывается и закрывается без JS.
// Единственное, чего браузер сам не умеет, — закрыть его после SPA-перехода
// (адрес меняется, страница не перезагружается, панель осталась бы висеть).
// Без JS этот обработчик просто не сработает, а NuxtLink деградирует
// в обычный <a href> с полной перезагрузкой — меню закроется само.
const mobileMenu = ref<HTMLDetailsElement | null>(null)
function closeMobileMenu() {
  if (mobileMenu.value) mobileMenu.value.open = false
}

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        '@id': `${SITE}/#business`,
        name: BRAND,
        telephone: '+79035194588',
        email: 'info@site-08-hmao-neftegaz.example',
        url: SITE,
        priceRange: '₽₽₽',
        address: { '@type': 'PostalAddress', addressLocality: 'Сургут', addressRegion: 'ХМАО-Югра', addressCountry: 'RU' },
        geo: { '@type': 'GeoCoordinates', latitude: 61.2540, longitude: 73.3962 },
        areaServed: 'Ханты-Мансийский автономный округ — Югра',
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
        <NuxtLink v-for="l in NAV_LINKS" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
        <a :href="TEL">{{ PHONE }}</a>
      </nav>

      <!-- Мобильное меню: нативный <details> — работает без JS, состояние
           раскрытия сообщается скринридеру самим браузером (details/summary),
           клавиатура (Tab + Enter/Space) работает без обработчиков. -->
      <details ref="mobileMenu" class="nav__mobile">
        <summary class="nav__burger">
          <span class="nav__burger-icon" aria-hidden="true"></span>
          <span>Меню</span>
        </summary>
        <nav class="nav__panel" aria-label="Мобильная навигация" @click="closeMobileMenu">
          <NuxtLink v-for="l in NAV_LINKS" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
          <a :href="TEL">{{ PHONE }}</a>
        </nav>
      </details>
    </div>
  </header>

  <!-- tabindex="-1" обязателен: без него переход по skip-link в Chrome/Safari
       прокручивает страницу, но НЕ переносит фокус клавиатуры на содержимое -->
  <div id="main-content" tabindex="-1"><slot /></div>

  <footer class="footer wrap">
    <span>© 2026 {{ BRAND }} · [SITE_08_DOMAIN]</span>
    <a :href="TEL">{{ PHONE }}</a>
  </footer>

  <!-- Мобильная панель действий: две обычные ссылки, ноль JS.
       Видна только при max-width: 760px — ровно там, где прячется .nav__links
       и телефон иначе исчезает с экрана. Компенсирующий padding-bottom у body
       (см. main.css) не даёт панели перекрыть футер. -->
  <nav class="mcta" aria-label="Быстрые действия">
    <a class="mcta__btn mcta__btn--order" href="/#order">
      <svg class="mcta__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 20V6l9 4M4 6h5M13 10l7 2.2M20 12.2V20M9 20l1.5-6M6 20h11"/></svg>
      <span>Заказать кран</span>
    </a>
    <a class="mcta__btn mcta__btn--call" :href="TEL">
      <svg class="mcta__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 3h3l1.5 4.5-2 1.5a12 12 0 0 0 6 6l1.5-2L21 14.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4 5.2 2 2 0 0 1 6 3z"/></svg>
      <span>Позвонить</span>
    </a>
  </nav>
</template>
