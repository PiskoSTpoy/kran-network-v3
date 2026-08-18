import type { Metadata } from "next";
import Link from "next/link";
import KpForm from "./components/KpForm";
import PrintButton from "./components/PrintButton";
import Sources from "./components/Sources";
import SpecIllustration from "./components/SpecIllustration";
import { SITE, PHONE_HREF, PHONE_TEXT, FACT_CHECK, MIN_SHIFT_HOURS, CONDITION_LABELS, PRICE, PARK, OBJECT_TYPES, DISTRICTS, shiftTotal, rub } from "./site-data";

/*
  Волна 16. Главная перестроена под порядок чтения закупщика:
  условия и документы → спецификация техники → прайс → типы объектов →
  ограничения по срокам → география → контакт. Убраны hero-иллюстрация,
  бегущая строка, счётчики stat-bar и подзаголовок «кроме тоннажа и цены…»,
  а пошаговый визард-калькулятор заменён открытым прайс-листом: закупщику
  нужен документ, который можно приложить к заявке, а не игра в вопросы.

  Волна 19. Структура документа не тронута — вернули визуальную насыщенность
  в языке делового документа: doc-toc получил нумерацию-«клаузулу» и тонкие
  разделители (было — строка чипов), hero — честную metadata-плашку (дата
  актуальности, число пунктов «Условий», число типов объектов — всё считано
  из site-data.ts, ничего не выдумано), specifikaciya — line-art чертёж крана
  с лёгким параллаксом (SpecIllustration, клиентский компонент), price — hover
  мягкой тенью и подъёмом на строках (см. globals.css, блок «Прайс»).
*/

const title = "Автокран в Санкт-Петербурге по договору: условия, спецификация, прайс-лист";
const description =
  "Автокран 25–130 т в СПб для корпоративного заказчика: условия договора и расчётов, спецификация техники таблицей, открытый прайс-лист и запрос КП с полем для реквизитов.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const serviceLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Аренда автокрана с экипажем 25–130 тонн",
  provider: { "@id": `${SITE}/#business` },
  areaServed: "Санкт-Петербург",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Прайс-лист на аренду автокрана в Санкт-Петербурге",
    itemListElement: PRICE.map((p) => ({
      "@type": "Offer",
      name: `Автокран ${p.cls}`,
      priceCurrency: "RUB",
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(p.rate),
        priceCurrency: "RUB",
        unitText: "HOUR",
        valueAddedTaxIncluded: false,
      },
      eligibleQuantity: { "@type": "QuantitativeValue", minValue: MIN_SHIFT_HOURS, unitText: "HOUR" },
    })),
  },
};

