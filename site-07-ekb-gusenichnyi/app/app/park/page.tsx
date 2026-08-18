import type { Metadata } from "next";
import Link from "next/link";
import Sources from "../components/Sources";
import { CRANE_CLASSES } from "../lib/cranes";

// Волна 23. Новая ось «Парк техники».
//
// ЗАЧЕМ ОТДЕЛЬНЫЙ РАЗДЕЛ. Три справочные машины (ДЭК-631, МКГС-100, Liebherr LR 1250)
// уже цитируются по всему сайту — в листе перевозки, в таблицах «Конфигураций», на
// чертеже главной страницы. Но нигде до этой волны не было ответа на простой вопрос
// «а кто вообще делает эту машину и с какого года» — паспортные цифры были, истории
// завода не было. Раздел не описывает собственный парк техники (см. честную оговорку
// ниже и в /konfiguracii/): это карточки реальных машин указанного класса.
//
// Волна 24. Добавлена четвёртая машина — XCMG XGC130 (/park/xgc130/). Она НАМЕРЕННО
// не берётся из CRANE_CLASSES (в отличие от первых трёх): та константа управляет
// тарифными классами калькулятора на главной странице и таблицами «Конфигураций» и
// «Перевозки», и заводить туда четвёртый тариф означало бы придумывать для XGC130
// ставку, которой нет в источниках. Поэтому у неё — собственные поля roster ниже,
// а не запись в общем массиве.

const title = "Парк техники: четыре машины диапазона 63–250 тонн";
const description = "Четыре справочные машины тяжёлого класса — ДЭК-631, МКГС-100, XCMG XGC130, Liebherr LR 1250: завод-изготовитель, год начала серии, паспортные характеристики.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SITE = "https://site-07-ekb-gusenichnyi.example";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Парк техники", item: `${SITE}/park/` },
  ],
};

const DEK = CRANE_CLASSES.find((c) => c.id === "63")!;
const MKGS = CRANE_CLASSES.find((c) => c.id === "100")!;
const LR = CRANE_CLASSES.find((c) => c.id === "250")!;

type RosterItem = {
  key: string;
  machine: string;
  capacity: string;
  classCol: string;
  manufacturer: string;
  since: string;
  href: string;
  tag: string;
  desc: string;
  /** Ставка тарифного класса из lib/cranes.ts либо честная оговорка, если машина
   *  вне трёх тарифов (XGC130 — см. её собственную страницу). */
  rateCol: string;
};

