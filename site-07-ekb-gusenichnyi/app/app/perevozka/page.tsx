import type { Metadata } from "next";
import Link from "next/link";
import Sources from "../components/Sources";
import { TRANSPORT_PARTS, PERMIT_TERMS, AXLE_TABLE, CRANE_CLASSES } from "../lib/cranes";

// Волна 16. Перевозка перестала быть «страницей услуги» и стала разделом.
//
// Прежде она жила как /uslugi/dostavka-na-trale/ — одна из двух карточек в сетке услуг,
// наравне с «арендой крана». Для машины, которая физически не может доехать до объекта
// сама и разбирается на пять–семь транспортных мест, это неверная иерархия: перевозка
// здесь не услуга при аренде, а половина проекта и почти всегда — то, что определяет
// дату. Старый URL отдан 301-м редиректом сюда (см. next.config.ts).

const title = "Перевозка гусеничного крана: колонна, массы узлов и сроки согласований";
const description = "Как гусеничный кран превращается в 5–7 транспортных мест: массы поворотной базы, гусеничных тележек, стрелы и противовеса, допустимые массы автопоезда, пороги спецразрешения и из чего складывается срок его выдачи.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SITE = "https://site-07-ekb-gusenichnyi.example";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Перевозка", item: `${SITE}/perevozka/` },
  ],
};

const serviceLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Организация перевозки гусеничного крана на трале со спецразрешением",
  provider: { "@id": `${SITE}/#business` },
  areaServed: "Свердловская область",
  url: `${SITE}/perevozka/`,
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>Перевозка</span>
      </nav>

      <section className="wrap section" style={{ paddingTop: 8 }}>
        <span className="eyebrow">Раздел</span>
        <h1 style={{ fontSize: "clamp(1.5rem,3.4vw,2.2rem)", margin: "14px 0 18px", maxWidth: "24ch" }}>
          Перевозка: как кран превращается в колонну
        </h1>
        <p className="prose" style={{ color: "#D9D6CF" }}>
          Гусеничный кран не приезжает. Его привозят — разобранным, несколькими машинами, по
          согласованному маршруту, и на всё это уходит больше календарного времени, чем на сам
          подъём. Поэтому здесь перевозка не подпункт услуги, а раздел: от раскладки машины на
          транспортные места до того, кто и сколько дней согласует их проезд.
        </p>

        <h2 style={{ margin: "38px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          На что разбирают машину
        </h2>
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Транспортные места гусеничного крана и их массы</caption>
            <thead>
              <tr>
                <th scope="col">Транспортное место</th>
                <th scope="col">Масса</th>
                <th scope="col">Чем везут</th>
              </tr>
            </thead>
            <tbody>
              {TRANSPORT_PARTS.map((p) => (
                <tr key={p.part}>
                  <th scope="row">{p.part}</th>
                  <td>{p.mass}</td>
                  <td>{p.carrier}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="prose" style={{ marginTop: 18 }}>
          <p>
            Сколько получится мест, зависит от класса. Перевозчики считают пять единиц
            транспорта для машин 50–80 тонн, пять–семь для 100–200 тонн и от восьми и выше для
            класса 300 тонн; у машин от 250 тонн стрелу везут секциями по 10–12 метров, и число
            мест перестаёт быть табличным — его определяет схема разборки конкретной модели.
            Самая подробная опубликованная раскладка у СКГ-63/100: один низкорамный автотрал
            грузоподъёмностью 38 тонн под саму машину и четыре двенадцатиметровых полуприцепа
            под остальное оборудование.
          </p>
          <p>
            Отдельная строка подготовки, которую заказчик обычно не видит, — снятие гусеничных
            тележек с ходовыми редукторами. У машин семейства ДЭК это трудоёмкая операция,
            занимающая до суток, и делают её не ради массы, а ради ширины: гусеничный ход
            шире пяти метров, а с этой ширины схему сопровождения определяет уже проект
            организации движения. Альтернатива — везти машину широкой и добирать сопровождение,
            что для ширины около 4,8 метра означает патрульные автомобили и заметно более
            дорогое разрешение.
          </p>
        </div>

        <h2 style={{ margin: "38px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Колонна по классам машины
        </h2>
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Число транспортных мест и сроки сборки по классам</caption>
            <thead>
              <tr>
                <th scope="col">Класс</th>
                <th scope="col">Масса в сборе</th>
                <th scope="col">Мест в колонне</th>
                <th scope="col">Самое тяжёлое место</th>
                <th scope="col">Сборка на объекте</th>
              </tr>
            </thead>
            <tbody>
              {CRANE_CLASSES.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    {c.priceLabel}
                    <span className="dtable__sub">{c.machine}</span>
                  </th>
                  <td>{c.massAssembledT === "по паспорту машины" ? c.massAssembledT : `${c.massAssembledT} т`}</td>
                  <td>{c.places}</td>
                  <td>{c.heaviest}</td>
                  <td>{c.assembly}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ margin: "38px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Почему плиты противовеса делят, а базу — нет
        </h2>
        <div className="prose">
          <p>
            Допустимая масса автопоезда без специального разрешения задана Правилами перевозок
            грузов и зависит от числа осей: чем больше осей, тем выше потолок. Отсюда вся
            арифметика колонны — делимый груз распределяют между машинами так, чтобы каждая
            осталась под своим потолком, а неделимый едет как есть и уходит в спецразрешение.
          </p>
          <div className="tablewrap">
            <table className="dtable" style={{ minWidth: 380 }}>
              <caption className="sr-only">Допустимая масса автопоезда по числу осей</caption>
              <thead>
                <tr>
                  <th scope="col">Число осей автопоезда</th>
                  <th scope="col">Допустимая масса</th>
                </tr>
              </thead>
              <tbody>
                {AXLE_TABLE.map((a) => (
                  <tr key={a.axles}>
                    <th scope="row">{a.axles}</th>
                    <td>{a.mass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: 16 }}>
            Плиты противовеса делимы — их раскладывают по машинам колонны и обычно укладывают в
            норму. Поворотная база, гусеничная тележка и секция стрелы неделимы: их нельзя
            «распилить пополам ради оси», и именно они формируют список мест, идущих со
            спецразрешением. Проверять при этом надо не только полную массу, но и нагрузку на
            ось: у дорог разных категорий она разная, и на региональной сети потолок ниже, чем
            на федеральной трассе.
          </p>
        </div>

        <h2 style={{ margin: "38px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Из чего складывается срок разрешения
        </h2>
        <div className="tablewrap">
          <table className="dtable" style={{ minWidth: 560 }}>
            <caption className="sr-only">Слагаемые срока выдачи спецразрешения</caption>
            <thead>
              <tr>
                <th scope="col">Что есть на маршруте</th>
                <th scope="col">Что добавляется к сроку</th>
              </tr>
            </thead>
            <tbody>
              {PERMIT_TERMS.map((t) => (
                <tr key={t.case}>
                  <th scope="row" style={{ whiteSpace: "normal" }}>{t.case}</th>
                  <td>{t.term}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="prose" style={{ marginTop: 18 }}>
          <p>
            Пороги, за которыми разрешение вообще требуется, — масса от 38 000 кг вместе с
            транспортом либо превышение нормы на ось, длина от 20 до 24 метров, высота свыше
            4 метров. Кто именно согласует каждое из наших направлений и почему до Нижнего
            Тагила базовый срок неприменим в принципе — в разделе{" "}
            <Link href="/documents/" style={{ color: "var(--accent)" }}>«Документы»</Link>; развёрнутый
            разбор отменённого приказа №418 и действующего постановления №2060, — в{" "}
            <Link href="/blog/specrazreshenie-tyazhelovesnyy-transport/" style={{ color: "var(--accent)" }}>статье блога</Link>.
          </p>
        </div>

        <div className="plat-grid" style={{ marginTop: 34 }}>
          <Link className="plat-card" href="/perevozka/soprovozhdenie/">
            <span className="plat-card__tag">Дальше по разделу</span>
            <span className="plat-card__title">Сопровождение и автомобили прикрытия</span>
            <span className="plat-card__desc">
              Сколько машин прикрытия нужно по ширине и длине колонны — по требованиям,
              действующим с 1 сентября 2024 года, а не по отменённому приказу.
            </span>
          </Link>
          <Link className="plat-card" href="/perevozka/ploshchadka-sborki/">
            <span className="plat-card__tag">Дальше по разделу</span>
            <span className="plat-card__title">Площадка под сборку</span>
            <span className="plat-card__desc">
              Что должно быть на объекте, чтобы привезённая колонна превратилась в кран:
              место, основание, вспомогательный автокран, дни.
            </span>
          </Link>
          <Link className="plat-card" href="/perevozka/marshrut-kamensk-uralskiy/">
            <span className="plat-card__tag">Дальше по разделу</span>
            <span className="plat-card__title">Маршрут на Каменск-Уральский</span>
            <span className="plat-card__desc">
              Южный обход стал федеральным в 2019 году — тот же владелец дороги, что у
              направления на Первоуральск, и муниципальный «хвост» до проходной.
            </span>
          </Link>
        </div>

        <p className="honest-note" style={{ marginTop: 30 }}>
          Числа выше — опубликованные данные каталогов и перевозчиков, приведённые как порядок
          величин для планирования. Итоговая раскладка колонны считается по паспорту
          конкретной машины и фактическому маршруту: мы называем дату выезда после этого
          расчёта, а не до него.
        </p>

        <Sources keys={["tehnopik", "ms74", "skg63100", "mkgs100", "pp2200", "pp2200table", "pp2060"]} />
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <Link className="btn" href="/#raschet">Собрать лист перевозки под свою задачу →</Link>
      </section>
    </main>
  );
}
