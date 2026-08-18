<script setup lang="ts">
// Волна 16. Главная перевёрнута: сайт перестал быть лендингом с текстовым hero
// и стал инструментом. Первый экран — грузовой конфигуратор с открытой тарифной
// таблицей; hero, stat-bar, trust-bar, бегущая строка, иллюстрация и блок шагов
// «01–04» удалены целиком, а не спрятаны ниже. Ось сайта — груз (/gruzy/),
// география — шоссе (/napravleniya/), парк — одна сравнительная таблица.
import { ref } from 'vue'

const title = 'Манипулятор в Московской области — подбор по грузу и цена за километр'
const description = 'Грузовой конфигуратор: выбираете груз и точку на шоссе — получаете класс машины, борт, вылет и цену. Открытая таблица «плечо от МКАД × класс».'

const faqs = [
  {
    q: 'Почему первым делом спрашивают груз, а не тоннаж машины?',
    a: 'Потому что тоннаж — это вывод, а не вход. У каждого груза свой ограничитель: у поддонов это грузоподъёмность борта (сам поддон по ГОСТ 33757-2016 несёт максимум 1,25–1,35 т), у бруса и плит — длина борта, у контейнера — габарит, у мини-техники — наличие штатных точек строповки. Заказчик знает, что он везёт; какой класс это требует, считает конфигуратор.',
  },
  {
    q: 'Почему у самой мощной машины в таблице самый короткий вылет?',
    a: 'Это не ошибка таблицы, а физика КМУ. Palfinger PK 23500A имеет грузовой момент 22,4 т·м при максимальном вылете 8,0 м, а Kanglim KS1256G-II — 15 т·м при вылете 18,7 м. Момент — это произведение массы на вылет: чтобы достать дальше, стрелу удлиняют секциями, и на конце остаётся всё меньше. У того же PK 23500 в исполнении E вылет 16,5 м, но момент падает до 20,7 т·м, а грузоподъёмность на конце — до 960 кг.',
  },
  {
    q: 'Что означает подсветка строки в тарифной таблице?',
    a: 'Строка — плечо от МКАД в одну сторону, ближайшее к введённому вами километражу; колонка — класс, который конфигуратор подобрал под ваш груз. На пересечении стоит полная цена смены: ставка класса плюс километраж в обе стороны по 55 ₽/км. Никакой второй цены «по факту» нет — то, что в клетке, и есть счёт.',
  },
  {
    q: 'Нужен ли пропуск, если груз едет из области в Москву?',
    a: 'Зависит от полной массы конкретной машины, а не от класса «на словах». Двухосный манипулятор Soosan SCS334 на Hyundai HD78 имеет полную массу 7,5 т — порог 12 т для въезда на МКАД с 06:00 до 22:00 он не преодолевает, пропуск не нужен. Трёхосный КАМАЗ-65115 с Kanglim — 24,8 т, пропуск обязателен. Он бесплатный, оформляем сами, но привязан к конкретной машине: подменить технику утром рейса нельзя.',
  },
  {
    q: 'Сколько поддонов реально влезает на борт?',
    a: 'Считается не по площади, а по массе. На борт Soosan SCS334 (4,505 м, грузоподъёмность 2,5 т) по площади становится шесть поддонов 1200×800, но шесть поддонов кирпича — это около 7,5 т, то есть втрое больше допустимого. Реально едут два. На КАМАЗ-65117 с бортом 6,648 м и грузоподъёмностью 11,2 т — восемь, и снова упирается в массу, а не в место.',
  },
]

useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'website', twitterCard: 'summary_large_image' })
useHead({
  link: [{ rel: 'canonical', href: 'https://site-02-mo-manipulyator.example/' }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }),
  }],
})

