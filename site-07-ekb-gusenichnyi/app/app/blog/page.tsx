import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS } from "./blog-posts";

// Волна 16. Хаб блога был самой тонкой страницей сайта: заголовок, одна строка
// «разборы логистики тяжёлой техники» и три карточки — 104 слова видимого текста.
// Для страницы, которая раздаёт вес трём главным материалам сайта, это пусто.
// Теперь хаб объясняет, почему статей ровно три и чем каждая отличается от разделов:
// разделы отвечают «как мы это делаем», статьи — «как это устроено по норме и технике».
//
// Волна 22: добавлены четвёртая и пятая статьи (мосты на маршруте, регламент безопасности
// расплава на комбинате) — по тому же принципу отбора тем, что описан ниже в прозе: не по
// частотности запроса, а по тому, где нашёлся собственный WebSearch-факт, которого не было
// ни на одной странице сайта. Табличная сводка и вступительный текст обновлены под пять
// статей вместо трёх — правка не в цифре, а в честности заявления «и это не пока три».

const title = "Блог: нормативы и техника тяжёлого гусеничного крана";
const description = "Пять разборов: постановление №2060, гусеничный кран против автокрана, ветровые ограничения, мосты на маршруте, регламент безопасности расплава.";

export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SITE = "https://site-07-ekb-gusenichnyi.example";

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Главная", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Блог", item: `${SITE}/blog/` },
  ],
};

const itemListLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: BLOG_POSTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: p.title,
    url: `${SITE}${p.href}`,
  })),
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />

      <nav className="crumbs wrap" aria-label="Хлебные крошки">
        <Link href="/">Главная</Link><span>/</span><span>Блог</span>
      </nav>

      <section className="wrap section" style={{ paddingTop: 8 }}>
        <span className="eyebrow">Блог</span>
        <h1 style={{ fontSize: "clamp(1.5rem,3.4vw,2.1rem)", margin: "14px 0 18px", maxWidth: "26ch" }}>
          Пять разборов, к которым отсылают все страницы сайта
        </h1>
        <div className="prose" style={{ color: "#D9D6CF" }}>
          <p>
            Разделы сайта отвечают на вопрос «как мы это делаем»: какая сборка нужна под
            подъём, из скольких мест сложится колонна, кто согласует маршрут. Материалы
            блога отвечают на другой — «как это устроено по норме и по технике», и потому
            они длиннее, живут дольше и обновляются вместе с нормативной базой, а не вместе
            с прайсом.
          </p>
          <p>
            Темы выбраны не по частотности запроса, а по тому, где у нас есть собственная
            проработанная фактура: порядок выдачи спецразрешения на тяжеловесную перевозку,
            разница между гусеничным ходом и колёсной машиной, ветровые ограничения работы
            крана, состояние мостов на маршруте и регламент безопасности расплава на
            комбинате. Всё остальное — общие вопросы, и писать по ним свой пересказ норматива
            мы не видим смысла: первоисточник точнее, а лишний посредник между читателем
            и документом только добавляет шанс на ошибку в цифре. Пятью статьями список не
            закрыт навсегда — он растёт ровно с той скоростью, с которой находится собственный
            факт, а не по календарному плану публикаций.
          </p>
        </div>

        <div className="tablewrap" style={{ marginTop: 30 }}>
          <table className="dtable" style={{ minWidth: 620 }}>
            <caption className="sr-only">Материалы блога и связанные разделы сайта</caption>
            <thead>
              <tr>
                <th scope="col">Материал</th>
                <th scope="col">На какой вопрос отвечает</th>
                <th scope="col">Связанный раздел</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" style={{ whiteSpace: "normal" }}>
                  <Link href="/blog/specrazreshenie-tyazhelovesnyy-transport/" style={{ color: "var(--accent)" }}>
                    Спецразрешение на тяжеловесный транспорт
                  </Link>
                </th>
                <td>Какие пороги массы и габаритов задаёт постановление №2060, почему приказ Минтранса №418 больше не действует и почему базовый срок работает не везде.</td>
                <td>
                  <Link href="/perevozka/" style={{ color: "var(--accent)" }}>Перевозка</Link>
                </td>
              </tr>
              <tr>
                <th scope="row" style={{ whiteSpace: "normal" }}>
                  <Link href="/blog/gusenichnyy-kran-ili-avtokran-otlichiya/" style={{ color: "var(--accent)" }}>
                    Гусеничный кран или автокран
                  </Link>
                </th>
                <td>Удельное давление 0,5 против 4–5 кг/см², работа без выносных опор, перемещение с грузом на крюке — и цена этих свойств в логистике.</td>
                <td>
                  <Link href="/konfiguracii/" style={{ color: "var(--accent)" }}>Конфигурации</Link>
                </td>
              </tr>
              <tr>
                <th scope="row" style={{ whiteSpace: "normal" }}>
                  <Link href="/blog/vetrovye-ogranicheniya-raboty-krana/" style={{ color: "var(--accent)" }}>
                    Ветровые ограничения работы крана
                  </Link>
                </th>
                <td>Откуда берутся 15 и 10 м/с, почему решающей остаётся паспортная цифра модели и что это значит для длинных сборок на открытой площадке.</td>
                <td>
                  <Link href="/promploshchadki/" style={{ color: "var(--accent)" }}>Промплощадки</Link>
                </td>
              </tr>
              <tr>
                <th scope="row" style={{ whiteSpace: "normal" }}>
                  <Link href="/blog/mosty-na-marshrute-perevozki-krana/" style={{ color: "var(--accent)" }}>
                    Мосты на маршруте
                  </Link>
                </th>
                <td>Уралуправтодор ремонтирует 14 сооружений на Р-242, Серовский тракт уже перекрывали из-за аварийного моста — почему это не абстрактный риск для срока разрешения.</td>
                <td>
                  <Link href="/perevozka/" style={{ color: "var(--accent)" }}>Перевозка</Link>
                </td>
              </tr>
              <tr>
                <th scope="row" style={{ whiteSpace: "normal" }}>
                  <Link href="/blog/rabota-krana-na-deystvuyushchem-kombinate/" style={{ color: "var(--accent)" }}>
                    Регламент безопасности расплава
                  </Link>
                </th>
                <td>Приказ Ростехнадзора №512, две действующие доменные печи НТМК и почему территория вокруг ремонтного окна не бывает полностью «холодной».</td>
                <td>
                  <Link href="/promploshchadki/domennyy-peredel/" style={{ color: "var(--accent)" }}>Доменный передел</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ display: "grid", gap: 16, marginTop: 32 }}>
          {BLOG_POSTS.map((p) => (
            <Link className="box" key={p.href} href={p.href} style={{ display: "block", padding: 28, textDecoration: "none" }}>
              <span className="eyebrow">{p.eyebrow}</span>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginTop: 8 }}>{p.title}</h2>
              <p style={{ marginTop: 10, color: "var(--muted)", fontSize: ".9rem", maxWidth: "70ch" }}>{p.excerpt}</p>
              <span style={{ display: "inline-block", marginTop: 14, color: "var(--accent)", fontWeight: 700, fontSize: ".84rem" }}>Читать →</span>
            </Link>
          ))}
        </div>

        {/* Волна 17 (внутрисайтовая расклейка): здесь раньше стоял полный <Sources> с теми же
            развёрнутыми подписями четырёх норм, что и в каждой статье — --intra нашёл 0.257
            похожести хаба со статьёй о спецразрешении именно из-за этого повтора. Хаб — точка
            навигации, а не цитирования; полный список источников с датой проверки уже есть
            в конце каждой статьи, куда ведут ссылки выше. */}
        <p className="honest-note" style={{ marginTop: 30 }}>
          Каждая статья заканчивается блоком источников с датой проверки. Нормативная база
          меняется: приказ №343, на который до сих пор ссылается половина отраслевых
          материалов, утратил силу с 1 сентября 2024 года — и именно поэтому дата проверки
          на этом сайте стоит рядом с каждой ссылкой, а не в подвале один раз на всё.
        </p>
      </section>
    </main>
  );
}
