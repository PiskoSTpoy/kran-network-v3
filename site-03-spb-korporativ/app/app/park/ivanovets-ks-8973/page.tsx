import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "../../components/PrintButton";
import ParkModelArt from "../../components/ParkModelArt";
import Sources from "../../components/Sources";
import { SITE, FACT_CHECK, PRICE, rub, shiftTotal, MIN_SHIFT_HOURS } from "../../site-data";

const title = "Ивановец КС-8973 — технический лист автокрана 100 т";
const description =
  "Технический лист Ивановец КС-8973: 100 т, вылет 3,0–46,0 м, габариты 15 050 × 2 990 × 4 010 мм, полная масса 60 т по 12 т на ось, работа на неполном опорном контуре, документы на машину.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const cls = PRICE[2];

const breadcrumbLd = {
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Парк техники", item: `${SITE}/park/` },
    { "@type": "ListItem", position: 3, name: "Ивановец КС-8973", item: `${SITE}/park/ivanovets-ks-8973/` },
  ],
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><Link href="/park/">Парк техники</Link><span>/</span><span>Ивановец КС-8973</span>
      </nav>

      <section className="section wrap" style={{ paddingTop: 8 }}>
        <div className="section-head">
          <span className="eyebrow">Технический лист · автокран 100 т</span>
          <h1>Ивановец КС-8973</h1>
          <p>
            Отечественная машина тяжёлого класса на специальном пятиосном шасси. Ключевое для логистики
            свойство: доезжает до объекта своим ходом по дорогам общего пользования, а не приезжает
            на трале, — при нагрузке 12 тонн на ось это всё равно означает согласованный маршрут,
            но без отдельной перевозки крупногабаритного груза.
          </p>
        </div>
        <PrintButton label="Распечатать технический лист" />
      </section>

      <div className="wrap">
        <ParkModelArt
          modelName="Ивановец КС-8973"
          capacity="100 т"
          massLabel="60 т · 12 т/ось × 5"
          lengthLabel="15 050 мм"
          boomLabel="Вылет 3,0–46,0 м"
          boomLen={200}
          boomAngle={26}
          wheels={5}
          jib={{ label: "Гусёк 10 / 16 м, 0–15–30°" }}
          heightLabel="41,5 м / 59,0 м с гуськом"
          note="Возможна работа на неполном опорном контуре — по отдельной таблице"
        />
      </div>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Грузовысотная характеристика и рабочее оборудование</caption>
            <tbody>
              <tr><th scope="row">Номинальная грузоподъёмность</th><td className="dtable__num">100 т на минимальном вылете</td></tr>
              <tr><th scope="row">Диапазон вылета</th><td className="dtable__num">3,0–46,0 м</td></tr>
              <tr><th scope="row">Высота подъёма</th><td className="dtable__num">41,5 м основной стрелой, 59,0 м с гуськом</td></tr>
              <tr><th scope="row">Гусёк</th><td>двухсекционный, 10 или 16 м, три фиксированных угла установки: 0°, 15°, 30°</td></tr>
              <tr><th scope="row">Противовес</th><td className="dtable__num">4,8 т в транспортном положении; предусмотрена работа без дополнительного противовеса</td></tr>
              <tr><th scope="row">Двигатель</th><td>DEUTZ BF6M2012C, 138 кВт (188 л.с.)</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Габариты, массы и опорная часть</caption>
            <tbody>
              <tr><th scope="row">Габариты в транспортном положении</th><td className="dtable__num">15 050 × 2 990 × 4 010 мм</td></tr>
              <tr><th scope="row">Полная масса в транспортном положении</th><td className="dtable__num">60 т, по 12 т на каждую из пяти осей — с закреплённым на стреле гуськом, крюковой подвеской и противовесом 4,8 т</td></tr>
              <tr><th scope="row">Шасси</th><td>специальное КШ-8973, колёсная формула 10×8.1, гидропневматическая подвеска</td></tr>
              <tr><th scope="row">Опорный контур</th><td>предусмотрена работа на неполном опорном контуре — опоры выдвинуты наполовину; в этом режиме действует отдельная, пониженная таблица грузоподъёмности</td></tr>
              <tr><th scope="row">Требования к опорной площадке</th><td>ровная площадка под все опоры, твёрдое покрытие либо увеличенная подкладками площадь опирания; на терминале — подтверждение, что под точками опирания нет люков и подземных коммуникаций</td></tr>
              <tr><th scope="row">Что это значит для города</th><td>высота 4,01 м и длина 15 м — маршрут проверяется на габаритные ограничения по высоте и на радиусы поворота; пропуск на грузовое ТС свыше 8 т обязателен</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Комплект документов, который едет с машиной</caption>
            <tbody>
              <tr><th scope="row">На технику</th><td>паспорт подъёмного сооружения, свидетельство о регистрации транспортного средства, полис ОСАГО, путевой лист на дату работы</td></tr>
              <tr><th scope="row">На оператора</th><td>удостоверение машиниста крана и документ о проверке знаний</td></tr>
              <tr><th scope="row">По объекту</th><td>городской грузовой пропуск, допуск в зону транспортной безопасности терминала или пропуск предприятия, спецификация к договору и бланк сменного рапорта</td></tr>
              <tr><th scope="row">Когда предъявляются</th><td>копии уходят заказчику при согласовании заявки, оригиналы едут в кабине; для стотонника чаще всего запрашивают именно отметку об очередном освидетельствовании — её показываем сразу, без напоминания</td></tr>
            </tbody>
          </table>
        </div>
        <p className="price-note">
          Класс прайса — {cls.cls}: от {rub(cls.rate)} за час без НДС, минимальная смена {MIN_SHIFT_HOURS} часов
          (от <span className="price-total">{rub(shiftTotal(cls.rate))}</span>).
        </p>
      </section>

      <section className="section wrap prose" style={{ paddingTop: 0, maxWidth: 860 }}>
        <h2 style={{ marginBottom: 14 }}>Когда эта машина выгоднее соседей по классу</h2>
        <p>
          Задача под неё — тяжёлый груз на коротком и среднем вылете: крупногабаритное портовое
          и промышленное оборудование, монтаж тяжёлых металлоконструкций. Диапазон вылета начинается
          с трёх метров, и именно в начале таблицы машина отдаёт свой максимум. Если задача, наоборот,
          высотная при умеренном весе, разумнее{" "}
          <Link href="/park/zoomlion-ztc1000v/">Zoomlion ZTC1000V</Link> с заметно более длинной стрелой
          того же тоннажного класса.
        </p>
        <p>
          Возможность работать на неполном опорном контуре — не «удобная опция», а иногда единственный
          способ вообще встать: на действующем производстве и на терминале места под полное выдвижение
          опор нет чаще, чем принято думать. Плата за это честная и известная заранее — пониженная
          грузоподъёмность по отдельной таблице, которую мы прикладываем к КП вместе со схемой установки.
        </p>
      </section>

      <Sources
        date={FACT_CHECK}
        items={[
          { href: "https://www.mechanization.ru/equipment/mobile_crane/ivanovec_ks_8973/", label: "Технические характеристики автокрана Ивановец КС-8973: габариты в транспортном положении, полная масса и нагрузка на ось, противовес" },
          { href: "https://avtokrany.guru/vidy/avtomobilnye/ivanovets-100-tonn", label: "КС-8973: вылет, высота подъёма, гусёк, шасси КШ-8973 и работа на неполном опорном контуре" },
          { href: "https://www.gov.spb.ru/gov/otrasl/blago/gosuslugi/vydacha-propuskov-na-dvizhenie-gruzovyh-transportnyh-sredstvrazreshenn/", label: "gov.spb.ru — пропуск на грузовое ТС свыше 8 тонн" },
        ]}
        note="Полную грузовую таблицу для полного и неполного опорного контура на сайте не публикуем: она зависит от вылета, длины стрелы, угла гуська и наличия дополнительного противовеса. Выдержку под конкретную задачу отдаём приложением к КП."
      />
    </main>
  );
}