const toc = [
  { href: "#usloviya", label: "Условия договора и расчётов" },
  { href: "#dokumenty", label: "Документы в закупку" },
  { href: "#specifikaciya", label: "Спецификация техники" },
  { href: "#price", label: "Прайс-лист" },
  { href: "#obekty", label: "Типы объектов" },
  { href: "#sroki", label: "Что двигает дату выезда" },
  { href: "#geo", label: "География" },
  { href: "#kp", label: "Запросить КП" },
];

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />

      <section className="wrap" style={{ paddingBlock: "44px 26px" }}>
        <div className="hero__row">
          <div className="hero__main">
            <span className="eyebrow">Автокраны 25–130 т · Санкт-Петербург · аренда с экипажем</span>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.7rem)", margin: "16px 0 18px", maxWidth: "24ch" }}>
              Автокран в Петербурге для корпоративного заказчика
            </h1>
            <p style={{ maxWidth: "72ch", color: "var(--muted)" }}>
              Страница собрана в том порядке, в котором её читает отдел закупок: сначала условия договора
              и расчётов, потом спецификация техники и открытый прайс, контакт — в конце. Всё, что нужно
              приложить к заявке, есть на этой странице и в разделе{" "}
              <Link href="/dlya-zakupok/" style={{ color: "var(--accent)" }}>«Для закупок»</Link>.
            </p>
            <div style={{ marginTop: 22 }}>
              <PrintButton label="Распечатать страницу или сохранить в PDF" />
            </div>
          </div>

          {/* Волна 19: метаданные документа — только реальные, считанные из site-data.ts */}
          <aside className="doc-meta" aria-label="Метаданные документа">
            <span className="doc-meta__eyebrow">Паспорт документа</span>
            <div className="doc-meta__date">
              <span>Действителен на дату</span>
              <strong>{FACT_CHECK}</strong>
            </div>
            <dl className="doc-meta__stats">
              <div className="doc-meta__stat">
                <dt>Разделов документа</dt>
                <dd>{toc.length}</dd>
              </div>
              <div className="doc-meta__stat">
                <dt>Пунктов зафиксировано в «Условиях»</dt>
                <dd>{CONDITION_LABELS.length}</dd>
              </div>
              <div className="doc-meta__stat">
                <dt>Типов объектов в покрытии</dt>
                <dd>{OBJECT_TYPES.length}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <nav className="doc-toc wrap" aria-label="Содержание страницы">
        <span className="doc-toc__eyebrow">Оглавление документа</span>
        <ol className="doc-toc__list">
          {toc.map((t) => (
            <li key={t.href}>
              <a href={t.href}>
                <span className="doc-toc__num" aria-hidden="true" />
                <span className="doc-toc__label">{t.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <section className="section wrap" id="usloviya">
        <div className="section-head">
          <span className="eyebrow">Раздел 01</span>
          <h2>Условия договора и расчётов</h2>
          <p>Базовые условия, которые уходят в проект договора без изменений. Всё, что зависит от объекта,
            фиксируется в спецификации — приложении № 1.</p>
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Существенные условия аренды автокрана с экипажем</caption>
            <tbody>
              <tr>
                <th scope="row">Предмет</th>
                <td>Аренда автокрана с экипажем: управление техникой и её техническое обслуживание — на нас
                  (§ 3 главы 34 ГК РФ). Экипаж наш штатный, аттестованный; формат «без экипажа» не предлагаем.</td>
              </tr>
              <tr>
                <th scope="row">Минимальная оплачиваемая смена</th>
                <td className="dtable__num">{MIN_SHIFT_HOURS} часов на объекте, время в пути к объекту и обратно не тарифицируется</td>
              </tr>
              <tr>
                <th scope="row">Учёт времени работы</th>
                <td>Сменный рапорт подписывается на объекте представителем заказчика в день работы. Простой
                  по вине заказчика фиксируется в рапорте отдельной строкой и оплачивается по ставке смены.</td>
              </tr>
              <tr>
                <th scope="row">Ответственность за вред третьим лицам</th>
                <td>Несёт арендодатель, то есть мы, — по правилам главы 59 ГК РФ (ст. 640 ГК РФ). Регресс
                  к арендатору возможен, только если доказана его вина.</td>
              </tr>
              <tr>
                <th scope="row">Цена и налог</th>
                <td>Ставки в прайсе — без НДС. С 1 января 2026 года основная ставка НДС — 22 %
                  (Федеральный закон от 28.11.2025 № 425-ФЗ), поэтому в КП сумма всегда двумя строками:
                  без налога и с налогом.</td>
              </tr>
              <tr>
                <th scope="row">Закрывающие документы</th>
                <td>УПД (или акт + счёт-фактура) с приложением подписанных сменных рапортов. Обмен —
                  по ЭДО; подписант работает по машиночитаемой доверенности.{" "}
                  <Link href="/dlya-zakupok/priemka-i-oplata/">Как устроена приёмка</Link>.</td>
              </tr>
              <tr>
                <th scope="row">Срок подписания договора в закупке</th>
                <td>Для процедур по 223-ФЗ — не ранее 10 дней и не позднее 20 дней с даты размещения
                  итогового протокола (ч. 15 ст. 3.2). Мы держим КП и наличие техники внутри этого окна.</td>
              </tr>
              <tr>
                <th scope="row">Срок оплаты</th>
                <td>По 223-ФЗ в закупках у субъектов МСП — 7 рабочих дней с даты подписания документа
                  о приёмке; по 44-ФЗ — 7 рабочих дней при приёмке через ЕИС и 10 рабочих дней без неё.
                  Для коммерческих договоров срок согласуется отдельно.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="price-note">
          Полный порядок согласования, требования к подрядчику и состав приложений к договору — в разделе{" "}
          <Link href="/dlya-zakupok/" style={{ color: "var(--accent)" }}>«Для закупок»</Link>. Сам договор
          аренды транспортного средства с экипажем — это параграф 3 главы 34 Гражданского кодекса,
          статьи 632–641; конструкция от региона не зависит, и спорят при закрытии не о ней, а о том,
          что записано в приложениях.
        </p>
      </section>

      <section className="section wrap" id="dokumenty">
        <div className="section-head">
          <span className="eyebrow">Раздел 02</span>
          <h2>Документы, которые уходят в закупку</h2>
          <p>Что мы прикладываем к заявке на участие или к запросу на аккредитацию подрядчика — одним письмом,
            без отдельных напоминаний.</p>
        </div>
        <ol className="doclist">
          <li><b>Карточка контрагента</b><span>Реквизиты, банковские данные, система налогообложения, подписант и основание его полномочий, оператор ЭДО и идентификатор.</span></li>
          <li><b>Учредительный и регистрационный комплект</b><span>Устав, лист записи ЕГРЮЛ, уведомление о постановке на учёт, решение или приказ о назначении руководителя.</span></li>
          <li><b>Полномочия подписанта</b><span>Доверенность на бумаге либо машиночитаемая доверенность для ЭДО — с 1 сентября 2024 года сотрудник подписывает документы личной подписью, а полномочия подтверждает МЧД.</span></li>
          <li><b>Проект договора со спецификацией</b><span>Договор аренды с экипажем, спецификация техники и площадки, форма сменного рапорта, форма УПД.</span></li>
          <li><b>Документы на технику и оператора</b><span>Комплект, который физически едет с машиной на объект: паспорт подъёмного сооружения с отметкой об освидетельствовании, сведения об учёте ПС в Ростехнадзоре, удостоверение крановщика и приказ о его назначении на эту машину.</span></li>
          <li><b>Петербургские допуски по объекту</b><span>Грузовой пропуск свыше 8 т, допуск в зону транспортной безопасности терминала, статус площадки по охранным зонам — <Link href="/documents/">страница допусков</Link>.</span></li>
        </ol>
      </section>

      <section className="section wrap" id="specifikaciya">
        <div className="section-head-row">
          <div className="section-head">
            <span className="eyebrow">Раздел 03</span>
            <h2>Спецификация техники</h2>
            <p>Пять машин, которые закрывают городские и портовые задачи Петербурга. Подбор идёт по паре
              «вес груза и вылет», а не по тоннажу в названии: на предельном вылете доступная грузоподъёмность
              всегда меньше номинальной.</p>
          </div>
          <SpecIllustration />
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Парк: класс, стрела, высота подъёма и типовая задача</caption>
            <thead>
              <tr>
                <th scope="col">Машина</th>
                <th scope="col">Грузо&shy;подъёмность</th>
                <th scope="col">Стрела</th>
                <th scope="col">Высота подъёма</th>
                <th scope="col">Класс прайса</th>
                <th scope="col">Типовая задача</th>
              </tr>
            </thead>
            <tbody>
              {PARK.map((m) => (
                <tr key={m.href}>
                  <th scope="row"><Link href={m.href}>{m.name}</Link></th>
                  <td className="dtable__num">{m.tonnage}</td>
                  <td className="dtable__num">{m.boom}</td>
                  <td className="dtable__num">{m.height}</td>
                  <td className="dtable__num">{m.priceClass}</td>
                  <td>{m.task}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="price-note">
          На каждую машину есть технический лист: грузовысотная характеристика, габариты в транспортном
          положении, требования к опорной площадке и комплект документов —{" "}
          <Link href="/park/" style={{ color: "var(--accent)" }}>раздел «Парк техники»</Link>.
        </p>
      </section>

      <section className="section wrap" id="price">
        <div className="section-head">
          <span className="eyebrow">Раздел 04</span>
          <h2>Прайс-лист</h2>
          <p>Открытые ставки без регистрации и «звоните — обсудим». Это ориентир для бюджетирования заявки;
            обязывающие цифры фиксирует КП по вашему объекту.</p>
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Ставки на аренду автокрана с экипажем, Санкт-Петербург, {FACT_CHECK.replace(" года", "")}</caption>
            <thead>
              <tr>
                <th scope="col">Класс техники</th>
                <th scope="col">Машины парка</th>
                <th scope="col">Минимальная смена</th>
                <th scope="col">Ставка, ₽/час без НДС</th>
                <th scope="col">Смена {MIN_SHIFT_HOURS} ч, ₽ без НДС</th>
                <th scope="col">Условия подачи</th>
              </tr>
            </thead>
            <tbody>
              {PRICE.map((p) => (
                <tr key={p.cls}>
                  <th scope="row">{p.cls}</th>
                  <td>{p.models}</td>
                  <td className="dtable__num">{MIN_SHIFT_HOURS} ч</td>
                  <td className="dtable__num">от {rub(p.rate)}</td>
                  <td className="dtable__num price-total">от {rub(shiftTotal(p.rate))}</td>
                  <td>{p.delivery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="incl" style={{ marginTop: 26 }}>
          <div className="incl__col incl__col--yes">
            <div className="incl__title">Входит в ставку смены</div>
            <ul className="incl__list">
              <li>Работа машиниста и работа крана на объекте в течение смены</li>
              <li>Топливо и текущее техническое обслуживание техники</li>
              <li>Инвентарные подкладки под выносные опоры, включая усиленные для слабого основания</li>
              <li>Проверка маршрута: пропускной режим, а в навигацию — график разводки мостов на дату выезда</li>
              <li>Комплект документов на машину и оператора на объекте</li>
            </ul>
          </div>
          <div className="incl__col incl__col--no">
            <div className="incl__title">Считается отдельно</div>
            <ul className="incl__list">
              <li>Подача техники: зависит от адреса и плеча от точки базирования</li>
              <li>Часы сверх минимальной смены — по той же часовой ставке</li>
              <li>Стропальщик и такелажная оснастка под конкретный груз</li>
              <li>Работа в выходные и праздники, ночная смена</li>
              <li>Геологические изыскания и проект производства работ — это зона заказчика</li>
            </ul>
          </div>
        </div>

        <p className="price-note">
          Формула сметы простая и одна на все классы: <b>ставка за час × {MIN_SHIFT_HOURS} часов минимальной смены</b>,
          далее по фактическим часам из сменного рапорта. Например, класс 41–80 т: {rub(PRICE[1].rate)}/час
          × {MIN_SHIFT_HOURS} ч = {rub(shiftTotal(PRICE[1].rate))} за смену без НДС.
        </p>
        <p className="price-note">
          Отдельной наценки «за мост» или «за исторический центр» в прайсе нет и не будет: разводка мостов
          и охранный статус площадки влияют на срок и время выезда, а не на ставку. Если по объекту нужен
          иной формат — почасовая работа сверх смены, вахтовый график, длительная аренда — это фиксируется
          в спецификации к договору.
        </p>
        <p className="disclaimer" style={{ marginTop: 20 }}>
          Прайс — не публичная оферта: итоговая цена зависит от адреса, доступа на площадку и срока
          оформления допусков. Сайт демонстрационный, реквизиты юридического лица на нём не опубликованы,
          потому что их пока не существует — придумывать их мы не станем.
        </p>
      </section>

      <section className="section wrap" id="obekty">
        <div className="section-head">
          <span className="eyebrow">Раздел 05</span>
          <h2>Типы объектов Петербурга</h2>
          <p>Спецификация подачи различается не по району, а по типу объекта: он задаёт ограничение доступа,
            требования к площадке и срок подготовки.</p>
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Четыре типа объектов и что на них решает</caption>
            <thead>
              <tr>
                <th scope="col">Тип объекта</th>
                <th scope="col">Что ограничивает раньше всего</th>
                <th scope="col">Рабочий класс</th>
                <th scope="col">Что задаёт срок</th>
              </tr>
            </thead>
            <tbody>
              {OBJECT_TYPES.map((o) => (
                <tr key={o.href}>
                  <th scope="row"><Link href={o.href}>{o.name}</Link></th>
                  <td>{o.limit}</td>
                  <td className="dtable__num">{o.cls}</td>
                  <td>{o.lead}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section wrap" id="sroki">
        <div className="section-head">
          <span className="eyebrow">Раздел 06</span>
          <h2>Что двигает дату выезда</h2>
          <p>Дата выезда считается от самого длинного допуска, а не от даты подписания договора. Четыре
            петербургских ограничения, из-за которых эта дата сдвигается чаще всего.</p>
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Ограничения и их сроки, сверены {FACT_CHECK}</caption>
            <thead>
              <tr>
                <th scope="col">Ограничение</th>
                <th scope="col">Что делает</th>
                <th scope="col">Срок</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Пропуск на грузовое ТС свыше 8 т</th>
                <td>Автокран любого класса из парка проходит порог по массе, поэтому пропуск для нас правило,
                  а не исключение. Выдаёт Комитет по благоустройству.</td>
                <td>постоянный — 10 рабочих дней с марта по октябрь и 15 с ноября по февраль; разовый — 3 часа
                  рабочего времени, действует не более 5 суток</td>
              </tr>
              <tr>
                <th scope="row">Разводка мостов в навигацию</th>
                <td>Ночной или ранний выезд через Неву может упереться в разведённый пролёт. Навигация
                  2026 года — 10 апреля – 30 ноября, большинство мостов разводится примерно с 1:00 до 5:00,
                  мост Александра Невского — в 02:20.</td>
                <td>сверяем график конкретных мостов маршрута до подтверждения времени; Сампсониевский,
                  Гренадерский и Кантемировский разводят по заявке за 2 суток</td>
              </tr>
              <tr>
                <th scope="row">Допуск в зону транспортной безопасности терминала</th>
                <td>Въезд на портовый терминал сопровождается досмотром транспортного средства, а данные
                  на людей и машину передаются заранее (постановление Правительства РФ от 08.10.2020 № 1638).</td>
                <td>единого федерального срока нет — его устанавливает сам терминал, поэтому в заявке нужно
                  его название, а не слово «порт»</td>
              </tr>
              <tr>
                <th scope="row">Охранный статус площадки</th>
                <td>Защитная зона памятника и объединённые зоны охраны Петербурга задают подъезд, точку
                  установки на опоры и границы согласованного пятна.</td>
                <td>от справки о статусе здания или участка; при работах по ордеру ГАТИ просим его номер
                  и согласованные границы</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="price-note">
          Подробности по каждому допуску — на странице <Link href="/documents/" style={{ color: "var(--accent)" }}>«Допуски и документы»</Link>,
          логистика подачи и график навигации — в разделе <Link href="/obekty/" style={{ color: "var(--accent)" }}>«Объекты»</Link>.
        </p>
      </section>

      <section className="section wrap" id="geo">
        <div className="section-head">
          <span className="eyebrow">Раздел 07</span>
          <h2>География</h2>
          <p>Семь районов, у которых логистика подачи отличается от общегородской настолько, что это меняет
            график.</p>
        </div>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Районы и их локальные ограничения</caption>
            <thead>
              <tr>
                <th scope="col">Район</th>
                <th scope="col">Преобладающий профиль объектов</th>
                <th scope="col">Локальное ограничение</th>
              </tr>
            </thead>
            <tbody>
              {DISTRICTS.map((d) => (
                <tr key={d.href}>
                  <th scope="row"><Link href={d.href}>{d.name}</Link></th>
                  <td>{d.profile}</td>
                  <td>{d.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="price-note">
          Сводка по районам с сопоставлением ограничений — <Link href="/geo/" style={{ color: "var(--accent)" }}>раздел «География»</Link>.
        </p>
      </section>

      <section className="section wrap" id="kp">
        <div className="section-head">
          <span className="eyebrow">Раздел 08</span>
          <h2>Запросить коммерческое предложение</h2>
          <p>Поле ИНН проверяется по контрольной цифре сразу в форме: опечатка в нём ломает карточку
            контрагента и КП приходится переделывать.</p>
        </div>
        <KpForm />
        <p style={{ marginTop: 24, fontSize: ".92rem" }}>
          Телефон для срочных заявок: <a href={PHONE_HREF} style={{ color: "var(--accent)", fontWeight: 700 }}>{PHONE_TEXT}</a>
        </p>
      </section>

      <Sources
        date={FACT_CHECK}
        items={[
          { href: "https://www.gov.spb.ru/gov/otrasl/blago/gosuslugi/vydacha-propuskov-na-dvizhenie-gruzovyh-transportnyh-sredstvrazreshenn/", label: "gov.spb.ru — выдача пропусков на движение грузовых ТС с разрешённой максимальной массой свыше 8 тонн: орган, виды пропусков и сроки оформления" },
          { href: "https://mostotrest-spb.ru/news/utverzhden-grafik-razvodki-mostov-na-2026-god-1670", label: "СПб ГБУ «Мостотрест» — утверждённый график разводки мостов на 2026 год и период навигации" },
          { href: "https://www.consultant.ru/document/cons_doc_LAW_9027/bb767d578129e775a71c297fef3bffb0a9e8a7c5/", label: "ст. 640 ГК РФ — ответственность за вред, причинённый транспортным средством, несёт арендодатель" },
          { href: "https://its.1c.ru/db/content/newscomm/src/497590.htm", label: "Федеральный закон от 28.11.2025 № 425-ФЗ — основная ставка НДС 22 % с 1 января 2026 года, переходный период не предусмотрен" },
          { href: "https://www.consultant.ru/law/podborki/data_zaklyucheniya_dogovora_po_223-fz/", label: "ч. 15 ст. 3.2 Федерального закона № 223-ФЗ — договор заключается не ранее 10 и не позднее 20 дней с даты размещения итогового протокола" },
          { href: "https://www.garant.ru/news/1535041/", label: "ГАРАНТ.РУ — максимальный срок оплаты по договорам с субъектами МСП в закупках по 223-ФЗ сокращён с 15 до 7 рабочих дней" },
          { href: "https://ppt.ru/art/zakupki/oplata-po-kontraktu-po-44-fz-kak-poluchit-vovremya", label: "ч. 13.1 ст. 34 Федерального закона № 44-ФЗ — оплата в течение 7 рабочих дней после подписания документа о приёмке (10 рабочих дней без ЕИС)" },
          { href: "https://base.garant.ru/74753298/", label: "постановление Правительства РФ от 08.10.2020 № 1638 — транспортная безопасность объектов морского и речного транспорта" },
        ]}
        note="Чего здесь сознательно нет: отзывов, рейтингов и цифр вроде «14 лет на рынке» или «120 единиц техники». Сайт демонстрационный, подтвердить такие утверждения нечем, поэтому их нет ни в тексте, ни в микроразметке."
      />
    </main>
  );
}
