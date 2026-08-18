<script setup lang="ts">
import { RIGS, ru } from '~/data/season'
import { SRC } from '~/data/sources'

const title = 'Ступень 30 тонн — первая дата, когда кран реально доезжает'
const description = 'Вторая ступень допуска зимников ХМАО (ориентир — 10 января): запас массы 25-тонного крана-вездехода, почему запас в 9 тонн не такой большой, как кажется, и что делает оттепель с уже открытой ступенью.'

const rig25 = RIGS[0]!
const LIMIT = 30
const reserve = Math.round((LIMIT - rig25.mass) * 100) / 100

const faqs = [
  {
    q: 'Ступень открыли — значит, она держится до конца сезона?',
    a: 'Не обязательно. Нормативная методика требует увеличивать запас по толщине льда при кратковременном потеплении продолжительностью до нескольких суток: на период оттепели допустимая нагрузка на тот же лёд временно ниже, даже если календарная ступень уже наступила. Владелец переправы вправе временно вернуть более низкий лимит по итогам промеров.',
  },
  {
    q: 'Запас в девять тонн — можно навесить гусёк и дополнительный противовес?',
    a: 'Считать нужно по паспорту конкретной машины, а не по классу. Паспортные 20,98 тонны у 25-тонного крана указаны без гуська и противовеса; съёмный противовес и оснастка добавляются к этой цифре, как и полная заправка. Запас существует, но он расходуется быстрее, чем кажется, и на въезде сверяют фактическую массу.',
  },
]

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Зимники', item: 'https://site-08-hmao-neftegaz.example/zimniki/' },
    { '@type': 'ListItem', position: 3, name: 'Ступень 30 тонн', item: 'https://site-08-hmao-neftegaz.example/zimniki/etap-30-tonn/' },
  ],
}
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/zimniki/etap-30-tonn/' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqLd) },
  ],
})
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><NuxtLink to="/zimniki/">Зимники</NuxtLink><span>/</span><span>Ступень 30 тонн</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Ступень 2 из 3</span>
      <h1>Ступень 30 тонн: дата, с которой заявка перестаёт быть теоретической</h1>
      <p>
        Первая ступень сезона, на которой стреловая техника вообще появляется на сезонных участках.
        Разница с предыдущей — одна машина в списке проходящих, и от неё зависит весь январский план.
      </p>
    </div>

    <dl class="fact">
      <div class="fact__row"><dt>Ориентир открытия</dt><dd>10 января (сезон 2025-2026)</dd></div>
      <div class="fact__row"><dt>Допустимая полная масса</dt><dd>до {{ LIMIT }} т</dd></div>
      <div class="fact__row"><dt>Сколько длится ступень</dt><dd>21 день — до открытия шестидесятитонной</dd></div>
      <div class="fact__row"><dt>Проходит из нашего парка</dt><dd>{{ rig25.name }} ({{ ru(rig25.mass) }} т)</dd></div>
    </dl>
  </section>

  <section class="section wrap prose" style="padding-top:0;max-width:82ch">
    <h2 style="margin-bottom:16px">Запас в {{ ru(reserve) }} тонны — и куда он девается</h2>
    <p>
      На бумаге всё выглядит спокойно: лимит {{ LIMIT }} тонн, масса {{ rig25.model }} —
      {{ ru(rig25.mass) }} тонны, запас {{ ru(reserve) }} тонны. Но паспортная
      цифра указана как {{ rig25.massBasis }}, а на маршрут машина идёт в рабочей комплектации:
      съёмный противовес, гусёк, если он нужен по задаче, полная заправка, инструмент, оператор.
      Каждая позиция берёт свою долю запаса, и разговор «у нас же было девять тонн в плюсе» на въезде
      не работает — там сверяют фактическую массу, а не паспортную.
    </p>
    <p>
      Практический вывод: перед выездом на сезонный участок мы фиксируем комплектацию письменно, а не
      «как обычно». Это же попадает в переписку по заявке — чтобы при разборе было видно, из чего
      складывалась заявленная масса.
    </p>

    <h2 style="margin:36px 0 16px">Три недели — короче, чем кажется</h2>
    <p>
      Между ориентирами 10 и 31 января — 21 день. Это всё окно, в котором тридцатитонная ступень
      является верхней: дальше по округу открывается шестидесятитонная, и на маршрутах, где она реально
      действует, планирование меняется. Но на участках с потолком 20 тонн тридцатитонная ступень не
      наступает вовсе, а там, где потолок 30 тонн, — она и есть предел сезона. Три разных сценария на
      одном календаре, и различает их только конкретный участок.
    </p>

    <h2 style="margin:36px 0 16px">Оттепель отменяет календарь</h2>
    <p>
      Ступень — не необратимое событие. Ледяной покров реагирует на температуру быстрее, чем это заметно
      на глаз, и нормативная методика прямо требует увеличивать требуемый запас толщины льда при
      кратковременном потеплении продолжительностью до нескольких суток. Проще говоря: в оттепель тот же
      лёд держит меньше, и допустимая нагрузка временно снижается, хотя по календарю ступень открыта.
      Отдельно снижают табличную грузоподъёмность трещины и промоины — через понижающий коэффициент.
      Механика расчёта разобрана в материале
      <NuxtLink to="/zimniki/raschet-gruzopodyomnosti/">о методике оценки грузоподъёмности переправы</NuxtLink>.
    </p>
    <p>
      Поэтому при плановой дате в январе мы сверяем состояние маршрута дважды: при согласовании заявки и
      непосредственно перед выездом. Если прогноз даёт затяжное потепление на маршруте, мы говорим об этом
      заранее, а не в день подачи техники.
    </p>

    <h2 style="margin:36px 0 16px">Что реально можно сделать 25-тонной машиной</h2>
    <p>
      Стрела {{ ru(rig25.boom) }} метра и вездеходное шасси {{ rig25.chassis }} закрывают основной поток
      промысловых задач: подъём и перестановка узлов на кустовой площадке, работа с трубной продукцией,
      монтаж блочного оборудования, обслуживание энергообъектов промысла. Ограничение здесь не в классе
      машины, а в том, что более тяжёлая до конца января на сезонный участок не выйдет — и если задача
      требует пятидесятитонника, её дата определяется
      <NuxtLink to="/zimniki/etap-60-tonn/">следующей ступенью</NuxtLink>, а не наличием техники.
      Полный паспорт этой машины — опорный контур, шасси, климатический диапазон — на странице
      <NuxtLink to="/park/kran-vezdehod-25-tonn/">«Кран-вездеход 25 т»</NuxtLink>.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Вопросы</span>
      <h2>Про вторую ступень</h2>
    </div>
    <div class="faq" style="max-width:82ch">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote :items="[SRC.stages, SRC.rig25, SRC.odm, SRC.vsn, SRC.districts]" />
  </section>

  <section class="section wrap">
    <a class="btn" href="/#tablo">Проверить свою дату в панели сезона →</a>
  </section>
</main>
</template>

<style scoped>
.fact { margin: 0; max-width: 620px; border-top: 2px solid var(--accent); }
.fact__row { display: grid; grid-template-columns: 1fr auto; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.fact dt { font-size: .86rem; color: var(--muted); }
.fact dd { margin: 0; font-family: var(--display); font-weight: 700; font-size: 1.05rem; text-align: right; }
</style>
