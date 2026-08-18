<script setup lang="ts">
/* =============================================================================
   Главная — приборная панель сезона.

   Волна 16 сняла с этой страницы всё, что делало её типовой витриной сети:
   hero-иллюстрацию со сценой и свечением, бегущую строку, полосу «цифр»,
   секцию «как работаем» из четырёх одинаковых карточек, витрины услуг и
   географии. Первым экраном теперь идёт то, ради чего сюда приходят: таблица
   «дата → допустимая масса → какая техника проходит» и статус текущей ступени.
   Всё остальное на странице — следствия этой таблицы, а не блоки вокруг неё.
   ============================================================================= */
import { useCardTilt } from '~/composables/useCardTilt'
import { DIRECTIONS, OKRUG, PLANNING_SPEED, RIGS, STAGES, driveHours, ru } from '~/data/season'
import { SRC } from '~/data/sources'
import { LEAD_ENDPOINT } from '~/utils/contacts'

const title = 'Зимники Югры: с какой даты проходит кран — календарь ступеней по массе'
const description = 'Панель сезона: плановая дата выезда и направление → действующий лимит массы, какие краны-вездеходы проходят и с какой даты. Ступени 20/30/60 т, лимиты по семи районам ХМАО.'

const serviceLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: 'Аренда крана-вездехода на месторождения ХМАО с расчётом проходимости по зимнику',
  provider: { '@id': 'https://site-08-hmao-neftegaz.example/#business' },
  areaServed: 'Ханты-Мансийский автономный округ — Югра',
  offers: {
    '@type': 'Offer',
    priceCurrency: 'RUB',
    price: '4000',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: '4000', priceCurrency: 'RUB', unitText: 'HOUR' },
  },
}

useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-08-hmao-neftegaz.example/' }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(serviceLd) }],
})

useCardTilt('[data-tilt]', 6)

const rig25 = RIGS[0]!
const rig50 = RIGS[1]!

// Заявка. Волна 35: форма шлёт реальный POST на общий Cloudflare Worker lead-relay
// (LEAD_ENDPOINT из utils/contacts.ts, пока плейсхолдер-домен до wrangler deploy).
// Поля «Объект и направление» и «Дата выезда» у worker'а нет — они не теряются,
// а склеиваются в единое поле comment, которое worker пересылает в Telegram.
// Вместо модального alert() (он вырывает фокус, не читается как статус формы и
// не остаётся на экране) — инлайновое сообщение в role="status": скринридер
// объявляет его сам, зрячий пользователь видит его рядом с кнопкой и может
// перечитать. Пока эндпоинт не задеплоен, запрос падает по DNS — тогда вместо
// тишины показываем честный фоллбэк с рабочим номером телефона.
const SITE_PHONE = '+7 (903) 519-45-88'
const SITE_TEL_HREF = `tel:${SITE_PHONE.replace(/[^\d+]/g, '')}`

const orderName = ref('')
const orderPhone = ref('')
const orderObject = ref('')
const orderDate = ref('')
const orderWebsite = ref('') // honeypot: у людей всегда пусто, боты обычно заполняют все поля

type OrderStatus = 'idle' | 'sending' | 'success' | 'error'
const orderStatus = ref<OrderStatus>('idle')

async function onOrderSubmit() {
  orderStatus.value = 'sending'
  const commentParts = [orderObject.value.trim()]
  if (orderDate.value) commentParts.push(`желаемая дата выезда: ${orderDate.value}`)
  try {
    const res = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: 'site-08',
        name: orderName.value,
        phone: orderPhone.value,
        comment: commentParts.filter(Boolean).join(' · '),
        page: location.pathname,
        website: orderWebsite.value,
      }),
    })
    orderStatus.value = res.ok ? 'success' : 'error'
  } catch {
    orderStatus.value = 'error'
  }
}
</script>

