<script setup lang="ts">
/* =============================================================================
   Паспорт машины: кран-вездеход 25 т (КС-55713-5К-1).

   Волна 23. Эта модель уже фигурирует на /, /zimniki/etap-30-tonn/ и в /documents/ —
   но везде как аргумент в чужом расчёте («вот почему в лимит 30 т проходит
   именно она»). Здесь предмет статьи — сама машина: то, что определяет её
   поведение на площадке и в снегу, а не только итоговую массу на въезде.
   Пересечения с etap-30-tonn по цифре массы неизбежны (одна и та же машина),
   но состав фактов другой: опорный контур, тип стрелы, климатический паспорт,
   шины и раздатка шасси — ни один из них на etap-30-tonn не упоминается.
   ============================================================================= */
import { PLANNING_SPEED, RIGS, SHIFT_HOURS, driveHours, ru, shiftCost } from '~/data/season'
import { SRC } from '~/data/sources'

const rig = RIGS[0]!
const sibling = RIGS[1]!

const title = 'Кран-вездеход 25 т — паспорт КС-55713-5К-1 на шасси КАМАЗ-43118'
const description = 'Опорный контур, шины и раздатка КС-55713-5К-1: чем шасси КАМАЗ-43118 6×6 отличается от обычного автокрана, климатический диапазон −40…+40 °C, ставка и на какой ступени сезона машина реально работает.'

const faqs = [
  {
    q: 'Гусёк 7,5 метра — можно навесить и остаться на той же ступени сезона',
    a: 'Технически гусёк добавляет высоту подъёма (с 21,6 до 29 м), а не только вес. Съёмный гусёк и его подвеска входят в рабочую комплектацию сверх паспортных 20,98 тонны без гуська и противовеса — то есть тот же запас до тридцатитонного лимита, который расходуется на топливо и оснастку, расходуется и на гусёк. Комплектацию под задачу мы фиксируем в заявке заранее, а не решаем на месте.',
  },
  {
    q: 'Чем шасси 6×6 реально лучше на зимнике, чем обычный городской автокран',
    a: 'Не одним параметром, а их суммой. Блокировка межосевого дифференциала раздаточной коробки не даёт буксующей оси просто провернуться вхолостую на льду, широкопрофильные шины с централизованной подкачкой позволяют на месте снизить давление и увеличить пятно контакта на рыхлом снегу, а дорожный просвет 385 мм выше, чем у обычного шасси той же грузоподъёмности. Ни один из этих параметров не заменяет лимит массы на переправе — они решают вопрос проходимости уже после того, как машина в лимит вписалась.',
  },
  {
    q: 'Почему ставка на площадке — не вся цена вызова машины',
    a: `Потому что в ней нет хода по зимнику. Ставка ${rig.rate.toLocaleString('ru-RU')} ₽/час и минимальная смена — это работа и время у площадки. Дорога туда и обратно считается тем же часом, но отдельной строкой: например, для сети Нижневартовского района (около 120 км) это ещё около ${ru(driveHours(120))} часа хода при нашем темпе планирования ${PLANNING_SPEED} км/ч. Обе цифры фиксируются в заявке заранее, а не складываются на площадке по факту.`,
  },
]

const breadcrumbLd = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Главная', item: 'https://site-08-hmao-neftegaz.example/' },
    { '@type': 'ListItem', position: 2, name: 'Парк техники', item: 'https://site-08-hmao-neftegaz.example/park/' },
    { '@type': 'ListItem', position: 3, name: 'Кран-вездеход 25 т', item: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-25-tonn/' },
  ],
}
const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }

/* Волна 33: Offer/priceSpecification — ставка та же, что в SeasonBoard на главной
   (RIGS[0].rate, не менялась с первой волны сайта), здесь впервые как структурированные
   данные конкретно на паспорте машины. Рыночная вилка для сравнения — см. прозу ниже
   и SRC.priceMarket25a/25b, независимые от кран365.ru источники. */
