<script setup lang="ts">
import { DIRECTIONS, OKRUG, PLANNING_SPEED, driveHours, ru } from '~/data/season'
import { SRC } from '~/data/sources'

const title = 'Направления Югры — лимиты массы и состав сезонной сети по районам'
const description = 'Семь направлений ХМАО: сколько зимников и переправ, какой лимит массы стоял на 2 января 2026 года, ключевые маршруты. Города здесь — точки на маршруте, а не разделы.'

const withPage = DIRECTIONS.filter((d) => d.page)
const totalKm = DIRECTIONS.reduce((s, d) => s + d.km, 0)

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Направления', item: 'https://site-08-hmao-neftegaz.example/napravleniya/' },
  ],
}

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/napravleniya/' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd) }],
})
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><span>Направления</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Маршруты, а не города</span>
      <h1>Направления: где проходит машина такой массы</h1>
      <p>
        Заявка в Югре адресуется не городу, а маршруту. Сургут, Нижневартовск и Нефтеюганск — точки, из
        которых техника выходит; всё, что решает судьбу выезда, происходит между этими точками и объектом:
        на зимней дороге и на переправе. Поэтому разделы здесь называются по районам, а не по городам, —
        именно по районам публикуются лимиты массы.
      </p>
    </div>

    <div class="tbl-scroll">
      <table class="tbl">
        <caption class="tbl__caption">
          Сезонная сеть округа по срезу Управления автомобильных дорог Югры на 2 января 2026 года.
          Колонка «ход» — оценка по нашему темпу планирования {{ PLANNING_SPEED }} км/ч, не норматив.
        </caption>
        <thead>
          <tr>
            <th scope="col">Направление</th>
            <th scope="col">Лимит массы</th>
            <th scope="col">Зимников</th>
            <th scope="col">Переправ</th>
            <th scope="col">Сезонных км</th>
            <th scope="col">Ход по сезонным участкам</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in DIRECTIONS" :key="d.slug">
            <th scope="row">
              <NuxtLink v-if="d.page" :to="`/napravleniya/${d.slug}/`">{{ d.name }}</NuxtLink>
              <span v-else>{{ d.name }}</span>
            </th>
            <td class="tbl__num">до {{ d.cap }} т</td>
            <td>{{ d.roads }}</td>
            <td>{{ d.crossings }}</td>
            <td>{{ d.kmLabel }}</td>
            <td>≈ {{ ru(driveHours(d.km)) }} ч</td>
          </tr>
          <tr class="tbl__total">
            <th scope="row">Всего по округу</th>
            <td class="tbl__num">—</td>
            <td>{{ OKRUG.roads }}</td>
            <td>{{ OKRUG.crossings }}</td>
            <td>≈ 2500</td>
            <td>≈ {{ ru(driveHours(OKRUG.km)) }} ч</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="after">
      Сумма по семи опубликованным районам — {{ totalKm }} км из примерно 2,5 тысяч по округу: разбивка
      охватывает не все районы, и это тоже полезно знать при планировании маршрута через территорию,
      которой в публикации нет.
    </p>
  </section>

  <section class="section wrap prose" style="padding-top:0;max-width:82ch">
    <h2 style="margin-bottom:16px">Как читать эту таблицу, чтобы она не подвела</h2>
    <p>
      <b>«Сезонных км» — не расстояние до объекта.</b> Это суммарная длина зимних участков района.
      Разница бывает кратной: в Нижневартовском районе на пять зимников приходится почти 120 км сезонного
      полотна, при том что от Нижневартовска до Ларьяка по маршруту около 255 км — остальное проходит по
      круглогодичной сети. Планировать плечо по этой колонке нельзя, оценивать масштаб направления — можно.
    </p>
    <p>
      <b>Лимит — снимок на дату, а не свойство района.</b> Цифры относятся к 2 января 2026 года. К этому
      моменту по округу действовала тридцатитонная ступень, поэтому «до 20 т» в пяти районах означает,
      что там узкое место было ниже окружного календаря. Позже сезона лимит мог измениться в обе стороны:
      подняться по итогам промеров или временно опуститься в оттепель.
    </p>
    <p>
      <b>Узкое место маршрута — обычно переправа, а не дорога.</b> Показательный случай: зимняя дорога
      Нарыкары — Мулигорт — Перегребное в Октябрьском районе введена 23 декабря 2025 года, а ледовая
      переправа через протоку Мулигорт на ней освидетельствована на 20 тонн — при том, что на части
      участков района допускалось 30. Дорога открыта, машина в лимит района укладывается, а через протоку
      всё равно не идёт.
    </p>
    <p>
      <b>Колонка «ход» — наше допущение, а не расписание.</b> Официального скоростного режима для зимних
      автодорог округа не установлено. Мы считаем плечо от {{ PLANNING_SPEED }} км/ч, потому что от этой
      цифры планируем подачу техники, и указываем её рядом с каждым результатом, чтобы её можно было
      оспорить. Для самой ледовой переправы норма есть и она жёстче: не более 10 км/ч, без остановок,
      рывков, разворотов и обгонов, движение в один ряд.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Разборы направлений</span>
      <h2>Что важно знать по каждому из семи</h2>
    </div>
    <div class="dirs">
      <NuxtLink v-for="d in withPage" :key="d.slug" class="dir card" :to="`/napravleniya/${d.slug}/`" data-tilt>
        <span class="dir__cap">до {{ d.cap }} т</span>
        <h3 class="dir__name">{{ d.name }}</h3>
        <p class="dir__gist">{{ d.gist }}</p>
        <span class="dir__meta">{{ d.roads }} зимников · {{ d.crossings }} переправ · {{ d.kmLabel }} км</span>
      </NuxtLink>
    </div>
    <p class="after">
      Белоярский район дольше всех оставался в таблице без своей страницы: один зимник, одна переправа
      через Лыхму — казалось, что материала на честный разбор не набирается. Набралось на графике
      закрытия: направление снимают не одной датой, а в два шага, ограничением по массе и только потом
      полным запретом. Разбор — на странице направления.
    </p>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote
      :items="[SRC.districts, SRC.narykary, SRC.stages, SRC.larjak, SRC.iceRules]"
      note="Состав сети и лимиты относятся к сезону 2025-2026 и к дате публикации разбивки. Перед выездом цифра по конкретному участку запрашивается у владельца дороги заново."
    />
  </section>

  <section class="section wrap">
    <a class="btn" href="/#order">Назвать объект и получить лимиты по маршруту →</a>
  </section>
