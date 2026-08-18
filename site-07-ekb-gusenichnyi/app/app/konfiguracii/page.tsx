import type { Metadata } from "next";
import Link from "next/link";
import Sources from "../components/Sources";
import { CRANE_CLASSES } from "../lib/cranes";

const title = "Конфигурации сборки гусеничного крана: стрела, гусёк, башенно-стреловое";
const description = "Четыре варианта сборки тяжёлого гусеничного крана и их цена: что каждая конфигурация даёт по вылету и высоте, чем платит по грузоподъёмности и сколько добавляет транспортных мест в колонну.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SITE = "https://site-07-ekb-gusenichnyi.example";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Конфигурации", item: `${SITE}/konfiguracii/` },
  ],
};

const RIGS = [
  {
    href: "/konfiguracii/osnovnaya-strela/",
    tag: "Сборка 01",
    name: "Основная стрела",
    gives: "Максимальную грузоподъёмность на малом вылете",
    costs: "Наименьшую высоту подъёма из всех сборок",
    column: "Базовая колонна без добавок",
  },
  {
    href: "/konfiguracii/strela-s-guskom/",
    tag: "Сборка 02",
    name: "Стрела с гуськом",
    gives: "Высоту и вылет сверх основной стрелы",
    costs: "Грузоподъёмность на крюке гуська кратно ниже",
    column: "Плюс место под гусёк и его вставки",
  },
  {
    href: "/konfiguracii/bashenno-strelovoe/",
    tag: "Сборка 03",
    name: "Башенно-стреловое оборудование",
    gives: "Работу над препятствием: башня стоит вертикально, груз ведёт маневровый гусёк",
    costs: "Самое долгое переоснащение и самую сложную колонну",
    column: "Плюс секции башни и маневровый гусёк",
  },
  {
    href: "/konfiguracii/protivoves/",
    tag: "Сборка 04",
    name: "Набор противовеса",
    gives: "Возможность реализовать паспортную таблицу выбранной сборки",
    costs: "Отдельные транспортные места и время на балластировку",
    column: "Плюс плиты противовеса, у МКГС-100 это 28 т",
  },
];

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>Конфигурации</span>
      </nav>

      <section className="wrap section" style={{ paddingTop: 8 }}>
        <span className="eyebrow">Сборка машины</span>
        <h1 style={{ fontSize: "clamp(1.5rem,3.4vw,2.2rem)", margin: "14px 0 18px", maxWidth: "22ch" }}>
          Конфигурации сборки гусеничного крана
        </h1>
        <p className="prose" style={{ color: "#D9D6CF" }}>
          Одна и та же машина существует в нескольких сборках, и разница между ними больше,
          чем разница между двумя соседними классами грузоподъёмности. ДЭК-631 с основной
          стрелой 18 м поднимает 63 тонны на вылете 5,1 м и берёт крюком высоту 18 м. Он же
          со сменным оборудованием достаёт до 71,2 м — но это уже другая машина по всем
          рабочим параметрам, с другой колонной на дороге и другим временем сборки на
          площадке. Поэтому заявка на тяжёлый гусеничный кран начинается с конфигурации, а
          не с тоннажа.
        </p>

        <h2 style={{ margin: "36px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Четыре сборки и чем каждая платит
        </h2>
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Сравнение четырёх конфигураций сборки</caption>
            <thead>
              <tr>
                <th scope="col">Сборка</th>
                <th scope="col">Что даёт</th>
                <th scope="col">Чем платит</th>
                <th scope="col">Что добавляет в колонну</th>
              </tr>
            </thead>
            <tbody>
              {RIGS.map((r) => (
                <tr key={r.href}>
                  <th scope="row">
                    <Link href={r.href} style={{ color: "var(--accent)" }}>{r.name}</Link>
                    <span className="dtable__sub">{r.tag}</span>
                  </th>
                  <td>{r.gives}</td>
                  <td>{r.costs}</td>
                  <td>{r.column}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 style={{ margin: "40px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Что именно меняется между сборками
        </h2>
        <div className="prose">
          <p>
            Наращивание стрелы вставками — самый очевидный ход и самый недооценённый по
            последствиям. У ДЭК-631 основная стрела 18 м доводится вставками 6 и 12 м до 42 м,
            у МКГС-100 — вставками 7 и 14 м с 22 до 50 м. Каждая вставка увеличивает вылет и
            высоту, снижает допустимую нагрузку на крюке и добавляет в транспортную колонну
            своё место: секции едут отдельно, а не внутри стрелы.
          </p>
          <p>
            Гусёк меняет геометрию, а не длину. Он ставится под углом к оголовку стрелы и
            выносит крюк за габарит того, что стоит вокруг точки подъёма. У МКГС-100 в
            каталоге две разные вещи под одним словом: жёсткий гусёк 12 м и управляемые
            гуськи 19–40 м — вторые работают уже в связке с башней.
          </p>
          <p>
            Башенно-стреловое оборудование — не «длиннее стрела», а другая кинематика.
            У ДЭК-631 в этой сборке стрела 36 м работает как неподвижная башня, а груз ведёт
            маневровый гусёк 15, 25 или 37,75 м; у МКГС-100 роль башни выполняют секции
            29, 43 и 50 м. Смысл — подать груз через препятствие: за стену цеха, над
            действующим агрегатом, внутрь пролёта, куда прямая стрела упирается корпусом.
          </p>
          <p>
            Противовес в этом списке не украшение и не «догрузка для верности». Паспортная
            таблица сборки действительна ровно при заявленном наборе балласта: у МКГС-100 это
            28 тонн. Недобрать балласт означает работать по другой, более бедной таблице, а
            перебрать — выйти за пределы, на которые рассчитана поворотная платформа.
          </p>
        </div>

        <h2 style={{ margin: "40px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Предельная точка и вся остальная кривая
        </h2>
        <div className="prose">
          <p>
            У каждой сборки есть опубликованный максимальный грузовой момент: 321,3 тм у
            ДЭК-631 и 650 тм у МКГС-100. Соблазн разделить его на нужный вылет и получить
            грузоподъёмность велик — и он же самая частая ошибка при подборе по телефону.
            Момент описывает одну предельную точку таблицы, а не всю кривую: реальная
            грузоподъёмность на промежуточном вылете определяется устойчивостью и прочностью
            конкретной сборки и берётся из паспортной грузовысотной характеристики машины.
            Сама характеристика — это таблица «вылет × высота подъёма → допустимая масса»,
            своя для каждой связки длины стрелы, гуська и противовеса; одна машина имеет
            их десятки, и подбирать сборку по одной цифре с борта нельзя. Мы здесь отвечаем
            за следствие: во что выбранная сборка обойдётся на дороге и на площадке.
          </p>
        </div>

        <h2 style={{ margin: "40px 0 14px", fontFamily: "var(--display)", fontSize: "clamp(1.2rem,2.5vw,1.55rem)" }}>
          Сборки трёх справочных машин
        </h2>
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr-only">Опубликованные конфигурации трёх машин класса</caption>
            <thead>
              <tr>
                <th scope="col">Машина</th>
                <th scope="col">Основная стрела</th>
                <th scope="col">Гусёк</th>
                <th scope="col">Башенно-стреловое</th>
                <th scope="col">Противовес</th>
              </tr>
            </thead>
            <tbody>
              {CRANE_CLASSES.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    {c.machine}
                    <span className="dtable__sub">{c.priceLabel}</span>
                  </th>
                  <td>{c.boomBase}, до {c.boomMax}</td>
                  <td>{c.jib}</td>
                  <td>{c.tower}</td>
                  <td>{c.counterweight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="honest-note" style={{ marginTop: 24 }}>
          Значения в таблицах — опубликованные характеристики конкретных моделей из каталогов
          по ссылкам ниже. Это справочные машины класса: они показывают, как устроен выбор
          сборки, и не являются описанием собственного парка.
        </p>

        <div className="plat-grid" style={{ marginTop: 34 }}>
          {RIGS.map((r) => (
            <Link className="plat-card" href={r.href} key={r.href}>
              <span className="plat-card__tag">{r.tag}</span>
              <span className="plat-card__title">{r.name}</span>
              <span className="plat-card__desc">{r.gives}. {r.column}.</span>
            </Link>
          ))}
        </div>

        <Sources keys={["dek631", "mkgs100", "mkgs100b", "lr1250", "skg63100"]} />
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }}>
        <Link className="btn" href="/#raschet">Посчитать колонну под выбранную сборку →</Link>
      </section>
    </main>
  );
}