const offerLd = {
  '@context': 'https://schema.org', '@type': 'Service',
  '@id': 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-25-tonn/#service',
  name: `Аренда крана-вездехода ${rig.model}`,
  serviceType: 'Аренда автокрана-вездехода',
  description: `${rig.name} на шасси ${rig.chassis}, грузоподъёмность ${rig.capacity} т, стрела до ${ru(rig.boom)} м`,
  provider: { '@id': 'https://site-08-hmao-neftegaz.example/#business' },
  areaServed: { '@type': 'AdministrativeArea', name: 'Ханты-Мансийский автономный округ — Югра' },
  offers: {
    '@type': 'Offer',
    url: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-25-tonn/',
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
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/park/kran-vezdehod-25-tonn/' }],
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
    <NuxtLink to="/">Главная</NuxtLink><span>/</span><NuxtLink to="/park/">Парк техники</NuxtLink><span>/</span><span>Кран-вездеход 25 т</span>
  </nav>

  <section class="section wrap" style="padding-top:8px">
    <div class="section-head">
      <span class="eyebrow">Лёгкая машина парка · {{ rig.capacity }} т</span>
      <h1>{{ rig.model }}: 25-тонник, который проезжает на три недели раньше</h1>
      <p>
        Шасси {{ rig.chassis }}, грузоподъёмность {{ rig.capacity }} т, собственная масса без гуська
        и противовеса — {{ ru(rig.mass) }} т. Разбор ниже — не про дату допуска (она разобрана в
        <NuxtLink to="/zimniki/etap-30-tonn/">ступени 30 тонн</NuxtLink>), а про саму машину: что в
        шасси и крановой установке отвечает за проходимость и работу на тесной площадке.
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
    <h2 style="margin-bottom:16px">Шасси КАМАЗ-43118 — вездеход, а не «крановое шасси»</h2>
    <p>
      Колёсная формула 6×6 означает, что ведущие все три оси, а не задняя тележка, как у типового
      строительного автокрана. К этому в раздаточной коробке добавлена блокировка межосевого
      дифференциала с пневматическим управлением — она не даёт буксующей оси просто провернуться
      вхолостую, когда соседняя стоит на плотном снегу. Дорожный просвет шасси — 385 мм, а на
      колёсах, по паспорту завода, стоят широкопрофильные шины размером 425/85 R21 либо 390/95 R20
      с централизованной системой подкачки: давление в шинах можно снизить прямо на месте, увеличив
      пятно контакта на рыхлом насте. Отдельно опубликован преодолеваемый подъём — 60% (31°) и
      габаритный радиус разворота 11,5-12,3 м, важный при развороте на узкой зимней дороге, где
      кюветы по обе стороны не расчищены.
    </p>
    <p>
      Ни один из этих параметров не заменяет лимит массы на переправе: машина массой 20,98 тонны
      всё равно не проходит на двадцатитонной ступени, сколько бы ни было пятно контакта у шины.
      Шасси решает другой вопрос — доедет ли машина, которая уже вписалась в лимит, до самой
      площадки по рыхлому насту и обратно.
    </p>

    <h2 style="margin:36px 0 16px">Опорный контур и стрела — тесная площадка куста</h2>
    <p>
      На выдвинутых опорах кран занимает {{ rig.outriggerFootprint }}, на убранных — {{ rig.outriggerTravel }}:
      именно вторая цифра определяет, пройдёт ли машина по узкому зимнику мимо соседней техники, не
      разворачивая опоры. Стрела — {{ rig.boomType }}, максимальная высота подъёма без гуська —
      {{ rig.maxHeightNoJib }} м, максимальный вылет — 21,0 м. Съёмный решётчатый гусёк
      {{ rig.jib }} поднимает высоту подъёма до 29 м — актуально для высоких конструкций на кустовой
      площадке, где стрелы без гуська не хватает по высоте, а не по вылету. Скорость подъёма груза —
      от 6,5 до 40,0 м/мин на номинальном режиме (увеличенная — 13,0 м/мин), поворот поворотной
      части — 0,4-2,5 об/мин: диапазон скоростей достаточен и для точной посадки груза на фундамент,
      и для быстрого цикла на погрузке.
    </p>

    <h2 style="margin:36px 0 16px">Климатический паспорт: −40…+40 °C без отдельной северной маркировки</h2>
    <p>
      Завод указывает диапазон {{ rig.climateRange }} как стандартное исполнение крановой установки;
      отдельного индекса вроде «ХЛ1» для этой модели в документации нет. На практике сорокаградусный
      предел покрывает подавляющее большинство рабочих морозов сезона в Югре — вопрос в другом: при
      экстремальных морозах ограничивающим фактором почти всегда становится не паспорт машины, а
      состояние самой ледовой переправы, которая в сильный холод набирает несущую способность быстрее,
      а в оттепель — наоборот, требует более строгого запаса. Привод крановой установки идёт от
      двигателя шасси через отбор мощности, отдельного силового агрегата у крана нет — значит,
      холодный пуск всей машины утром на площадке один, а не два.
    </p>

    <h2 style="margin:36px 0 16px">Ставка на площадке и что в неё не входит</h2>
    <p>
      Открытые предложения по 25-тонной технике в Сургуте и Тюмени расходятся заметно: у стандартной
      комплектации со стрелой 21 м — от 1900 до 3500 ₽/час, у конфигурации с увеличенным вылетом до
      43-50 м — уже 4500-6500 ₽/час. Наша ставка — {{ rig.rate.toLocaleString('ru-RU') }} ₽/час — стоит
      ближе ко второй группе не случайно: паспортная высота подъёма {{ rig.maxHeightNoJib }} м вырастает
      до 29 м со съёмным гуськом {{ rig.jib }}, а это уже не базовая, а расширенная конфигурация машины.
      Минимальная смена — {{ SHIFT_HOURS }} часа (3 часа работы плюс 1 час подачи техники), то есть от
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
        <p class="price-split__value">≈ {{ ru(driveHours(120)) }} ч на плечо 120 км</p>
        <p class="price-split__note">Пример — сеть Нижневартовского района, темп планирования {{ PLANNING_SPEED }} км/ч, не норматив</p>
      </div>
    </div>
    <p>
      Смена на площадке и ход по зимнику — не одна цифра, а две, и обе по той же ставке. Ставка не
      учитывает и северную специфику самого региона: по справке Государственной инспекции труда, для
      организаций, обслуживающих нефтегазовые предприятия севернее 60° с. ш. в ХМАО-Югре, действует
      районный коэффициент 1,7 — это не наша наценка, а фон рынка труда, в котором работает вся
      техника округа, включая городские компании из сравнения выше.
    </p>

    <h2 style="margin:36px 0 16px">Где эта машина реально работает по сезону</h2>
    <p>
      По окружному календарю 25-тонная машина — первая, которая физически проезжает: на
      <NuxtLink to="/zimniki/etap-20-tonn/">двадцатитонной ступени</NuxtLink> не проходит даже она
      (20,98 т больше 20 т), а с открытием
      <NuxtLink to="/zimniki/etap-30-tonn/">тридцатитонной ступени</NuxtLink> — уже да, с запасом
      чуть больше девяти тонн. Но и здесь есть направление, где календарная ступень ничего не решает:
      по срезу на 2 января 2026 года в
      <NuxtLink to="/napravleniya/nizhnevartovskiy-rayon/">Нижневартовском районе</NuxtLink> лимит
      стоял на 20 тоннах — то есть даже эта, самая лёгкая машина парка в него не укладывается
      независимо от того, какая ступень открыта по округу. Методика, по которой вообще считается
      лимит конкретной переправы, разобрана в материале
      <NuxtLink to="/zimniki/raschet-gruzopodyomnosti/">о расчёте грузоподъёмности</NuxtLink>. Если
      задаче нужна не проходимость, а вылет и высота больше паспортных, в парке есть ещё две машины —
      <NuxtLink to="/park/kran-vezdehod-50-tonn/">{{ sibling.model }}</NuxtLink> и
      <NuxtLink to="/park/kran-vezdehod-100-tonn/">кран-вездеход 100 т</NuxtLink>.
    </p>
  </section>

  <section class="section wrap" style="padding-top:0">
    <div class="section-head">
      <span class="eyebrow">Вопросы</span>
      <h2>Про 25-тонную машину</h2>
    </div>
    <div class="faq" style="max-width:82ch">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote :items="[SRC.rig25, SRC.chassis25, SRC.stages, SRC.districts, SRC.priceMarket25a, SRC.priceMarket25b, SRC.northCoef]" />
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

/* Волна 33: ставка (лёд, спокойная база) против хода по зимнику (пламя, переменная
   часть) — та же цветовая логика, что у .board__status--open/--build в SeasonBoard. */
.price-split { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 22px 0; max-width: 760px; }
.price-split__box { border: 1px solid var(--line); border-left: 4px solid; border-radius: 4px; padding: 16px 18px; }
.price-split__box--ice { border-left-color: var(--accent-2); background: #F4F9FC; }
.price-split__box--fire { border-left-color: var(--accent); background: #FBF0DC; }
.price-split__label { display: block; font-size: .76rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); }
.price-split__value { margin: 6px 0 0; font-family: var(--display); font-weight: 700; font-size: 1.25rem; }
.price-split__note { margin: 6px 0 0; font-size: .82rem; color: var(--muted); }
@media (max-width: 620px) { .price-split { grid-template-columns: 1fr; } }
</style>