<template>
<main>
  <div class="wrap">
    <SeasonBoard />
  </div>

  <section class="section wrap" id="stupeni">
    <div class="section-head">
      <span class="eyebrow">Ступени сезона</span>
      <h2>Между ступенями меняется не цена, а список машин, которые доедут</h2>
      <p>
        Зимник не открывается сразу на полную грузоподъёмность: лёд набирает несущую способность
        постепенно, и допуск повышают ступенями. Разбор каждой ступени — что она реально даёт
        заказчику крана и чего на ней ещё нельзя.
      </p>
    </div>
    <StupeniLadder />
    <div class="stupeni">
      <NuxtLink v-for="s in STAGES" :key="s.key" class="stupen card" :to="s.href" data-tilt>
        <span class="stupen__limit">до {{ s.limit }} т</span>
        <span class="stupen__date">с {{ s.dateLabel }}</span>
        <span class="stupen__gist">{{ s.gist }}</span>
      </NuxtLink>
    </div>
    <p class="stupeni__after">
      Даты — ориентир прошлого сезона. В самом решении МЧС по Югре оговорено, что фактические сроки
      и допустимые нагрузки корректируются по мониторингу толщины и структуры льда, погоде и
      гидрологии. Отдельно живёт обратная половина календаря —
      <NuxtLink to="/zimniki/zakrytie-i-vyvoz-tehniki/">закрытие сезона и вывоз техники</NuxtLink>:
      в прошлом сезоне разброс между первым и последним закрытым направлением составил почти месяц.
    </p>
  </section>

  <section class="section wrap" id="napravleniya">
    <div class="section-head">
      <span class="eyebrow">Направления</span>
      <h2>Окружная ступень и лимит вашего участка — разные цифры</h2>
      <p>
        По срезу Управления автодорог Югры на 2 января 2026 года в округе работали {{ OKRUG.roads }} зимние
        автодороги и {{ OKRUG.crossings }} ледовых переправы общей протяжённостью около
        {{ ru(OKRUG.km / 1000) }} тыс. км. В пяти районах из семи стояло
        ограничение 20 т — то есть даже после открытия шестидесятитонной ступени по округу конкретный
        маршрут мог оставаться двадцатитонным.
      </p>
    </div>
    <RegionStats />
    <div class="tbl-scroll">
      <table class="tbl">
        <caption class="tbl__caption">
          Сезонная сеть по районам: лимит массы, объём сети и ход по сезонным участкам
          (оценка по нашему темпу планирования {{ PLANNING_SPEED }} км/ч — не норматив)
        </caption>
        <thead>
          <tr>
            <th scope="col">Направление</th>
            <th scope="col">Лимит на 02.01.2026</th>
            <th scope="col">Зимников / переправ</th>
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
            <td>{{ d.roads }} / {{ d.crossings }}</td>
            <td>{{ d.kmLabel }}</td>
            <td>≈ {{ ru(driveHours(d.km)) }} ч</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="stupeni__after">
      «Сезонных км» — суммарная длина зимних участков района, а не расстояние до вашей точки.
      Разница бывает кратной: в Нижневартовском районе на пять зимников приходится почти 120 км сезонного
      полотна, при том что до Ларьяка от Нижневартовска около 255 км по маршруту — остальное идёт по
      круглогодичной сети. <NuxtLink to="/napravleniya/">Разбор всех направлений</NuxtLink> — с поимённым
      списком участков и переправ.
    </p>
  </section>

  <section class="section wrap" id="massa">
    <div class="section-head">
      <span class="eyebrow">Главная ошибка в заявке</span>
      <h2>Цифра на знаке — это масса машины, а не то, что она поднимет</h2>
    </div>
    <div class="massa-grid">
      <div class="prose">
      <p>
        Ограничение на въезде задаётся по допустимой полной массе транспортного средства с грузом.
        Грузоподъёмность крюка к этой цифре отношения не имеет, и разница не косметическая:
        {{ rig25.name.toLowerCase() }} ({{ rig25.model }}, {{ rig25.chassis }}) весит
        <b>{{ ru(rig25.mass) }} т</b> — {{ rig25.massBasis }}. То есть на двадцатитонной ступени не проходит
        даже он, хотя «двадцать пять» и «двадцать» на слух кажутся близкими.
      </p>
      <p>
        {{ rig50.name }} ({{ rig50.model }}, {{ rig50.chassis }}, стрела {{ ru(rig50.boom) }} м) весит
        <b>{{ ru(rig50.mass) }} т</b>, и у него есть вторая цифра, о которой на переправе спрашивают отдельно:
        нагрузка на заднюю тележку {{ rig50.axle }} т. Ограничение по общей массе и ограничение по оси —
        не одно и то же, и владелец переправы вправе поставить оба.
      </p>
      <p>
        Практическое следствие простое: при одинаковой задаче на площадке выигрывает та машина, которая
        укладывается в действующую ступень собственной массой. Если такой нет — переносится дата, а не
        «пробуем проехать». Почему лимит вообще такой, а не другой, разобрано в материале
        <NuxtLink to="/zimniki/raschet-gruzopodyomnosti/">о методике расчёта грузоподъёмности переправы</NuxtLink>.
        Полный паспорт всех машин парка — шасси, опорный контур, климатический диапазон — собран в
        разделе <NuxtLink to="/park/">«Парк техники»</NuxtLink>.
      </p>
    </div>
    <div class="massa-art">
      <CraneWinterRoad />
      <p class="massa-art__cap">Кран-вездеход на зимней дороге: масса машины — то, что сверяют со знаком, а не грузоподъёмность крюка</p>
    </div>
    </div>
  </section>

  <section class="section wrap" id="dve-daty">
    <div class="section-head">
      <span class="eyebrow">Две даты</span>
      <h2>В заявке на зимник всегда две даты, а не одна</h2>
    </div>
    <SeasonProgressBar />
    <div class="prose">
      <p>
        Заезд считают все. Дату вывоза не считает почти никто — и это самая дорогая забывчивость сезона.
        Закрытие идёт волной: в прошлом сезоне движение по зимним дорогам Кондинского района прекратили
        с 26 марта, а последний зимник округа — «Деревня Соснина — граница Томской области» длиной 1,5 км
        в Нижневартовском районе — закрыли только 21 апреля. Кран, не успевший выйти до закрытия своего
        маршрута, остаётся на объекте до следующего сезона: это не штраф и не спор, это отсутствие дороги.
      </p>
      <p>
        Поэтому в переписке по заявке мы фиксируем обе даты и сверяем каждую с действующим решением
        владельца дороги, а в акте по итогам работ указываем ступень и лимит массы, действовавшие на дату
        выезда, — подтверждение, что маршрут был легальным для машины такого веса. Как это связано с
        разрешительными документами — в разделе <NuxtLink to="/documents/">«Документы»</NuxtLink>.
      </p>
    </div>
  </section>

  <section class="section wrap" style="padding-block:0">
    <SourceNote
      :items="[SRC.stages, SRC.districts, SRC.kondinsky, SRC.lastRoad, SRC.rig25, SRC.rig50, SRC.larjak, SRC.iceRules]"
      note="Сроки и лимиты каждого сезона объявляются заново и корректируются по промерам льда. Темп 30 км/ч — наше допущение для планирования, а не установленный режим движения."
    />
  </section>

  <section class="section wrap" id="order">
    <div class="section-head">
      <span class="eyebrow">Заявка</span>
      <h2>Проверим вашу дату и маршрут</h2>
      <p>Назовите объект и плановую дату — сверим ступень, лимит участка и массу подходящей машины, прежде чем что-то обещать по срокам.</p>
    </div>
    <form class="order-form" @submit.prevent="onOrderSubmit">
      <div class="order-form__field">
        <label for="order-name">Ваше имя / компания</label>
        <input id="order-name" v-model="orderName" type="text" name="name" autocomplete="organization" maxlength="120" placeholder="ООО «Пример» / Иван" />
      </div>
      <div class="order-form__field">
        <label for="order-phone">Телефон <span class="order-form__req" aria-hidden="true">*</span><span class="sr-only">, обязательное поле</span></label>
        <input
          id="order-phone"
          v-model="orderPhone"
          type="tel"
          name="phone"
          autocomplete="tel"
          inputmode="tel"
          maxlength="30"
          placeholder="+7 900 000-00-00"
          pattern="[\d\s\(\)+\-]{10,}"
          title="Не меньше 10 символов: цифры, пробелы, скобки, плюс и дефис"
          aria-describedby="order-phone-hint"
          required
        />
        <span id="order-phone-hint" class="order-form__hint">Не меньше 10 символов — только цифры, пробелы, скобки, «+» и дефис.</span>
      </div>
      <div class="order-form__field">
        <label for="order-object">Объект и направление</label>
        <input id="order-object" v-model="orderObject" type="text" name="object" autocomplete="off" maxlength="160" placeholder="Куст на Приобском, Ханты-Мансийский район" />
      </div>
      <div class="order-form__field">
        <!-- Не «Плановая дата выезда»: ровно так называется поле в панели сезона выше,
             и при переборе полей формы скринридером две одинаковые подписи на одной
             странице неразличимы. -->
        <label for="order-date">Желаемая дата выезда</label>
        <input id="order-date" v-model="orderDate" type="date" name="date" aria-describedby="order-date-hint" />
        <span id="order-date-hint" class="order-form__hint">Если дата ещё плавает — оставьте пустым, подберём ближайшую проходимую.</span>
      </div>
      <!-- Honeypot от ботов: реальным пользователям поле не видно и недоступно ни с
           клавиатуры (tabindex="-1"), ни через скринридер (aria-hidden) — человек его
           никогда не заполнит, а простые боты заполняют все поля формы подряд. -->
      <input
        id="order-website"
        v-model="orderWebsite"
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        style="position:absolute; left:-9999px; opacity:0; height:0; width:0;"
      />
      <button class="btn" type="submit" :disabled="orderStatus === 'sending'">
        {{ orderStatus === 'sending' ? 'Отправляем…' : 'Отправить заявку →' }}
      </button>
    </form>
    <!-- Живая область объявляется скринридеру, только если контейнер с role="status"
         УЖЕ был в DOM до появления текста. Поэтому пустой контейнер рендерится всегда
         (нулевая высота, вне грида формы — на вёрстку не влияет), а внутрь него
         вставляется сообщение. -->
    <div class="order-live" role="status" aria-live="polite">
      <p v-if="orderStatus === 'success'" class="order-form__status">
        Заявка отправлена, мы перезвоним.
      </p>
      <p v-else-if="orderStatus === 'error'" class="order-form__status">
        Заявка не отправлена, позвоните: <a :href="SITE_TEL_HREF">{{ SITE_PHONE }}</a>.
      </p>
    </div>
  </section>
