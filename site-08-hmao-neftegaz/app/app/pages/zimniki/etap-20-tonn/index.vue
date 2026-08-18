<script setup lang="ts">
import { DIRECTIONS, RIGS, ru } from '~/data/season'
import { SRC } from '~/data/sources'

const title = 'Ступень 20 тонн — зимник открыт, но кран ещё не проходит'
const description = 'Первая ступень допуска зимников ХМАО (ориентир — 25 декабря): что означает лимит 20 тонн, почему в него не укладывается даже 25-тонный кран-вездеход и что делать с декабрьской заявкой.'

const rig25 = RIGS[0]!
const rig50 = RIGS[1]!
const capped = DIRECTIONS.filter((d) => d.cap === 20)

const faqs = [
  {
    q: 'Кран 25 тонн — это же меньше, чем «до 20 тонн» с запасом?',
    a: 'Нет, это разные величины. «25 тонн» — грузоподъёмность крюка, а на въезде сверяют допустимую полную массу самой машины. У КС-55713-5К-1 на шасси КАМАЗ-43118 масса без гуська и противовеса — 20,98 тонны, то есть двадцатитонный лимит превышен ещё до навески оснастки и заправки.',
  },
  {
    q: 'Что тогда вообще ездит по двадцатитонной ступени?',
    a: 'Транспорт, чья собственная масса укладывается в 20 тонн: снабжение, вахтовые перевозки, лёгкая техника. Ступень открывает маршрут для жизнеобеспечения посёлков и промыслов, а не для стреловой техники. Для крана это ступень ожидания, а не ступень выезда.',
  },
]

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Зимники', item: 'https://site-08-hmao-neftegaz.example/zimniki/' },
    { '@type': 'ListItem', position: 3, name: 'Ступень 20 тонн', item: 'https://site-08-hmao-neftegaz.example/zimniki/etap-20-tonn/' },
  ],
}
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/zimniki/etap-20-tonn/' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqLd) },
  ],
})
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><NuxtLink to="/zimniki/">Зимники</NuxtLink><span>/</span><span>Ступень 20 тонн</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Ступень 1 из 3</span>
      <h1>Ступень 20 тонн: маршрут уже есть, крана на нём ещё нет</h1>
      <p>
        Самая обидная ступень сезона. Дорога официально открыта, по ней идёт снабжение, а заявка на кран
        всё равно не выполняется — потому что лимит считают по массе машины, а не по её грузоподъёмности.
      </p>
    </div>

    <dl class="fact">
      <div class="fact__row"><dt>Ориентир открытия</dt><dd>25 декабря (сезон 2025-2026)</dd></div>
      <div class="fact__row"><dt>Допустимая полная масса</dt><dd>до 20 т</dd></div>
      <div class="fact__row"><dt>Сколько длится ступень</dt><dd>16 дней — до открытия тридцатитонной</dd></div>
      <div class="fact__row"><dt>Проходит из нашего парка</dt><dd>ни одна машина</dd></div>
    </dl>
  </section>

  <section class="section wrap prose" style="padding-top:0;max-width:82ch">
    <h2 style="margin-bottom:16px">Арифметика, из-за которой срывается декабрьская заявка</h2>
    <p>
      Заказчик читает «до 20 тонн», смотрит на кран грузоподъёмностью 25 тонн и делает вывод, что нужен
      кран полегче. Дальше выясняется, что легче — не бывает: {{ rig25.model }} на шасси
      {{ rig25.chassis }} весит <b>{{ ru(rig25.mass) }} т</b>, и это {{ rig25.massBasis }}. С гуськом,
      противовесом, полным баком и оператором цифра только растёт. Разрыв с лимитом — меньше тонны, но
      он есть, и на въезде его не округляют в вашу пользу.
    </p>
    <p>
      Вторая машина парка — {{ rig50.model }} на шасси {{ rig50.chassis }} — весит {{ ru(rig50.mass) }} т,
      то есть почти вдвое больше ступени. Ей до открытого маршрута ещё две ступени.
      Итог простой: <b>с 25 декабря по 9 января стреловой техники на сезонных участках нет вообще</b>,
      как бы ни горели сроки объекта.
    </p>

    <h2 style="margin:36px 0 16px">Для кого тогда открывают первую ступень</h2>
    <p>
      Для того, ради чего зимники и строят: снабжения посёлков и промыслов, завоза топлива, продуктов,
      расходных материалов, вахтовых перевозок. Двадцать тонн — это про транспорт, который живёт
      маршрутом, а не про технику, которая на нём работает. Понимание этой границы снимает половину
      споров: перевозчик не «не хочет ехать» — он не проходит по массе.
    </p>

    <h2 style="margin:36px 0 16px">Где 20 тонн — не первая ступень, а потолок сезона</h2>
    <p>
      Самое неприятное следствие ступени: во многих районах она же оказывается и последней. По срезу
      Управления автодорог Югры на 2 января 2026 года ограничение до 20 тонн стояло в
      {{ capped.length }} районах округа из семи опубликованных:
      {{ capped.map((d) => d.short).join(', ') }}. Для маршрутов внутри них наступление окружной
      тридцатитонной и шестидесятитонной ступеней ничего не меняет — узкое место остаётся двадцатитонным
      до конца сезона, пока владелец дороги не объявит иное по итогам промеров.
    </p>
    <p>
      Проверять это нужно не по округу, а по своему участку: лимиты и поимённый состав зимников и переправ
      по каждому направлению собраны в разделе <NuxtLink to="/napravleniya/">«Направления»</NuxtLink>.
    </p>

    <h2 style="margin:36px 0 16px">Что делать с заявкой, которая пришла в декабре</h2>
    <ul>
      <li>Сдвинуть выезд на <NuxtLink to="/zimniki/etap-30-tonn/">тридцатитонную ступень</NuxtLink> — ориентир 10 января, это ближайшая дата, когда 25-тонная машина укладывается в лимит.</li>
      <li>Проверить, нет ли у объекта круглогодичного подъезда: в городах округа и на части промысловых площадок кран идёт по постоянной сети и сезон вообще не при чём.</li>
      <li>Разделить задачу: часть работ, требующая только подъёма лёгких узлов, иногда закрывается техникой, которая в двадцать тонн укладывается.</li>
      <li>Поставить заявку в очередь на первую проходимую дату — в конце декабря спрос на январские окна уже сформирован.</li>
    </ul>
    <p>
      Чего делать не стоит — рассчитывать на «договоримся». Открытие и снятие ступеней — решение владельца
      дороги по промерам льда, и оно не обсуждается с перевозчиком.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Вопросы</span>
      <h2>Про первую ступень</h2>
    </div>
    <div class="faq" style="max-width:82ch">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote :items="[SRC.stages, SRC.districts, SRC.rig25, SRC.rig50]" />
  </section>

  <section class="section wrap">
    <a class="btn" href="/#tablo">Подобрать ближайшую проходимую дату →</a>
  </section>
</main>
</template>

<style scoped>
/* Сводка ступени — таблица определений: слева величина, справа значение.
   Никаких карточек: у ступени нет «преимуществ», у неё есть параметры. */
.fact { margin: 0; max-width: 620px; border-top: 2px solid var(--accent); }
.fact__row { display: grid; grid-template-columns: 1fr auto; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.fact dt { font-size: .86rem; color: var(--muted); }
.fact dd { margin: 0; font-family: var(--display); font-weight: 700; font-size: 1.05rem; text-align: right; }
</style>
