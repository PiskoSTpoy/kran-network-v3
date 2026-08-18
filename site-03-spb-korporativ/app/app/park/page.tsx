import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "../components/PrintButton";
import Sources from "../components/Sources";
import { SITE, FACT_CHECK, PARK, PRICE, rub } from "../site-data";

const title = "Парк техники: технические листы автокранов 40–100 т в Петербурге";
const description =
  "Пять машин парка с техническими листами: грузовысотная характеристика, габариты в транспортном положении, требования к опорной площадке и комплект документов на каждую машину.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const breadcrumbLd = {
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Парк техники", item: `${SITE}/park/` },
  ],
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>Парк техники</span>
      </nav>

      <section className="section wrap" style={{ paddingTop: 8 }}>
        <div className="section-head">
          <span className="eyebrow">Парк техники</span>
          <h1>Пять машин и технический лист на каждую</h1>
          <p>
            На каждую машину есть технический лист в одном формате: грузовысотная характеристика,
            габариты в транспортном положении, требования к опорной площадке и комплект документов,
            который физически едет с машиной на объект. Это то, что закупщик и технадзор спрашивают
            до подписания договора, а не после подачи техники.
          </p>
        </div>
        <PrintButton label="Распечатать сводку по парку" />
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Сводная таблица парка: класс, стрела, высота подъёма, ставка</caption>
            <thead>
              <tr>
                <th scope="col">Машина</th>
                <th scope="col">Грузо&shy;подъёмность</th>
                <th scope="col">Стрела</th>
                <th scope="col">Высота подъёма</th>
                <th scope="col">Ставка, ₽/час без НДС</th>
                <th scope="col">Типовая задача</th>
              </tr>
            </thead>
            <tbody>
              {PARK.map((m) => {
                const price = PRICE.find((p) => p.cls === m.priceClass)!;
                return (
                  <tr key={m.href}>
                    <th scope="row"><Link href={m.href}>{m.name}</Link></th>
                    <td className="dtable__num">{m.tonnage}</td>
                    <td className="dtable__num">{m.boom}</td>
                    <td className="dtable__num">{m.height}</td>
                    <td className="dtable__num">от {rub(price.rate)}</td>
                    <td>{m.task}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="disclaimer" style={{ marginTop: 20 }}>
          Честно про парк: мы не держим весь перечисленный набор в собственности постоянно. Это классы
          техники, которые реально применяются в Петербурге на задачах такого масштаба, с характеристиками
          по данным производителей. Под конкретную заявку машина подтверждается в КП вместе с её паспортными
          данными — фотографии «нашей техники» и цифры вроде «120 единиц в парке» мы публиковать не будем,
          потому что подтвердить их нечем.
        </p>
      </section>

      <section className="section wrap prose" style={{ paddingTop: 0, maxWidth: 860 }}>
        <h2 style={{ marginBottom: 14 }}>Как читать сводную таблицу</h2>
        <p>
          Тоннаж в названии машины — это грузоподъёмность на минимальном вылете, у самого основания стрелы.
          На рабочем вылете доступная грузоподъёмность всегда меньше, и падает она нелинейно: 100-тонная
          машина на вылете 30 метров поднимает единицы тонн, а не десятки. Поэтому подбор идёт по паре
          «вес груза и вылет от точки установки», и по этой же паре в КП указывается конкретная машина.
          Сравнивать модели по одному числу в названии — самый дорогой способ ошибиться.
        </p>
        <p>
          Второй параметр, который в Петербурге решает не реже тоннажа, — габариты и масса самой машины.
          У тяжёлого класса нагрузка на ось доходит до 12 тонн, а длина в транспортном положении
          превышает 14 метров: это и городской пропускной режим для грузовых ТС свыше 8 тонн,
          и физическая проходимость двора или внутриквартального проезда. Отсюда регулярная ситуация,
          в которую заказчики не верят заранее: машина следующего класса даёт запас по грузоподъёмности,
          но не заезжает на площадку — и правильным решением оказывается более лёгкий кран с большим вылетом.
        </p>
        <p>
          Третий параметр — опорный контур. Кран работает не «на площадке», а на четырёх точках, и именно
          в них передаётся вся нагрузка. Полностью выдвинутые опоры дают максимальную устойчивость
          и максимальную таблицу нагрузок; на неполном контуре доступная грузоподъёмность падает.
          В стеснённом дворе центра или на терминале с плотным складированием это и есть настоящее
          ограничение, а не тоннаж.
        </p>

        <h2 style={{ margin: "32px 0 14px" }}>Что запросить в КП по машине</h2>
        <ul>
          <li>Грузовую характеристику под вашу конфигурацию: длина стрелы, наличие гуська, противовес.</li>
          <li>Габариты и полную массу конкретной машины — для проверки подъезда и оформления пропуска.</li>
          <li>Размер опорного контура при полном и неполном выдвижении опор.</li>
          <li>Комплект документов на машину и оператора, который будет на объекте.</li>
        </ul>
        <p>
          Ставки по классам и состав минимальной смены — в{" "}
          <Link href="/#price" style={{ color: "var(--accent)" }}>прайс-листе на главной</Link>;
          требования площадок по типам объектов — в разделе{" "}
          <Link href="/obekty/" style={{ color: "var(--accent)" }}>«Объекты»</Link>.
        </p>
      </section>

      <Sources
        date={FACT_CHECK}
        items={[
          { href: "https://www.sanyglobal.com/ru/product/crane/truck_crane/76/571/", label: "SANY Group — страница автокрана STC400T: грузоподъёмность, грузовой момент, длина стрелы" },
          { href: "https://freecranespecs.com/Liebherr-LTM-1090-4-1(1).pdf", label: "Liebherr-Werk Ehingen GmbH — Technical Data LTM 1090-4.1: стрела, оборудование, массы и нагрузки на ось" },
          { href: "https://www.mechanization.ru/equipment/mobile_crane/ivanovec_ks_8973/", label: "Технические характеристики автокрана Ивановец КС-8973, включая габариты в транспортном положении" },
          { href: "https://rus-zoomlion.ru/katalog-texniki/avtokrany/avtokran-zoomlion-ztc1000v/", label: "Каталожные характеристики автокрана Zoomlion ZTC1000V" },
          { href: "https://xcmg911.by/product/avtokran-xcmg-qy60k5-s", label: "Характеристики автокрана XCMG серии QY60K5" },
        ]}
        note="Полные грузовые таблицы производителей мы на сайте не воспроизводим: они зависят от конфигурации (длина стрелы, гусёк, противовес, положение опор) и занимают десятки страниц. Выдержка под вашу конфигурацию идёт приложением к КП. Там, где источники расходятся, это указано прямо в техническом листе машины."
      />
    </main>
  );
}
