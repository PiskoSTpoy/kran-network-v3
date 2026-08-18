import type { Metadata } from "next";
import Link from "next/link";
import SpecSheet from "./components/SpecSheet";
import OrderForm from "./components/OrderForm";
import Sources from "./components/Sources";
import TechDrawing from "./components/TechDrawing";
import MetricsPlate from "./components/MetricsPlate";
import RouteMap from "./components/RouteMap";
import { CRANE_CLASSES } from "./lib/cranes";

// Волна 16. Главная перестроена вокруг технического листа.
//
// Что убрано и почему. Прежняя главная была базовым скелетом сети: hero с абзацем-формулой
// «кроме грузоподъёмности учитываем то, что реже раскрывают конкуренты», бегущая строка,
// полоса из четырёх цифр, сетка услуг, сетка городов, четыре шага «01–04» и FAQ. Ни один
// из этих блоков не отвечал на вопрос, с которым приходят за тяжёлым гусеничным краном:
// какая сборка нужна под подъём и как эта сборка доедет. Marquee, stat-bar, шаги и
// hero-иллюстрация удалены целиком, FAQ отдан странице /faq/ (там он живёт со своей
// микроразметкой и не дублируется), сетка городов — разделу /promploshchadki/.
//
// Что стоит вместо них: первым экраном — сводный технический лист трёх справочных машин
// (сборка, вылет, высота крюка, грузовой момент, масса и габариты в транспортном
// положении), вторым — конфигуратор перевозки, и только потом заявка.

const title = "Гусеничный кран 63–250 т: конфигурация сборки и лист перевозки — Урал";
const description = "Технический лист тяжёлого гусеничного крана: сборки со стрелой, гуськом и башенно-стреловым оборудованием, масса и габариты в транспортном положении, число тралов, срок спецразрешения по дорогам Свердловской области.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SITE = "https://site-07-ekb-gusenichnyi.example";

const serviceLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Аренда тяжёлого гусеничного крана с организацией перевозки на трале",
  provider: { "@id": `${SITE}/#business` },
  areaServed: "Свердловская область",
  url: SITE,
};

