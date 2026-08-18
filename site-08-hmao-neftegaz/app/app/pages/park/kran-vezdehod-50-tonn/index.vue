<script setup lang="ts">
/* =============================================================================
   Паспорт машины: кран-вездеход 50 т (КС-65717-50-34 «Челябинец»).

   Волна 23. Симметрично kran-vezdehod-25-tonn: та же машина уже разобрана на
   /, /zimniki/etap-60-tonn/ и в /documents/ — но там она аргумент в расчёте
   («нагрузка на тележку 23 т» — почему запас по общей массе не спасает).
   Здесь предмет статьи — она сама: шасси, стрела, гусёк, климат. Совпадение
   цифры полной массы шасси (38 т) и фактической массы смонтированного крана
   (тоже 38 т) — не редакторская ошибка, а реальный факт из двух разных
   источников, разобранный ниже отдельным абзацем, а не молча.
   ============================================================================= */
import { PLANNING_SPEED, RIGS, SHIFT_HOURS, driveHours, ru, shiftCost } from '~/data/season'
import { SRC } from '~/data/sources'

const rig = RIGS[1]!
const sibling = RIGS[0]!

const title = 'Кран-вездеход 50 т — паспорт КС-65717-50-34 «Челябинец» на КАМАЗ-6560'
const description = 'Двигатель, опорный контур, ставка и телескопический гусёк КС-65717-50-34: чем шасси КАМАЗ-6560 8×8 держит зимник, климатический диапазон ±40 °C и на каких участках ступень 60 тонн реально открыта.'

const faqs = [
  {
    q: 'Опорный контур почти 8×7,7 метра — встанет ли машина на типовой площадке куста',
    a: 'Контур считают заранее, а не проверяют по факту на месте. 7,9 × 7,7/7,6 м на выдвинутых опорах — это площадь, свободная от построек, техники и бровки котлована со всех четырёх сторон крана. На тесной кустовой площадке в лесу это проверяется по факту размещения буровой и обвязки трубопроводов до выезда техники, а не после: если места не хватает, задачу закрывает 25-тонная машина с контуром почти вдвое компактнее — разбор на странице кран-вездехода 25 т.',
  },
  {
    q: 'Скорость посадки груза 0,14 м/мин — это медленно, это недостаток',
    a: 'Нет, это отдельный, специально более медленный режим точной посадки — не основная скорость подъёма. Тяжёлый груз на высоте нельзя сажать на фундамент или на смежный узел с той же скоростью, с которой его поднимают со склада: рывок на последних сантиметрах повреждает и груз, и то, на что он садится. Медленный режим посадки — паспортная функция крана такого класса, а не ограничение мощности гидравлики.',
  },
  {
    q: `Ставка ${rig.rate.toLocaleString('ru-RU')} ₽/час — это дорого для 50-тонной машины`,
    a: 'Смотря с чем сравнивать. У городских компаний Тюмени вилка на этот класс — от 4600 до 7500 ₽/час в зависимости от вылета, и наша ставка стоит внутри этой вилки, ближе к верхней границе — за счёт вездеходного шасси 8×8, которого нет у типового строительного крана. Минимальная смена у нас короче, чем у части городских предложений: 4 часа против 9-11, а разница между тем, что стоит на площадке, и тем, что стоит доехать туда по зимнику, разобрана отдельно ниже.',
  },
]

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Парк техники', item: 'https://site-08-hmao-neftegaz.example/park/' },
    { '@type': 'ListItem', position: 3, name: 'Кран-вездеход 50 т', item: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-50-tonn/' },
  ],
}
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }

/* Волна 33: тот же принцип, что на странице 25-тонной машины — Offer со ставкой
   RIGS[1].rate, уже опубликованной в SeasonBoard на главной; независимое рыночное
   сравнение — в прозе ниже и SRC.priceMarket50/priceMarket50alt (не кран365.ru). */
