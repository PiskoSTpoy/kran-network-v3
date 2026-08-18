<script setup lang="ts">
const title = 'Что возит манипулятор — шесть грузов и их ограничители'
const description = 'Брус, ЖБИ, поддоны, бытовка, контейнер, малая спецтехника: что в каждом грузе отсекает технику — масса, длина борта, вылет или точки строповки.'

const SITE = 'https://site-02-mo-manipulyator.example'

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: `${SITE}/gruzy/` }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Грузы', item: `${SITE}/gruzy/` },
    ],
  })}],
})

const sources = [
  { label: 'ГОСТ 33757-2016 «Поддоны плоские деревянные. Технические условия» — номинальные нагрузки', href: 'https://docs.cntd.ru/document/1200140410' },
  { label: 'ГОСТ 24454-80 «Пиломатериалы хвойных пород. Размеры» — длины 1,0–6,5 м с градацией 0,25 м', href: 'https://docs.cntd.ru/document/1200004283' },
  { label: 'ГОСТ Р 53350-2009 (ИСО 668:1995) «Контейнеры грузовые серии 1» — размеры и масса брутто', href: 'https://docs.cntd.ru/document/1200072594' },
  { label: 'Постановление Правительства РФ от 21.12.2020 № 2200, приложения № 1 и № 2 — габариты и допустимая масса ТС', href: 'https://www.consultant.ru/document/cons_doc_LAW_371981/' },
]
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><span>Грузы</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <h1>Манипулятор подбирают по грузу, а не по названию услуги</h1>
      <p>«Доставка с разгрузкой» — это один и тот же процесс для любого груза, и как критерий выбора он бесполезен. Реально решают четыре величины: масса одного подъёма, длина груза, требуемый вылет и наличие точек, за которые груз вообще можно взять.</p>
    </div>

    <div class="prose">
      <h2 style="margin-bottom:14px">Четыре ограничителя, и они редко совпадают</h2>
      <p><b>Масса одного подъёма.</b> Самая очевидная величина — и самая переоценённая. У большинства бытовых грузов она заведомо в пределах любой КМУ: поддон по ГОСТ 33757-2016 несёт номинально 1250 кг (размер 1200×800), 1350 кг (1200×1000) и всего 1000 кг, если на нём один крупногабаритный груз или мешки. Даже лёгкий класс поднимает втрое больше.</p>
      <p><b>Грузоподъёмность борта.</b> Вот она отсекает по-настоящему. Soosan SCS334 на шасси Hyundai HD78 поднимает стрелой 3,2 т, а на борт принимает 2,5 т — то есть кран сильнее кузова. Заявка «шесть поддонов кирпича» упирается не в стрелу и не в место на платформе, а в паспортную грузоподъёмность машины.</p>
      <p><b>Длина.</b> Пиломатериал по ГОСТ 24454-80 нормируется длинами от 1,0 до 6,5 м с шагом 0,25 м, плита перекрытия ПК 60.12-8 — 6000 мм, бытовка — типовые 6000 мм, 20-футовый контейнер — 6058 мм. Всё это не ложится на борт 4,5 м. Груз, выступающий за габарит спереди или сзади более чем на метр, по разделу 23 ПДД обозначается знаком «Крупногабаритный груз» — а значит, рейс перестаёт быть обычным.</p>
      <p><b>Точки строповки.</b> Плита берётся за четыре монтажные петли, контейнер — за верхние фитинги, бытовка — за раму, а не за обшивку, мини-погрузчик — за штатные проушины, если они есть. Груз без предусмотренных точек подъёма — это не задача для КМУ, сколько бы он ни весил.</p>

      <h2 style="margin:34px 0 14px">Почему длина важнее массы в Подмосковье</h2>
      <p>Порог 6 метров разделяет парк надвое. Борт короче шести метров есть только у двухосных машин — и именно они по полной массе (7,5 и 8,18 т) не достигают порога 12 т, за которым нужен пропуск на МКАД. Борт длиннее шести метров стоит на трёхосных КАМАЗах с полной массой 24–24,8 т, а это уже гарантированный пропуск.</p>
      <p>Из этого следует правило, которое стоит держать в голове при планировании: как только в заявке появляется шестиметровый груз — брус, плита, бытовка, контейнер, — рейс автоматически становится «трёхосным», а маршрут в Москву — «с пропуском». Не потому, что груз тяжёлый, а потому что он длинный.</p>
    </div>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <h2>Шесть грузов по отдельности</h2>
    </div>
    <div class="cargo-grid">
      <NuxtLink v-for="c in CARGO" :key="c.slug" class="cargo-card card" :to="`/gruzy/${c.slug}/`">
        <h3>{{ c.name }}</h3>
        <p class="cargo-card__tag">{{ c.tagline }}</p>
        <p class="cargo-card__lim"><b>Отсекает:</b> {{ c.limiter }}</p>
        <span class="cargo-card__start">Начинаем подбор с класса {{ c.startClass }}</span>
      </NuxtLink>
    </div>

    <AppSources :items="sources" />
  </section>

  <section class="section wrap" style="padding-top:0">
    <a class="btn" href="/#konfigurator">Подобрать машину и увидеть цену →</a>
  </section>
</main>
</template>

<style scoped>
.cargo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.cargo-card { display: block; text-decoration: none; padding: 24px; }
.cargo-card h3 { font-size: 1.1rem; }
.cargo-card__tag { margin-top: 6px; color: var(--muted); font-size: .86rem; }
.cargo-card__lim { margin-top: 14px; font-size: .84rem; }
.cargo-card__start { display: block; margin-top: 12px; font-size: .78rem; font-weight: 700; color: var(--accent-ink); }
@media (max-width: 1000px) { .cargo-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 700px) { .cargo-grid { grid-template-columns: 1fr; } }
</style>
