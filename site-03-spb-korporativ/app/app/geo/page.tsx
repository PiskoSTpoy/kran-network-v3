import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "../components/PrintButton";
import Sources from "../components/Sources";
import { SITE, FACT_CHECK, DISTRICTS } from "../site-data";

const title = "География работ: семь районов Петербурга и их ограничения для крана";
const description =
  "Василеостровский, Приморский, Невский, Кронштадт, Московский, Петродворцовый, Пушкинский: чем отличается подача крана по районам — мосты, намыв, режимные территории, плечо подачи.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const breadcrumbLd = {
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "География", item: `${SITE}/geo/` },
  ],
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>География</span>
      </nav>

      <section className="section wrap" style={{ paddingTop: 8 }}>
        <div className="section-head">
          <span className="eyebrow">География</span>
          <h1>Семь районов, где логистика подачи отличается от общегородской</h1>
          <p>
            Ставка по городу единая, а вот график — нет. Разбор по районам нужен ровно для одного:
            понять, что в этой точке города сдвинет дату или час выезда. Три причины повторяются
            чаще остальных — вода на маршруте, искусственный грунт и режимная территория.
          </p>
        </div>
        <PrintButton label="Распечатать сводку по районам" />
      </section>

      <section className="section wrap" style={{ paddingTop: 0 }}>
        <div className="dtable-scroll">
          <table className="dtable">
            <caption>Районы: профиль объектов и локальное ограничение</caption>
            <thead>
              <tr>
                <th scope="col">Район</th>
                <th scope="col">Преобладающий профиль объектов</th>
                <th scope="col">Что здесь ограничивает подачу</th>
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
      </section>

      <section className="section wrap prose" style={{ paddingTop: 0, maxWidth: 860 }}>
        <h2 style={{ marginBottom: 14 }}>Три причины, по которым район вообще имеет значение</h2>
        <p>
          <b>Вода на маршруте.</b> Петербург — единственный город сети, где река режет маршрут
          по расписанию. В навигацию (по Неве в 2026 году — с 10 апреля по 30 ноября) большинство мостов
          разводится примерно с 1:00 до 5:00, у каждого своё время, а часть мостов разводится
          по предварительной заявке за двое суток. Для Василеостровского района и Невского, разрезанного
          рекой на две части, это не абстракция из статьи, а вопрос, с какого берега выезжает машина.
        </p>
        <p>
          <b>Искусственный грунт.</b> Намывные территории западной части Васильевского острова
          и прибрежные участки Приморского района — это не «слабые грунты вообще», а именно искусственное
          основание, неоднородное по плотности от точки к точке. Отсюда другое правило работы:
          оценивается точка установки, а не площадка, и усиленные подкладки везутся заранее.
          Подробнее — в <Link href="/obekty/namyvnaya-territoriya/">спецификации по намыву</Link>.
        </p>
        <p>
          <b>Режимная территория.</b> Портовые терминалы, действующие производства, объекты
          в границах зон охраны — везде свой порядок допуска и свой срок. Именно он, а не расстояние
          по карте, определяет дату выезда. Сроки и основания собраны на странице{" "}
          <Link href="/documents/">«Допуски и документы»</Link>.
        </p>

        <h2 style={{ margin: "32px 0 14px" }}>Что мы уточняем по адресу до подтверждения даты</h2>
        <ul>
          <li>С какого берега едет машина и пересекает ли маршрут разводной мост — если выезд ночной или ранний.</li>
          <li>Тип территории: намыв, историческая застройка, действующее производство, терминал.</li>
          <li>Габариты подъезда — арка, внутриквартальный проезд, временная дорога по отсыпке.</li>
          <li>Нужен ли объектовый допуск и кто его оформляет: пропуск на терминал подаёт заказчик, городской грузовой — мы.</li>
        </ul>
        <p>
          Ставка от района не зависит: отдельной наценки «за центр», «за остров» или «за Кронштадт»
          в <Link href="/#price">прайсе</Link> нет. Отличается плечо подачи — оно считается по адресу
          и попадает в КП отдельной строкой.
        </p>
      </section>

      <Sources
        date={FACT_CHECK}
        items={[
          { href: "https://mostotrest-spb.ru/news/utverzhden-grafik-razvodki-mostov-na-2026-god-1670", label: "СПб ГБУ «Мостотрест» — график разводки мостов на 2026 год и период навигации" },
          { href: "https://www.gov.spb.ru/gov/otrasl/blago/gosuslugi/vydacha-propuskov-na-dvizhenie-gruzovyh-transportnyh-sredstvrazreshenn/", label: "gov.spb.ru — пропуск на движение грузовых ТС свыше 8 тонн: орган, виды, сроки" },
          { href: "https://ecopeterburg.ru/", label: "«Окружающая среда Санкт-Петербурга» — почвообразующие породы Приневской низменности, намывные почвы как отдельная категория" },
        ]}
        note="Границы районов и административная принадлежность приводятся по действующему делению города; Кронштадт входит в состав Санкт-Петербурга, поэтому городской пропускной режим распространяется на него так же, как на остальные районы."
      />
    </main>
  );
}
