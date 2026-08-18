<script setup lang="ts">
import { CLOSE_LAST, CLOSE_WAVE, OKRUG, REF_SEASON, STAGES } from '~/data/season'
import { SRC } from '~/data/sources'

const title = 'Зимники ХМАО — раздел о сезоне: ступени, лимиты, закрытие'
const description = 'Как устроен сезон зимников Югры: три ступени допуска по массе, кто их открывает и закрывает, чем окружной календарь отличается от лимита конкретной переправы.'

const faqs = [
  {
    q: 'Почему нельзя выехать «пораньше, аккуратно», если зимник ещё не открыт?',
    a: 'Потому что до распоряжения владельца дороги маршрута не существует юридически, а до набора толщины льда — физически. Ограничение по массе задаётся по несущей способности льда на момент промера, а не назначается для порядка. Превышение лимита — это риск проломить лёд вместе с машиной и людьми, а не риск получить штраф.',
  },
  {
    q: 'Кто объявляет ступень открытой — перевозчик или государство?',
    a: 'Ни в коем случае не перевозчик. По дорогам межмуниципального значения решение принимает Управление автомобильных дорог Югры, по местным — администрация района, ледовую переправу отдельно освидетельствует Государственная инспекция по маломерным судам МЧС России по округу. Мы можем только сверить действующее решение по конкретному участку и назвать дату, с которой доставка становится возможной.',
  },
  {
    q: 'Если по округу открыта ступень 60 тонн, значит, мой маршрут держит 60 тонн?',
    a: 'Нет. Окружной календарь и лимит конкретного участка — разные величины. По срезу на 2 января 2026 года в пяти районах округа из семи действовало ограничение до 20 тонн, а переправа через протоку Мулигорт в Октябрьском районе была освидетельствована ровно на 20 тонн при том, что часть участков района допускала 30. Сверять нужно тот участок, по которому пойдёт машина.',
  },
]

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Зимники', item: 'https://site-08-hmao-neftegaz.example/zimniki/' },
  ],
}
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/zimniki/' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqLd) },
  ],
})