const offerLd = {
  '@context': 'https://schema.org', '@type': 'Service',
  '@id': 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-50-tonn/#service',
  name: `Аренда крана-вездехода ${rig.model}`,
  serviceType: 'Аренда автокрана-вездехода',
  description: `${rig.name} на шасси ${rig.chassis}, грузоподъёмность ${rig.capacity} т, стрела до ${ru(rig.boom)} м`,
  provider: { '@id': 'https://site-08-hmao-neftegaz.example/#business' },
  areaServed: { '@type': 'AdministrativeArea', name: 'Ханты-Мансийский автономный округ — Югра' },
  offers: {
    '@type': 'Offer',
    url: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-50-tonn/',
    priceCurrency: 'RUB',
    price: rig.rate,
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: rig.rate,
      priceCurrency: 'RUB',
      unitCode: 'HUR',
      unitText: 'час на площадке',
      referenceQuantity: { '@type': 'QuantitativeValue', value: SHIFT_HOURS, unitCode: 'HUR', description: 'минимальная смена — 3 часа работы плюс 1 час подачи техники' },
    },
  },
}

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-50-tonn/' }],
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(breadcrumbLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(faqLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(offerLd) },
  ],
})
</script>

<template>
<main>
  <nav class="crumbs wrap" aria-label="Хлебные крошки">
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><NuxtLink to="/park/">Парк техники</NuxtLink><span>/</span><span>Кран-вездеход 50 т</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Тяжёлая машина парка · {{ rig.capacity }} т</span>
      <h1>{{ rig.model }}: старшая машина парка на восьмиколёсном шасси</h1>
      <p>
        Шасси {{ rig.chassis }}, грузоподъёмность {{ rig.capacity }} т, полная масса с основной
        стрелой без противовеса — {{ ru(rig.mass) }} т. Разбор ниже — не про дату допуска (она
        разобрана в <NuxtLink to="/zimniki/etap-60-tonn/">ступени 60 тонн</NuxtLink>), а про саму
        машину: двигатель шасси, опорный контур и гусёк, которые определяют, что она может на
        площадке, а не только куда доедет.
      </p>
    </div>

    <dl class="fact">
      <div class="fact__row"><dt>Шасси</dt><dd>{{ rig.chassis }}</dd></div>
      <div class="fact__row"><dt>Опорный контур</dt><dd>{{ rig.outriggerFootprint }}</dd></div>
      <div class="fact__row"><dt>Стрела</dt><dd>{{ rig.boomType }}, до {{ ru(rig.boom) }} м</dd></div>
      <div class="fact__row"><dt>Климатический паспорт</dt><dd>{{ rig.climateRange }}</dd></div>
      <div class="fact__row"><dt>Ставка на площадке</dt><dd>от {{ rig.rate.toLocaleString('ru-RU') }} ₽/час</dd></div>
    </dl>
  </section>

  <section class="section wrap" style="padding-block:0 8px">
    <ParkModelArt :rig="rig" />
  </section>

  <section class="section wrap prose" style="padding-top:0;max-width:82ch">
    <h2 style="margin-bottom:16px">Шасси КАМАЗ-6560 — восемь ведущих колёс и 400-сильный двигатель</h2>
    <p>
      Колёсная формула 8×8 означает привод сразу на все четыре оси — редкость даже среди тяжёлых
      автокранов, где обычно ведущей остаётся часть колёс. По паспорту шасси дорожный просвет —
      400 мм, что на 15 мм больше, чем у младшей машины парка. Двигатель — КАМАЗ-740, номинальная
      мощность 294 кВт (400 л.с.), крутящий момент 1766 Н·м при рабочем объёме 11,76 л. Крановая
      установка отдельного силового агрегата не имеет — привод идёт через отбор мощности от этого
      же двигателя, поэтому именно его характеристики определяют и ход по зимнику, и работу
      гидравлики крана на площадке.
    </p>
    <p>
      Есть цифра, которую стоит назвать честно, а не обойти. Полная масса шасси по паспорту
      завода-изготовителя — 38 тонн, и это ровно та же цифра, что фактическая масса смонтированного
      крана с основной стрелой без противовеса (см. таблицу выше). Это не совпадение источников, а
      следствие инженерного решения: завод использовал грузоподъёмность контура шасси почти
      полностью под саму крановую установку, оставив резерв не на массу машины, а на нагрузку по
      осям при её распределении — отдельная паспортная цифра, 23 тонны на заднюю тележку.
    </p>

    <h2 style="margin:36px 0 16px">Опорный контур и гусёк — работа на высоте, а не только вес</h2>
    <p>
      На выдвинутых опорах машина занимает {{ rig.outriggerFootprint }} — почти вдвое больше, чем
      младшая машина парка, и это первое, что проверяют при выборе площадки на кусте. Стрела —
      {{ rig.boomType }}, максимальная высота подъёма основной стрелой — {{ rig.maxHeightNoJib }} м,
      максимальный вылет без гуська — 32,0 м. Опционально доступен телескопический гусёк
      {{ rig.jib }} — трёхступенчатое исполнение позволяет подбирать высоту под конкретную задачу, а
      не только максимальную. Отдельная паспортная цифра — скорость посадки груза 0,14 м/мин:
      специальный медленный режим для точной установки тяжёлого узла на фундамент или смежную
      конструкцию, где рывок на последних сантиметрах недопустим.
    </p>

    <h2 style="margin:36px 0 16px">Климатический паспорт: тот же предел, что у младшей машины</h2>
    <p>
      Завод указывает диапазон {{ rig.climateRange }} — формально симметричная запись того же
      сорокаградусного предела, что и у 25-тонной машины парка; отдельного северного индекса в
      документации на эту модель тоже нет. Из этого следует практический вывод: в сильный мороз
      выбор между двумя машинами парка не про то, какая из них «более арктическая» — обе рассчитаны
      на один и тот же предел, — а исключительно про массу и опорный контур относительно лимита
      конкретного участка и площадки.
    </p>

    <h2 style="margin:36px 0 16px">Ставка: рынок Тюмени, наш класс и что считается отдельно</h2>
    <p>
      У городских компаний Тюмени цифры по 50-тонному классу расходятся сильнее, чем можно подумать:
      один прайс даёт смену от 32 000 ₽ за 7 часов (около 4600 ₽/час, обычная стрела 34 м), другой —
      от 6500 до 7500 ₽/час, минимальная смена 9 часов работы плюс 2 часа дороги в городской черте.
      Наша ставка — {{ rig.rate.toLocaleString('ru-RU') }} ₽/час — ближе ко второй группе: вездеходное
      шасси {{ rig.chassis }} с приводом на все восемь колёс — не то же самое, что городской кран на
      дорожном шасси, и предложений именно такого класса на открытом рынке заметно меньше. Минимальная
      смена у нас короче городской — {{ SHIFT_HOURS }} часа, то есть от
      {{ shiftCost(rig).toLocaleString('ru-RU') }} ₽.
    </p>
    <div class="price-split">
      <div class="price-split__box price-split__box--ice">
        <span class="price-split__label">Ставка + минимальная смена</span>
        <p class="price-split__value">от {{ shiftCost(rig).toLocaleString('ru-RU') }} ₽</p>
        <p class="price-split__note">{{ rig.rate.toLocaleString('ru-RU') }} ₽/час × {{ SHIFT_HOURS }} часа у площадки</p>
      </div>
      <div class="price-split__box price-split__box--fire">
        <span class="price-split__label">Ход по зимнику, отдельно</span>
        <p class="price-split__value">≈ {{ ru(driveHours(340)) }} ч на сеть 340 км</p>
        <p class="price-split__note">Пример — вся сезонная сеть Октябрьского района, темп планирования {{ PLANNING_SPEED }} км/ч, не норматив</p>
      </div>
    </div>
    <p>
      Разница с городским тарифом не только в ставке за час: в ХМАО-Югре для организаций, работающих
      на нефтегазовые предприятия севернее 60° с. ш., действует районный коэффициент 1,7 — справка
      Государственной инспекции труда по округу. Это фон рынка труда для всей техники округа, а не
      наша собственная надбавка сверху витринной цены, и он же объясняет, почему прямое сравнение
      «час в Тюмени» и «час в Октябрьском районе» никогда не будет равенством.
    </p>

    <h2 style="margin:36px 0 16px">Где ступень 60 тонн реально открыта, а где нет</h2>
    <p>
      Календарная <NuxtLink to="/zimniki/etap-60-tonn/">ступень 60 тонн</NuxtLink> — не гарантия
      проезда именно этой машины. По срезу на 2 января 2026 года ни один из семи опубликованных
      районов округа не заявлял лимит выше 30 тонн: в
      <NuxtLink to="/napravleniya/oktyabrskiy-rayon/">Октябрьском районе</NuxtLink> лимит стоял на
      30 тоннах, а переправа через протоку Мулигорт на маршруте Нарыкары — Мулигорт — Перегребное
      была освидетельствована ровно на 20 — то есть 50-тонная машина туда не проходит физически,
      сколько бы ни было открыто по календарю округа. Окно для тяжёлой машины на тех участках, где
      лимит всё же поднимается, — 54 дня до начала волны закрытия сезона; как считать дату вывоза,
      чтобы уложиться, — в материале
      <NuxtLink to="/zimniki/zakrytie-i-vyvoz-tehniki/">«Закрытие сезона и вывоз техники»</NuxtLink>.
      Если задаче хватает меньшего вылета и контура компактнее — сравнение с младшей машиной парка
      на странице <NuxtLink to="/park/kran-vezdehod-25-tonn/">{{ sibling.model }}</NuxtLink>. Если,
      наоборот, нужен больший вылет и высота под крупный неделимый узел — на той же дате допуска есть
      <NuxtLink to="/park/kran-vezdehod-100-tonn/">кран-вездеход 100 т</NuxtLink>.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Вопросы</span>
      <h2>Про 50-тонную машину</h2>
    </div>
    <div class="faq" style="max-width:82ch">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote :items="[SRC.rig50, SRC.chassis50, SRC.stages, SRC.districts, SRC.narykary, SRC.priceMarket50, SRC.priceMarket50alt, SRC.northCoef]" />
  </section>

  <section class="section wrap">
    <a class="btn" href="/#order">Проверить машину под свой маршрут →</a>
  </section>
</main>
</template>

<style scoped>
.fact { margin: 0; max-width: 620px; border-top: 2px solid var(--accent); }
.fact__row { display: grid; grid-template-columns: 1fr auto; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.fact dt { font-size: .86rem; color: var(--muted); }
.fact dd { margin: 0; font-family: var(--display); font-weight: 700; font-size: 1.05rem; text-align: right; }

/* Волна 33: та же ледово-огненная пара, что на странице 25-тонной машины. */
.price-split { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 22px 0; max-width: 760px; }
.price-split__box { border: 1px solid var(--line); border-left: 4px solid; border-radius: 4px; padding: 16px 18px; }
.price-split__box--ice { border-left-color: var(--accent-2); background: #F4F9FC; }
.price-split__box--fire { border-left-color: var(--accent); background: #FBF0DC; }
.price-split__label { display: block; font-size: .76rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
.price-split__value { margin: 6px 0 0; font-family: var(--display); font-weight: 700; font-size: 1.25rem; }
.price-split__note { margin: 6px 0 0; font-size: .82rem; color: var(--muted); }
@media (max-width: 620px) { .price-split { grid-template-columns: 1fr; } }
</style>