export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />

      <section className="wrap lead" aria-labelledby="lead-title">
        <div className="lead__grid">
          <div className="lead__col">
            <span className="eyebrow">Гусеничные краны 63–250 т · Свердловская область</span>
            <h1 id="lead-title">Технический лист тяжёлого гусеничного крана и его перевозки</h1>
            <p className="lead__sub">
              Гусеничный кран выбирают не по названию услуги, а по сборке под конкретный подъём —
              и по тому, сколько тралов эта сборка займёт по дороге к площадке. Ниже сведены
              опубликованные характеристики трёх справочных машин класса и расчёт колонны.
            </p>
            <nav className="lead__jump" aria-label="Быстрый переход">
              <a href="#list">Лист характеристик</a>
              <a href="#raschet">Расчёт перевозки</a>
              <Link href="/konfiguracii/">Конфигурации</Link>
              <Link href="/perevozka/">Перевозка</Link>
              <Link href="/promploshchadki/">Промплощадки</Link>
            </nav>
          </div>
          <TechDrawing />
        </div>
        <MetricsPlate />
      </section>

      <section className="wrap sheet-block" id="list" aria-labelledby="list-title">
        <h2 id="list-title" className="sheet-block__title">Грузовысотные характеристики по конфигурациям</h2>
        <p className="sheet-block__note">
          Строки — опубликованные значения конкретных моделей, а не усреднение по классу.
          Промежуточные точки кривой берутся из паспортной грузовысотной характеристики
          машины: грузовой момент задаёт только предельную точку и делить его на вылет
          нельзя. Характеристика своя для каждой связки «длина стрелы + гусёк + противовес»,
          поэтому подбор начинается с вылета и высоты, а не с тонн на борту.
        </p>

        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Конфигурации сборки трёх справочных гусеничных кранов</caption>
            <thead>
              <tr>
                <th scope="col">Машина класса</th>
                <th scope="col">Основная стрела</th>
                <th scope="col">Стрела с гуськом</th>
                <th scope="col">Башенно-стреловое</th>
                <th scope="col">Вылет и высота крюка</th>
                <th scope="col">Грузовой момент</th>
              </tr>
            </thead>
            <tbody>
              {CRANE_CLASSES.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    {c.machine}
                    <span className="dtable__sub">{c.capacity}</span>
                  </th>
                  <td>{c.boomBase}, до {c.boomMax}</td>
                  <td>{c.jib}</td>
                  <td>{c.tower}</td>
                  <td>
                    {c.reach}
                    <span className="dtable__sub">крюк: {c.hookHeight}</span>
                  </td>
                  <td>{c.moment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="sheet-block__title sheet-block__title--second">Масса и габариты: почему кран не едет в сборе</h2>
        <p className="sheet-block__note">
          Эта таблица объясняет всю логистику раздела. Собранная машина выходит за пороги
          спецразрешения сразу по нескольким признакам одновременно — по массе, по высоте,
          по ширине. Разборка на транспортные места существует не ради удобства погрузки,
          а ради того, чтобы каждое место по отдельности вписалось в дорожные ограничения.
        </p>

        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Масса, транспортные габариты и число транспортных мест</caption>
            <thead>
              <tr>
                <th scope="col">Машина класса</th>
                <th scope="col">Масса в сборе</th>
                <th scope="col">Габариты в транспортном положении</th>
                <th scope="col">Давление на грунт</th>
                <th scope="col">Транспортных мест</th>
                <th scope="col">Самое тяжёлое место</th>
              </tr>
            </thead>
            <tbody>
              {CRANE_CLASSES.map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.machine}</th>
                  <td>{c.massAssembledT === "по паспорту машины" ? c.massAssembledT : `${c.massAssembledT} т`}</td>
                  <td>{c.transportDims}</td>
                  <td>{c.groundPressure}</td>
                  <td>{c.places}</td>
                  <td>{c.heaviest}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="reads">
          <li>
            <b>83 тонны — это уже за порогом.</b> Даже машина класса 63 т в сборе весит 83 т при
            допустимых 38 т с транспортом, имеет высоту 4,3 м при пороге «свыше 4 м» и ширину
            5,4 м. Ни один из трёх признаков не обходится «аккуратной ездой».
          </li>
          <li>
            <b>Ширина решает состав колонны.</b> Гусеничный ход шире пяти метров у всех трёх машин
            листа, а с этой ширины схему сопровождения определяет уже проект организации
            движения. Снятие гусеничных тележек — не про массу, а именно про ширину.
          </li>
          <li>
            <b>Давление на грунт — обратная сторона той же массы.</b> 0,93–1,6 кгс/см² под гусеницей
            против точечной нагрузки колёсной машины на выносных опорах: за это свойство
            гусеничный кран и берут на промплощадку, и за него же платят логистикой.
          </li>
        </ul>

        <Sources keys={["dek631", "skg63100", "mkgs100", "mkgs100b", "lr1250", "pp2060"]} />
      </section>

      <section className="wrap section" id="raschet-block">
        <div className="raschet-grid">
          <SpecSheet />
          <RouteMap />
        </div>
      </section>

      <section className="wrap section" aria-labelledby="nav-title">
        <h2 id="nav-title" className="sheet-block__title">Три разбора, из которых собирается заявка</h2>
        <div className="waylist">
          <Link className="way" href="/konfiguracii/">
            <span className="way__idx">01</span>
            <span className="way__body">
              <b>Конфигурации сборки</b>
              <span>
                Основная стрела, стрела с гуськом, башенно-стреловое оборудование и набор
                противовеса: что каждая сборка даёт по вылету и чем платит по грузоподъёмности.
              </span>
            </span>
          </Link>
          <Link className="way" href="/perevozka/">
            <span className="way__idx">02</span>
            <span className="way__body">
              <b>Перевозка</b>
              <span>
                Раскладка машины на транспортные места, массы узлов, пороги спецразрешения,
                автомобили прикрытия, площадка под сборку и сроки согласований.
              </span>
            </span>
          </Link>
          <Link className="way" href="/promploshchadki/">
            <span className="way__idx">03</span>
            <span className="way__body">
              <b>Промплощадки</b>
              <span>
                Доменный передел, трубный завод, прокатное производство и площадка со стеснённым
                подъездом: что ограничивает подъём внутри цеха, а не на дороге.
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="wrap section" id="zayavka" aria-labelledby="zayavka-title">
        <h2 id="zayavka-title" className="sheet-block__title">Прислать параметры подъёма</h2>
        <p className="sheet-block__note">
          Полезнее всего в заявке три вещи: масса и габариты узла, расстояние от точки стоянки
          крана до места установки и адрес площадки. По ним видно, решает задачу вылет или
          тоннаж, и какая колонна поедет. Ответ по конфигурации даём до разговора о цене.
        </p>
        <OrderForm />
      </section>

      <style>{`
        .lead { padding-block: 44px 8px; }
        .lead__grid { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr); gap: clamp(24px, 4vw, 48px); align-items: center; }
        .lead h1 { font-size: clamp(1.6rem, 3.8vw, 2.5rem); margin-top: 14px; max-width: 20ch; }
        .lead__sub { margin-top: 16px; color: #D9D6CF; max-width: 72ch; font-size: 1rem; }
        .lead__jump { display: flex; flex-wrap: wrap; gap: 10px 20px; margin-top: 22px; font-weight: 700; font-size: .85rem; }
        .lead__jump a { color: var(--accent); text-decoration: none; border-bottom: 1px solid transparent; padding-bottom: 2px; }
        .lead__jump a:hover { border-bottom-color: var(--accent); }
        @media (max-width: 860px) { .lead__grid { grid-template-columns: 1fr; } }
        .sheet-block { padding-block: clamp(28px, 4vw, 44px); }
        .sheet-block__title { font-family: var(--display); font-size: clamp(1.25rem, 2.6vw, 1.7rem); margin: 0 0 12px; }
        .sheet-block__title--second { margin-top: clamp(34px, 5vw, 52px); }
        .sheet-block__note { color: var(--muted); max-width: 76ch; font-size: .92rem; margin-bottom: 18px; }
        .sheet-block__note a { color: var(--accent); }
        .reads { margin: 22px 0 0; padding-left: 20px; max-width: 82ch; }
        .reads li { color: #D9D6CF; font-size: .92rem; }
        .reads li + li { margin-top: 10px; }
        .reads b { color: var(--ink); }
        .waylist { display: grid; gap: 2px; background: var(--line); }
        /* Волна 19: card-hover в металлургическом языке — тяжёлая офсетная тень (тот же
           приём, что у .box/.plat-card/.related-posts__card) плюс лёгкий resize самой
           карточки: не масштаб контента (текст «не прыгает»), а видимый прирост площади
           плашки — как будто под курсором приподнялась и слегка раздалась металлическая
           пластина. transform на transform/box-shadow — оба на compositor, без CLS. */
        .way { position: relative; display: grid; grid-template-columns: 74px 1fr; gap: 18px; background: var(--surface); padding: 20px 22px; text-decoration: none; transition: background-color .16s ease, transform .16s ease, box-shadow .16s ease; }
        .way:hover, .way:focus-visible { background: #2e2b27; transform: translateY(-4px) scale(1.012); box-shadow: 0 6px 0 0 var(--accent); z-index: 1; }
        .way__idx { font-family: var(--display); font-size: 1.7rem; font-weight: 700; color: var(--accent); line-height: 1; }
        .way__body { display: grid; gap: 6px; }
        .way__body b { font-family: var(--display); font-size: 1.02rem; }
        .way__body span { color: var(--muted); font-size: .88rem; }
        @media (max-width: 620px) { .way { grid-template-columns: 46px 1fr; gap: 12px; } }
        @media (prefers-reduced-motion: reduce) { .way { transition: background-color .16s ease; } .way:hover, .way:focus-visible { transform: none; } }

        .raschet-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr); gap: clamp(20px, 3vw, 32px); align-items: start; }
        @media (max-width: 980px) { .raschet-grid { grid-template-columns: 1fr; } }
      `}</style>
    </main>
  );
}