</main>
</template>

<style scoped>
/* Ступени — три карточки, а не сетка «услуг»: главное в карточке цифра лимита,
   набранная тем же Playfair, что и остальные цифры сайта. */
.stupeni { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.stupen { display: grid; gap: 6px; align-content: start; padding: 24px; text-decoration: none; }
.stupen__limit { font-family: var(--display); font-size: clamp(1.6rem, 3vw, 2.1rem); font-weight: 700; color: var(--accent-2); }
.stupen__date { font-size: .82rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--ink); }
.stupen__gist { margin-top: 4px; font-size: .9rem; color: var(--muted); }
.stupeni__after { margin-top: 20px; font-size: .88rem; color: var(--muted); max-width: 82ch; }
.stupeni__after a { color: var(--accent-2); text-decoration: underline; text-underline-offset: 3px; }
.stupeni__after a:hover { color: var(--ink); }

.tbl-scroll { overflow-x: auto; }
.tbl { border-collapse: collapse; width: 100%; min-width: 680px; background: var(--surface); }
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

.order-form { display: grid; gap: 16px; max-width: 420px; }
.order-form__field { display: grid; gap: 6px; }
.order-form__field label { font-size: .82rem; font-weight: 600; color: var(--ink); }
.order-form__req { color: var(--accent-2); }
.order-form__hint { font-size: .76rem; color: var(--muted); }
/* граница поля раньше была var(--line) — 1,37:1 к белому фону: границу поля ввода
   WCAG 1.4.11 требует минимум 3:1, потому что она единственное, что обозначает
   границы компонента. var(--muted) даёт 5,05:1 */
.order-form input { background: #fff; border: 1px solid var(--muted); border-radius: 4px; color: var(--ink); padding: 13px 14px; font-family: inherit; font-size: 1rem; width: 100%; }
.order-form input::placeholder { color: var(--muted); opacity: 1; }
.order-form input:focus { border-color: var(--accent-2); }
.order-live { max-width: 420px; }
.order-form__status { background: #FBF0DC; border-left: 3px solid var(--accent); border-radius: 4px; padding: 12px 14px; font-size: .86rem; color: var(--ink); margin-top: 16px; }

/* #massa — текст и line-art иллюстрация крана рядом: картинка не «для красоты
   сверху», а справа от абзаца, который она поддерживает, и складывается в
   одну колонку на узком экране раньше, чем текст успевает потесниться. */
.massa-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(220px, 340px); gap: clamp(24px, 4vw, 48px); align-items: start; }
.massa-art { position: sticky; top: 100px; }
.massa-art__cap { margin-top: 10px; font-size: .78rem; color: var(--muted); text-align: center; }

@media (max-width: 860px) {
  .stupeni { grid-template-columns: 1fr; }
  .massa-grid { grid-template-columns: 1fr; }
  .massa-art { position: static; max-width: 380px; margin-inline: auto; }
}
</style>