// Волна 35. Форма шлёт реальный POST на общий Cloudflare Worker lead-relay
// (LEAD_ENDPOINT из utils/contacts.ts, пока плейсхолдер-домен до wrangler deploy).
// Пока эндпоинт не задеплоен, запрос падает по DNS — вместо alert() или тишины
// постоянная живая область role="status" с честным текстом и рабочим телефоном.
const orderName = ref('')
const orderPhone = ref('')
const orderCargo = ref('')
const orderWebsite = ref('') // honeypot: у людей всегда пусто, боты обычно заполняют все поля

type OrderStatus = 'idle' | 'sending' | 'success' | 'error'
const orderStatus = ref<OrderStatus>('idle')

async function onOrderSubmit() {
  orderStatus.value = 'sending'
  try {
    const res = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        site: 'site-02',
        name: orderName.value,
        phone: orderPhone.value,
        comment: orderCargo.value,
        page: location.pathname,
        website: orderWebsite.value,
      }),
    })
    orderStatus.value = res.ok ? 'success' : 'error'
  } catch {
    orderStatus.value = 'error'
  }
}

const sources = [
  { label: 'Постановление Правительства РФ от 21.12.2020 № 2200 — Правила перевозок грузов, приложения № 1–3 (габариты, допустимая масса, осевые нагрузки)', href: 'https://www.consultant.ru/document/cons_doc_LAW_371981/' },
  { label: 'ГОСТ 33757-2016 «Поддоны плоские деревянные» — номинальные нагрузки 1000/1250/1350 кг', href: 'https://docs.cntd.ru/document/1200140410' },
  { label: 'ПДД РФ, раздел 23 «Перевозка грузов» — обозначение груза, выступающего более чем на 1 м', href: 'https://www.consultant.ru/document/cons_doc_LAW_2709/9f6f60efaee3994438e38b50a90595abfaaaf5a2/' },
  { label: 'Приказ Ростехнадзора от 26.11.2020 № 461 — ФНП по подъёмным сооружениям (п. 112, порог 30 м до ВЛ свыше 50 В)', href: 'https://www.consultant.ru/document/cons_doc_LAW_373321/' },
  { label: 'Паспортные характеристики машин парка — ссылки по каждой строке в таблице раздела «Парк»', href: '/park/' },
]
</script>