</main>
</template>

<style scoped>
.tbl-scroll { overflow-x: auto; }
.tbl { border-collapse: collapse; width: 100%; min-width: 720px; background: var(--surface); }
.tbl__caption { caption-side: top; text-align: left; font-size: .8rem; color: var(--muted); padding-bottom: 10px;
  /* Подпись таблицы живёт ВНУТРИ горизонтального скроллера, поэтому по умолчанию
     наследует min-width таблицы и на телефоне уезжает за экран: чтобы её дочитать,
     пришлось бы листать вбок. sticky+left:0 прижимает подпись к левому краю
     скроллпорта, а ширина ограничена вьюпортом минус поля .wrap — текст переносится
     по видимой ширине и остаётся на месте при горизонтальной прокрутке таблицы. */
  display: block; position: sticky; left: 0;
  width: min(100%, calc(100vw - 2 * var(--pad)));
  box-sizing: border-box; }
.tbl th, .tbl td { border: 1px solid var(--line); padding: 11px 14px; text-align: left; font-size: .88rem; }
.tbl thead th { background: #E4EEF3; font-family: var(--sans); font-weight: 700; font-size: .8rem; }
.tbl tbody th { font-weight: 600; font-family: var(--sans); }
.tbl tbody th a { color: var(--accent-2); text-decoration: underline; text-underline-offset: 3px; }
.tbl tbody th a:hover { color: var(--ink); }
.tbl__num { font-family: var(--display); font-weight: 700; white-space: nowrap; }
.tbl__total td, .tbl__total th { background: #F1F6F9; font-weight: 700; }

.after { margin-top: 18px; font-size: .86rem; color: var(--muted); max-width: 82ch; }

.dirs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.dir { display: grid; gap: 6px; align-content: start; padding: 22px; text-decoration: none; }
.dir__cap { font-family: var(--display); font-size: 1.5rem; font-weight: 700; color: var(--accent-2); }
.dir__name { font-size: 1.02rem; }
.dir__gist { font-size: .88rem; color: var(--muted); }
.dir__meta { margin-top: 6px; font-size: .78rem; color: var(--muted); border-top: 1px solid var(--line); padding-top: 10px; }

@media (max-width: 980px) { .dirs { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .dirs { grid-template-columns: 1fr; } }
</style>