const pages = [
  ...STAGES.map((s) => ({ to: s.href, name: s.title, gist: s.gist })),
  {
    to: '/zimniki/zakrytie-i-vyvoz-tehniki/',
    name: 'Закрытие сезона и вывоз техники',
    gist: `Обратная половина календаря: с ${CLOSE_WAVE.label} по ${CLOSE_LAST.label} направления встают по очереди.`,
  },
  {
    to: '/zimniki/raschet-gruzopodyomnosti/',
    name: 'Как считают грузоподъёмность переправы',
    gist: 'Инженерная методика под цифрой на знаке: толщина льда, поправки на оттепель и трещины.',
  },
]
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><span>Зимники</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Раздел о сезоне</span>
      <h1>Зимники Югры: как устроен сезон, от которого зависит заявка</h1>
      <p>
        Зимник — не «плохая дорога», а дорога, которой вне холодного сезона не существует.
        Здесь собрано всё, что определяет, состоится ли выезд крана: ступени допуска по массе,
        кто их открывает и снимает, и почему окружной календарь никогда не заменяет цифру
        на знаке конкретной переправы.
      </p>
    </div>

    <ol class="idx">
      <li v-for="p in pages" :key="p.to" class="idx__item">
        <NuxtLink class="idx__link" :to="p.to">{{ p.name }}</NuxtLink>
        <span class="idx__gist">{{ p.gist }}</span>
      </li>
    </ol>
  </section>

  <section class="section wrap prose" style="padding-top:0;max-width:82ch">
    <h2 style="margin-bottom:16px">Дороги, которой летом нет</h2>
    <p>
      Болотами занята примерно треть площади Югры. Маршрут, по которому в январе идёт колонна тяжёлой
      техники, летом оказывается топью или руслом реки — поэтому доступ к значительной части объектов
      округа открывается только с морозами. Зимнюю автодорогу намораживают и обкатывают, ледовую
      переправу через реку или протоку промеряют и освидетельствуют отдельно. В сезоне {{ REF_SEASON }}
      в округе работали {{ OKRUG.roads }} зимние автомобильные дороги и {{ OKRUG.crossings }} ледовых
      переправы общей протяжённостью около 2,5 тысяч километров; на сезон планировалось
      {{ OKRUG.crossingsPlanned }} переправ, из которых {{ OKRUG.crossingsRegistered }} были
      зарегистрированы в {{ OKRUG.registeredDistricts }} районах.
    </p>

    <h2 style="margin:36px 0 16px">Почему допуск идёт ступенями</h2>
    <p>
      Несущая способность льда растёт вместе с толщиной, поэтому маршрут не открывают сразу на полную
      проектную массу. Сначала пускают лёгкий транспорт, затем лимит повышают. Календарь-ориентир сезона
      {{ REF_SEASON }} по округу выглядел так: с
      <NuxtLink :to="STAGES[0]!.href">{{ STAGES[0]!.dateLabel }}</NuxtLink> — до {{ STAGES[0]!.limit }} тонн,
      с <NuxtLink :to="STAGES[1]!.href">{{ STAGES[1]!.dateLabel }}</NuxtLink> — до {{ STAGES[1]!.limit }} тонн,
      с <NuxtLink :to="STAGES[2]!.href">{{ STAGES[2]!.dateLabel }}</NuxtLink> — до {{ STAGES[2]!.limit }} тонн.
      В том же сообщении МЧС по Югре прямо оговорено: фактические сроки и допустимые нагрузки
      корректируются с учётом мониторинга толщины и структуры льда, метеорологических условий и
      гидрологических характеристик. То есть календарь — рамка, а не расписание поезда.
    </p>
    <p>
      Ступени сдвигаются в обе стороны. Первый автомобильный зимник сезона {{ REF_SEASON }} открылся
      29 ноября — на месяц раньше общей рамки и сразу с грузоподъёмностью 30 тонн. Обратный случай
      встречается не реже: участок, который «по календарю» должен был подняться до тридцати, остаётся
      на двадцати, потому что промеры этого не дали.
    </p>

    <h2 style="margin:36px 0 16px">Что на самом деле стоит за словом «открыт»</h2>
    <p>
      За открытием стоят два разных документа, и путать их дорого. Зимняя автодорога вводится
      распоряжением владельца — Управления автомобильных дорог Югры для дорог межмуниципального значения
      или администрации района для местных. Ледовая переправа поверх этого проходит техническое
      освидетельствование Государственной инспекции по маломерным судам МЧС России, и именно оно даёт
      конкретную цифру допустимой массы. Пример из сезона: зимняя дорога Нарыкары — Мулигорт —
      Перегребное в Октябрьском районе введена 23 декабря 2025 года, а переправа через протоку Мулигорт
      на этом маршруте освидетельствована на 20 тонн — при том, что на части участков района допускалось 30.
      Дорога открыта, а узкое место на ней — двадцать тонн.
    </p>

    <h2 style="margin:36px 0 16px">Как этим пользоваться при планировании</h2>
    <p>
      Порядок действий, который экономит больше всего времени, обратен привычному. Сначала — дата и
      участок: какая ступень действует на маршруте к этому числу и какой лимит стоит на самой узкой его
      точке. Потом — масса машины, укладывающаяся в этот лимит. И только потом — грузоподъёмность,
      вылет стрелы и цена смены. Подобрать дату под массу можно
      <NuxtLink to="/">панелью сезона на главной</NuxtLink>, а лимиты по районам собраны в разделе
      <NuxtLink to="/napravleniya/">«Направления»</NuxtLink>.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Вопросы</span>
      <h2>Что спрашивают про сезон</h2>
    </div>
    <div class="faq" style="max-width:82ch">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote :items="[SRC.stages, SRC.districts, SRC.narykary, SRC.firstRoad, SRC.gims, SRC.bogs]" />
  </section>

  <section class="section wrap">
    <a class="btn" href="/#tablo">Открыть панель сезона и проверить дату →</a>
  </section>
</main>
</template>

<style scoped>
/* Оглавление раздела — нумерованный список с пояснением, а не сетка карточек:
   у раздела есть порядок чтения, и он должен быть виден. */
.idx { list-style: none; counter-reset: idx; margin: 0; padding: 0; max-width: 82ch; }
.idx__item {
  counter-increment: idx;
  display: grid;
  grid-template-columns: 34px 1fr;
  gap: 4px 14px;
  padding: 16px 0;
  border-top: 1px solid var(--line);
}
.idx__item:last-child { border-bottom: 1px solid var(--line); }
.idx__item::before {
  content: counter(idx, decimal-leading-zero);
  grid-row: span 2;
  font-family: var(--display);
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--accent);
}
.idx__link { font-weight: 700; font-size: 1.02rem; text-decoration: none; color: var(--ink); }
.idx__link:hover { color: var(--accent-2); text-decoration: underline; text-underline-offset: 3px; }
.idx__gist { grid-column: 2; font-size: .88rem; color: var(--muted); }
</style>