<template>
<main>
  <div class="wrap">
    <AppCargoConfigurator />
  </div>

  <!-- Честная плашка метрик. Не про масштаб бизнеса (его на сайте демонстративно
       нет, см. секцию #honesty ниже) — про то, что реально разобрано в этих
       материалах. Все три числа читаются из тех же массивов, что и остальной
       сайт (CARGO/DIRECTIONS/TARIFF_BANDS_KM), а не подписаны вручную: если
       кто-то добавит седьмой груз или пятое направление, плашка не разъедется
       молча с реальным содержанием, как уже случалось с характеристиками парка. -->
  <div class="wrap">
    <div class="honest-bar">
      <p class="honest-bar__lead">Не про масштаб компании — про то, что реально разобрано на этом сайте:</p>
      <dl class="honest-bar__grid">
        <div class="honest-bar__item">
          <dt class="honest-bar__label">типов груза разобрано по ограничителям</dt>
          <dd class="honest-bar__num">{{ CARGO.length }}</dd>
        </div>
        <div class="honest-bar__item">
          <dt class="honest-bar__label">направления по шоссе, не по районам</dt>
          <dd class="honest-bar__num">{{ DIRECTIONS.length }}</dd>
        </div>
        <div class="honest-bar__item">
          <dt class="honest-bar__label">плеч в открытой тарифной таблице</dt>
          <dd class="honest-bar__num">{{ TARIFF_BANDS_KM.length }}</dd>
        </div>
        <div class="honest-bar__item">
          <dt class="honest-bar__label">дата сверки тарифов и паспортов техники</dt>
          <dd class="honest-bar__num honest-bar__num--date">12.08.2026</dd>
        </div>
      </dl>
    </div>
  </div>

  <section class="section wrap" id="gruzy">
    <div class="section-head">
      <h2>Шесть грузов, по которым чаще всего вызывают манипулятор</h2>
      <p>Разделы построены не по услугам, а по тому, что лежит в кузове: у каждого груза свой ограничитель, и он почти никогда не совпадает с тем, что называют в заявке.</p>
    </div>
    <div class="cargo-grid">
      <NuxtLink v-for="c in CARGO" :key="c.slug" class="cargo-card card" :to="`/gruzy/${c.slug}/`">
        <span class="cargo-card__icon" aria-hidden="true"><AppCargoIcon :slug="c.slug" /></span>
        <h3>{{ c.name }}</h3>
        <p class="cargo-card__tag">{{ c.tagline }}</p>
        <dl class="cargo-card__facts">
          <div><dt>Масса подъёма</dt><dd>{{ c.unitMass }}</dd></div>
          <div><dt>Габарит</dt><dd>{{ c.unitSize }}</dd></div>
          <div><dt>Отсекает</dt><dd>{{ c.limiter }}</dd></div>
        </dl>
      </NuxtLink>
    </div>
  </section>

  <section class="section wrap" id="tarif">
    <div class="section-head">
      <h2>Из чего складывается цифра в таблице</h2>
    </div>
    <div class="tarif-grid">
      <div class="prose">
        <p>Смена — восемь часов. Ставка смены зависит только от класса машины: 7 500 ₽ для лёгкого класса, 9 500 ₽ для среднего, 13 500 ₽ для тяжёлого, 18 000 ₽ для сверхтяжёлого. Второе слагаемое — плечо: километр от МКАД до адреса, умноженный на 55 ₽ и на два, потому что машина едет туда и обратно, а не остаётся у вас на участке.</p>
        <p>Такой расчёт даёт неожиданный результат на дальних адресах: рейс лёгкой машиной в Орехово-Зуево (78 км по Горьковскому шоссе) стоит 7 500 + 8 580 = 16 080 ₽, то есть плечо дороже самой смены. Именно поэтому на дальнем плече выгоднее один рейс машиной побольше, чем два рейса машиной поменьше — и это видно прямо в таблице, а не выясняется после второго выезда.</p>
        <p>Обратная ситуация в ближнем поясе. Мытищи — 1 км от МКАД, плечо 110 ₽: цена рейса практически равна ставке класса, и весь разговор сводится к тому, какая машина нужна, а не сколько до вас ехать.</p>
      </div>
      <AppTorqueDiagram />
    </div>
  </section>

  <section class="section wrap" id="ne-vhodit">
    <div class="section-head">
      <h2>Что в смену не входит</h2>
    </div>
    <div class="prose">
      <ul>
        <li><b>Ручная переноска за пределами вылета стрелы.</b> Манипулятор кладёт груз там, куда достаёт стрела. Занос в дом, разбор поддона по кирпичу, перекладка внутри участка — работа вашей бригады.</li>
        <li><b>Простой по вине заказчика.</b> Площадка не готова, не приехал получатель, не открыли ворота — тарифицируется по факту. «На всякий случай» в базовую цену это не заложено.</li>
        <li><b>Второй адрес погрузки.</b> Забрать груз в двух местах за рейс технически можно, но это плюс время смены; считаем заранее, чтобы цифра в таблице не разошлась со счётом.</li>
        <li><b>Работа в выходные и праздники.</b> Отдельная ставка, называем до подтверждения даты.</li>
        <li><b>Наряд-допуск при работе ближе 30 м от воздушной линии.</b> Оформляется с сетевой организацией и занимает время: это не наценка, это срок.</li>
      </ul>
      <p>Пропуска на МКАД, ТТК и Садовое кольцо в этом списке нет намеренно: они бесплатные, и включать их в счёт отдельной строкой не за что.</p>
    </div>
  </section>

  <section class="section wrap" id="park">
    <div class="section-head">
      <h2>Четыре машины рядом: борт против вылета</h2>
      <p>Одна таблица вместо четырёх страниц с описаниями. Сравнение показывает то, чего не видно в отдельной карточке: момент и вылет тянут в разные стороны.</p>
    </div>
    <div class="park-panel">
      <AppFleetTable compact />
    </div>
    <NuxtLink class="btn" to="/park/" style="margin-top:22px">Полная таблица: грузоподъёмность на вылете и источники →</NuxtLink>
  </section>

  <!-- Волна 30: честное расширение охвата (модель kran365.ru) — манипулятор
       остаётся собственным парком, всё, что шире, идёт через партнёрскую сеть.
       Баннер, а не ещё один пункт в cargo-grid: это другая ось (вид техники,
       не груз), и смешивать её с картой грузов значило бы стереть разницу
       «наш парк vs партнёр», которую вся страница-назначение объясняет. -->
  <section class="section wrap" id="set" style="padding-top:0">
    <NuxtLink to="/uslugi/lyubaya-tehnika-cherez-set/" class="network-banner card">
      <span class="network-banner__badge">Партнёрская сеть</span>
      <h2 class="network-banner__title">Нужен автокран, башенный, гусеничный кран или автовышка?</h2>
      <p class="network-banner__text">Манипулятор — это наш собственный парк. Технику шире мы не выдаём за свою: подбираем и подаём её через проверенную партнёрскую сеть, а расчёт собираем под задачу, а не берём из прайса.</p>
      <span class="network-banner__cta">Как мы подбираем через сеть →</span>
    </NuxtLink>
  </section>

  <section class="section wrap" id="napravleniya">
    <div class="section-head">
      <h2>Четыре шоссе, а не четыре района</h2>
      <p>Плечо считается по трассе, поэтому и направления разобраны по шоссе. Внутри каждого — свой профиль грузов и своя точка, где заканчивается предсказуемый асфальт.</p>
    </div>
    <div class="dir-grid">
      <NuxtLink v-for="d in DIRECTIONS" :key="d.slug" class="dir-card card" :to="`/napravleniya/${d.slug}/`">
        <h3>{{ d.name }} шоссе</h3>
        <span class="dir-card__road">{{ d.road }}</span>
        <p>{{ d.cargoProfile }}</p>
        <span class="dir-card__km">{{ d.towns[0]!.name }} {{ d.towns[0]!.km }} км · {{ d.towns[d.towns.length - 1]!.name }} {{ d.towns[d.towns.length - 1]!.km }} км</span>
      </NuxtLink>
    </div>
  </section>

  <section class="section wrap" id="moskva">
    <div class="section-head">
      <h2>Московский адрес — отдельный слой поверх заявки</h2>
    </div>
    <div class="prose">
      <p>С 06:00 до 22:00 въезд на МКАД без пропуска запрещён грузовикам полной массой свыше 12 тонн, на Третье транспортное кольцо — грузовикам грузоподъёмностью свыше 1 тонны. Отдельно и жёстче работает экологический класс: машине ниже Евро-2 на МКАД нельзя вообще, ниже Евро-3 — нельзя на ТТК, и пропуск это ограничение не снимает.</p>
      <p>Практический вывод из таблицы парка: порог 12 тонн проходит ровно между вторым и третьим рядом. Двухосные машины (7,5 и 8,18 т полной массы) в город едут свободно; трёхосные (24,0 и 24,8 т) — только с пропуском. То есть выбор между «средним» и «тяжёлым» классом для московского адреса — это не про деньги, а про то, успеете ли вы оформить допуск к дате рейса.</p>
      <p>Пропуск бесплатный и оформляется на конкретный государственный номер. Из этого следует то, о чём заказчики узнают в последний момент: подменить машину утром рейса нельзя — вместе с машиной уедет и допуск. Полный разбор трёх зон, порядка оформления и штрафов — в <NuxtLink to="/blog/propusk-mkad-ttk-gruzovik/">отдельной статье</NuxtLink>.</p>
    </div>
  </section>

  <section class="section wrap" id="ploshchadka">
    <div class="section-head">
      <h2>Площадка отсекает технику раньше, чем груз</h2>
    </div>
    <div class="prose">
      <p>В работе манипулятор шире, чем в движении: он вывешивается на выносные опоры. У Kanglim KS1256G-II расстояние между опорами — 5 566 мм, то есть машине нужна полоса почти в шесть метров, а не только место под колёсами. На улице садового товарищества шириной в одну машину точка стоянки нередко оказывается единственной, и вылет считается от неё, а не от ворот участка.</p>
      <p>Второй ограничитель — провода. Пункт 112 ФНП, утверждённых приказом Ростехнадзора от 26.11.2020 № 461, требует наряд-допуск при работе ближе 30 метров от крайнего провода воздушной линии напряжением более 50 В. Бытовая линия 0,4 кВ вдоль улицы посёлка под этот порог попадает, поэтому в Подмосковье он срабатывает заметно чаще, чем ожидает заказчик. Геометрия КМУ у линии разобрана <NuxtLink to="/blog/ohrannaya-zona-lep-manipulyator/">отдельно</NuxtLink>.</p>
      <p>Третий — ширина груза. Допустимая ширина транспортного средства по приложению № 1 к постановлению Правительства РФ № 2200 — 2,55 метра. Борт КАМАЗ-65115 ровно 2,55 м: любой груз, выступающий за борт вбок, уже превышает габарит и требует специального разрешения, а не просто пропуска.</p>
    </div>
  </section>

  <section class="section wrap" id="dokumenty">
    <div class="section-head">
      <h2>Что оформляется на рейс</h2>
    </div>
    <div class="prose">
      <p>Основной перевозочный документ — транспортная накладная по форме из постановления Правительства РФ от 21.12.2020 № 2200; форма 1-Т (ТТН) обязательна только для отдельных категорий грузов. На технику оформляется путевой лист. Что именно попадает в каждый документ и что меняется с переходом на электронные перевозочные документы — в <NuxtLink to="/documents/ttn-i-putevoy-list/">разборе перевозочных документов</NuxtLink>.</p>
      <p>Оператор подаётся только с допуском на кран-манипуляторную установку — это отдельный вид допуска, не совпадающий с удостоверением крановщика; разница разобрана в <NuxtLink to="/blog/attestaciya-operatora-kmu/">статье про допуск оператора КМУ</NuxtLink>.</p>
    </div>
  </section>

  <section class="section wrap" id="honesty">
    <div class="section-head">
      <h2>Чего вы не найдёте на этом сайте — и почему</h2>
    </div>
    <div class="prose">
      <p>Раздела отзывов нет: он появится, когда будут первые реальные заказы через сайт со ссылками на настоящие профили в картах — не раньше. Фотографий «нашей техники» нет: стоковые снимки чужих машин под видом собственного парка мы не ставим. Реквизиты компании публикуются по мере оформления документов.</p>
      <p>Зато есть то, чего обычно не показывают: таблица цен целиком, паспортные характеристики машин со ссылками на источники и честная строка о том, что самая мощная КМУ в парке достаёт всего на восемь метров. Если что-то из этого важно для решения — спросите прямо при заявке, ответим без прикрас.</p>
    </div>
  </section>

  <section class="section wrap" id="faq">
    <div class="section-head">
      <h2>Частые вопросы</h2>
    </div>
    <div class="faq">
      <details v-for="f in faqs" :key="f.q" class="faq__item">
        <summary>{{ f.q }}</summary>
        <p>{{ f.a }}</p>
      </details>
    </div>
  </section>

  <section class="section wrap" id="order">
    <div class="section-head">
      <h2>Оставить заявку</h2>
    </div>
    <form class="order-form" @submit.prevent="onOrderSubmit">
      <p class="order-form__req">Звёздочкой отмечено обязательное поле.</p>
      <div class="order-form__field">
        <label for="order-name">Ваше имя или компания</label>
        <input id="order-name" v-model="orderName" type="text" name="name" autocomplete="name" />
      </div>
      <div class="order-form__field">
        <label for="order-phone">Телефон <span aria-hidden="true">*</span><span class="sr-only">, обязательное поле</span></label>
        <input
          id="order-phone"
          v-model="orderPhone"
          type="tel"
          name="phone"
          autocomplete="tel"
          inputmode="tel"
          required
          aria-describedby="order-phone-hint"
        />
        <span id="order-phone-hint" class="order-form__hint">Формат любой: +7 900 000-00-00 или 8 900 0000000.</span>
      </div>
      <div class="order-form__field">
        <label for="order-cargo">Что и куда везём</label>
        <input id="order-cargo" v-model="orderCargo" type="text" name="cargo" autocomplete="off" />
      </div>
      <!-- Honeypot от ботов: реальным пользователям поле не видно и недоступно
           ни с клавиатуры, ни через скринридер. Человек его никогда не заполнит. -->
      <input
        id="order-website"
        v-model="orderWebsite"
        class="order-form__hp"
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
      <!-- Живая область присутствует в DOM с самого начала: если создавать её
           по факту отправки, часть скринридеров не успевает её озвучить. -->
      <p class="order-form__status" role="status">
        <template v-if="orderStatus === 'success'">
          Заявка отправлена, мы перезвоним.
        </template>
        <template v-else-if="orderStatus === 'error'">
          Заявка не отправлена: форма пока в демо-режиме, запрос не прошёл. Позвоните по
          номеру <a :href="SITE_TEL_HREF">{{ SITE_PHONE }}</a>, задачу примем сразу.
        </template>
      </p>
    </form>
  </section>

  <div class="wrap" style="padding-bottom:40px">
    <AppSources :items="sources" />
  </div>
</main>
</template>

<style scoped>
.cargo-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.cargo-card { display: block; text-decoration: none; padding: 24px; transition: box-shadow .18s ease, transform .18s ease, border-color .18s ease; }
.cargo-card h3 { font-size: 1.1rem; }
.cargo-card__tag { margin-top: 6px; color: var(--muted); font-size: .86rem; }
.cargo-card__facts { margin: 16px 0 0; display: grid; gap: 8px; }
.cargo-card__facts div { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 10px; }
.cargo-card__facts dt { font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--accent-ink); padding-top: 2px; }
.cargo-card__facts dd { margin: 0; font-size: .82rem; color: var(--muted); }
/* Иконка груза: та же мягкая зелёная плашка, что и .accent-soft-бейджи по сайту. */
.cargo-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--accent-soft);
  color: var(--accent-ink);
  margin-bottom: 14px;
}
.cargo-card__icon svg { width: 27px; height: 27px; }