const ROSTER: RosterItem[] = [
  {
    key: "63",
    machine: DEK.machine,
    capacity: DEK.capacity,
    classCol: DEK.priceLabel,
    manufacturer: "Челябинский механический завод",
    since: "серия с 1976 года",
    href: "/park/dek-631/",
    tag: "Класс 63 тонны",
    desc: "Флагман листа перевозки — базовый класс сайта. С 1976 года, до сих пор в серии.",
    rateCol: `от ${DEK.rate.toLocaleString("ru-RU")} ₽/ч`,
  },
  {
    key: "100",
    machine: MKGS.machine,
    capacity: MKGS.capacity,
    classCol: MKGS.priceLabel,
    manufacturer: "Ульяновский механический завод №2",
    since: "серия с 1978 года",
    href: "/park/mkgs-100/",
    tag: "Класс 100 тонн",
    desc: "Машина по умолчанию в листе перевозки. Свыше 400 машин в эксплуатации по каталогу завода.",
    rateCol: `от ${MKGS.rate.toLocaleString("ru-RU")} ₽/ч`,
  },
  {
    key: "130",
    machine: "XCMG XGC130",
    capacity: "130 т на вылете 5 м",
    classCol: "130 т · вне тарифа",
    manufacturer: "XCMG, Китай (Сюйчжоу)",
    since: "современная серия, гидравлический телескоп стрелы",
    href: "/park/xgc130/",
    tag: "130 тонн · вне трёх тарифов",
    desc: "Между МКГС-100 и LR 1250 по тоннажу. Гидравлическая стрела без вставных секций — четвёртая карточка, но не тариф калькулятора.",
    rateCol: "вне тарифа",
  },
  {
    key: "250",
    machine: LR.machine,
    capacity: LR.capacity,
    classCol: LR.priceLabel,
    manufacturer: "Liebherr, Германия",
    since: "характеристики — по паспорту сборки",
    href: "/konfiguracii/",
    tag: "Класс 250 тонн",
    desc: "Верхняя граница диапазона сайта. Отдельного паспорта пока нет — характеристики в «Конфигурациях».",
    rateCol: `от ${LR.rate.toLocaleString("ru-RU")} ₽/ч`,
  },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>Парк техники</span>
      </nav>

      <section className="wrap section" style={{ paddingTop: 8 }}>
        <span className="eyebrow">Справочные машины</span>
        <h1 style={{ fontSize: "clamp(1.5rem,3.4vw,2.2rem)", margin: "14px 0 18px", maxWidth: "26ch" }}>
          Парк техники: четыре машины одного диапазона
        </h1>
        <p className="prose" style={{ color: "#D9D6CF" }}>
          Лист перевозки, таблицы в «Конфигурациях» и чертёж на главной странице всё это время
          называли три машины по имени: ДЭК-631, МКГС-100, Liebherr LR 1250. Цифры у них были —
          истории не было. Раздел закрывает пробел: кто изготовитель, с какого года машина в
          серии, и что именно в её паспорте определяет выбор класса под задачу. К трём машинам
          волна 24 добавляет четвёртую — XCMG XGC130, современный гусеничный кран с
          гидравлической стрелой, стоящий по тоннажу между МКГС-100 и LR 1250. Это не каталог
          техники в аренду и не заявление о собственном парке — четыре карточки реальных машин
          диапазона 63–250 тонн с проверяемыми источниками.
        </p>

        <h2 style={{ margin: "36px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Три тарифных класса — и одна машина вне их
        </h2>
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Справочные машины по классам, заводам-изготовителям, годам начала серии и ставке тарифного класса</caption>
            <thead>
              <tr>
                <th scope="col">Машина</th>
                <th scope="col">Класс</th>
                <th scope="col">Завод-изготовитель</th>
                <th scope="col">Серия</th>
                <th scope="col">Ставка</th>
              </tr>
            </thead>
            <tbody>
              {ROSTER.map((r) => (
                <tr key={r.key}>
                  <th scope="row">
                    <Link href={r.href} style={{ color: "var(--accent)" }}>{r.machine}</Link>
                    <span className="dtable__sub">{r.capacity}</span>
                  </th>
                  <td>{r.classCol}</td>
                  <td>{r.manufacturer}</td>
                  <td>{r.since}</td>
                  <td>{r.rateCol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="prose" style={{ marginTop: 26 }}>
          <h2 style={{ margin: "0 0 14px" }}>Почему именно эти четыре</h2>
          <p>
            Диапазон 63–250 тонн — не произвольная вилка: это ровно тот интервал, который лист
            перевозки на главной странице предлагает выбрать переключателем класса машины, и
            ровно те же три машины (ДЭК-631, МКГС-100, Liebherr LR 1250) стоят в сравнительных
            таблицах «Конфигураций». Разница между ними не только в тоннаже, но и в возрасте
            конструкции и в родине завода: ДЭК-631 — послевоенное челябинское машиностроение,
            серия с 1976 года; МКГС-100 — ульяновская разработка конца 1970-х, спроектированная
            отраслевым институтом ВКТИ «Минмонтажспецстрой»; Liebherr LR 1250 — современная
            немецкая машина, для которой сайт по-прежнему честно пишет «конфигурация считается по
            паспорту машины до подписания заявки», потому что у техники такого класса десятки
            паспортных сборок и усреднять их означало бы придумывать цифру.
          </p>
          <p>
            Четвёртая карточка, XCMG XGC130, к этим трём тарифам не привязана и добавлена не
            вместо, а вместе с ними: она заполняет разрыв по тоннажу между МКГС-100 и LR 1250 и
            показывает другую инженерную школу — гидравлический телескоп стрелы вместо болтовой
            сборки вставками, современный китайский завод вместо советского или немецкого. Три
            машины с полной паспортной раскладкой получили отдельные страницы — ниже. Пятая
            строка в этом разделе не появится без нового тоннажного разрыва или нового
            конструктивного решения: заполнять раздел карточками ради счёта страниц сайт не
            станет.
          </p>
        </div>

        <div className="plat-grid" style={{ marginTop: 32 }}>
          {ROSTER.map((r) => (
            <Link className="plat-card" href={r.href} key={r.key}>
              <span className="plat-card__tag">{r.tag}</span>
              <span className="plat-card__title">{r.machine}</span>
              <span className="plat-card__desc">{r.desc}</span>
            </Link>
          ))}
        </div>

        <p className="honest-note" style={{ marginTop: 28 }}>
          Карточки этого раздела — паспорта реальных машин класса с опубликованными
          характеристиками и историей завода-изготовителя, а не описание техники, которая стоит
          у нас на площадке сегодня. Мы нигде не пишем «у нас N единиц» и не приписываем себе
          владение конкретной машиной — это справочные машины класса, как и в «Конфигурациях» и
          в листе перевозки. XGC130 — единственная из четырёх, что не входит в тарифные классы
          калькулятора: подробности и честная оговорка об этом — на её собственной странице.
        </p>

        <Sources keys={["dek631", "mkgs100", "lr1250", "cmzHistory", "ulyanovets", "xgc130", "xcmgHistory"]} />
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <Link className="btn" href="/#raschet">Собрать лист перевозки под класс машины →</Link>
      </section>
    </main>
  );
}