.dir-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.dir-card { display: block; text-decoration: none; padding: 24px; transition: box-shadow .18s ease, transform .18s ease, border-color .18s ease; }
.dir-card h3 { font-size: 1.1rem; }
.dir-card__road { display: inline-block; margin-top: 6px; background: var(--accent-soft); color: var(--accent-ink); font-size: .72rem; font-weight: 700; letter-spacing: .04em; padding: 4px 10px; border-radius: 100px; }
.dir-card p { margin-top: 12px; color: var(--muted); font-size: .86rem; }
.dir-card__km { display: block; margin-top: 12px; font-family: var(--display); font-weight: 700; color: var(--accent-ink); font-size: .92rem; }

/* Волна 19: подъём + мягкое зелёное свечение при наведении (bento-язык сайта).
   translateY/box-shadow-hover уже даёт общий .card:hover в main.css — здесь
   только добавляем цветной акцент и чуть более тёплую рамку поверх него. */
.cargo-card:hover, .dir-card:hover {
  border-color: var(--accent);
  box-shadow: 0 16px 34px rgba(47, 122, 79, .18), var(--shadow-hover);
}

/* Честная плашка метрик — между конфигуратором и разделом «Грузы». */
.honest-bar {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: clamp(20px, 3vw, 30px);
  margin-block: clamp(20px, 3vw, 30px) 0;
}
.honest-bar__lead { font-size: .88rem; color: var(--muted); max-width: 60ch; }
.honest-bar__grid { margin: 18px 0 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.honest-bar__item { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.honest-bar__label { order: 2; font-size: .76rem; color: var(--muted); line-height: 1.35; }
.honest-bar__num { order: 1; margin: 0; font-family: var(--display); font-weight: 800; font-size: clamp(1.6rem, 3vw, 2.1rem); color: var(--accent-ink); }
.honest-bar__num--date { font-size: clamp(1.05rem, 2.1vw, 1.3rem); }

/* Таблица парка в bento-панели вместо голого блока — тот же контейнерный язык,
   что у конфигуратора и честной плашки, только для строк вместо карточек. */
.park-panel {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: clamp(14px, 2.2vw, 24px);
  transition: box-shadow .18s ease;
}
.park-panel:hover { box-shadow: 0 16px 34px rgba(47, 122, 79, .14), var(--shadow-hover); }

/* Баннер-мост к /uslugi/lyubaya-tehnika-cherez-set/ — сама ссылка растянута
   на всю карточку (крупная область клика), а не мелкий «→» внутри блока. */
.network-banner { display: block; text-decoration: none; padding: clamp(22px, 3vw, 30px); }
.network-banner__badge { display: inline-block; background: var(--accent-soft); color: var(--accent-ink); font-size: .72rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; padding: 5px 12px; border-radius: 100px; }
.network-banner__title { margin-top: 14px; font-size: clamp(1.2rem, 2.4vw, 1.5rem); max-width: 56ch; }
.network-banner__text { margin-top: 10px; color: var(--muted); font-size: .92rem; max-width: 62ch; }
.network-banner__cta { display: inline-block; margin-top: 16px; color: var(--accent-ink); font-weight: 700; font-size: .9rem; }
.network-banner:hover { border-color: var(--accent); box-shadow: 0 16px 34px rgba(47, 122, 79, .18), var(--shadow-hover); }

/* Секция «Из чего складывается цена» — прайс-проза слева, схема момента справа. */
.tarif-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(240px, 300px); gap: clamp(24px, 3vw, 40px); align-items: start; }

.order-form { display: grid; gap: 14px; max-width: 420px; }
.order-form__req { font-size: .8rem; color: var(--muted); }
.order-form__field { display: grid; gap: 6px; }
.order-form__field label { font-size: .8rem; color: var(--muted); font-weight: 600; }
.order-form__hint { font-size: .76rem; color: var(--muted); }
/* border: --field-line = 3.41:1 к белому (WCAG 1.4.11); --line давал 1.25:1 */
.order-form input { background: #fff; border: 1px solid var(--field-line); border-radius: 12px; color: var(--ink); padding: 13px 14px; min-height: 44px; font-family: inherit; font-size: .95rem; }
/* Honeypot: перебивает min-height/padding обычных полей, чтобы inline height:0/width:0
   из style-атрибута (см. verification-требование Волны 35) реально давали нулевой бокс. */
.order-form input.order-form__hp { min-height: 0; padding: 0; border: 0; }
.order-form button { min-height: 48px; justify-content: center; }
.order-form button:disabled { opacity: .65; cursor: not-allowed; }
.order-form__status:not(:empty) { background: var(--accent-soft); border-radius: 12px; padding: 12px 14px; font-size: .88rem; }
.order-form__status a { color: var(--accent-ink); font-weight: 700; white-space: nowrap; }

@media (max-width: 1000px) { .cargo-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 900px) { .tarif-grid { grid-template-columns: 1fr; } }
@media (max-width: 800px) { .honest-bar__grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 700px) {
  .cargo-grid, .dir-grid { grid-template-columns: 1fr; }
  .cargo-card__facts div { grid-template-columns: 1fr; gap: 2px; }
}
</style>
