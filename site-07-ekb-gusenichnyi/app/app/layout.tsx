import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import Link from "next/link";
import ScrollReveal from "./components/ScrollReveal";
import MobileCta from "./components/MobileCta";
import { PHONE_DISPLAY, PHONE_E164, PHONE_HREF } from "./site-config";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

const SITE = "https://site-07-ekb-gusenichnyi.example";
const BRAND = "KRAN-URAL";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: BRAND, template: `%s` },
};

const businessLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE}/#business`,
  name: BRAND,
  telephone: PHONE_E164,
  email: "info@site-07-ekb-gusenichnyi.example",
  url: SITE,
  priceRange: "₽₽₽",
  address: { "@type": "PostalAddress", addressLocality: "Екатеринбург", addressRegion: "Свердловская область", addressCountry: "RU" },
  geo: { "@type": "GeoCoordinates", latitude: 56.8389, longitude: 60.6057 },
  areaServed: "Свердловская область",
  openingHours: "Mo-Su 00:00-24:00",
};
const websiteLd = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#website`, name: BRAND, url: SITE, inLanguage: "ru-RU" };
const orgLd = { "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE}/#organization`, name: BRAND, url: SITE };

// Разделы сайта — общий список для шапки и футера (Волна 12).
// Якоря главной пишутся как «/#…», а не «#…»: голый фрагмент на подстранице ведёт
// в никуда, потому что секции #raschet там нет.
//
// Волна 16: состав переписан под новую ось сайта. «Услуги» и «Примеры задач» исчезли
// вместе со своими разделами, «Калькулятор» стал «Расчётом перевозки» — он теперь
// считает не цену, а колонну. Порядок отражает реальный путь заявки: сначала сборка
// машины, потом её доставка, потом тип площадки.
// Волна 23: «Парк техники» добавлен в общий список — паспорта справочных машин
// (кто изготовитель, с какого года в серии), а не сборка/перевозка/площадка. В
// HEADER_LINKS не включён по той же причине, что и «Документы»/«Вопросы»/«Блог»:
// семь пунктов в шапке уже схлопывались в кашу на ширине 800–1000 px (волна 12) —
// восьмой сделал бы только хуже. Путь к разделу — футер, как и у остальных.
const SECTIONS = [
  { href: "/konfiguracii/", label: "Конфигурации" },
  { href: "/perevozka/", label: "Перевозка" },
  { href: "/promploshchadki/", label: "Промплощадки" },
  { href: "/park/", label: "Парк техники" },
  { href: "/#raschet", label: "Расчёт перевозки" },
  { href: "/documents/", label: "Документы" },
  { href: "/faq/", label: "Вопросы" },
  { href: "/blog/", label: "Блог" },
  // Волна 30: честный раздел вне специализации — не в HEADER_LINKS по той же причине,
  // что и «Документы»/«Вопросы»/«Блог» (см. комментарий выше про кашу на 800–1000 px).
  { href: "/partnerskaya-set/", label: "Другая техника" },
];

/** Что показываем в шапке (порядок берётся из SECTIONS). */
const HEADER_LINKS = ["/konfiguracii/", "/perevozka/", "/promploshchadki/", "/#raschet"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">Перейти к основному содержимому</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <header className="nav">
          <div className="nav__row wrap">
            <Link className="brand" href="/">KRAN<span>-URAL</span></Link>
            {/* на странице живёт ещё и «хлебная» <nav>, поэтому основная навигация
                обязана быть подписана — иначе в списке ориентиров скринридера два
                безымянных «navigation» */}
            {/* в шапке — только три раздела-оси, расчёт и телефон: семь пунктов из SECTIONS
                на ширине 800–1000 px схлопывались в кашу. Полный список живёт в футере,
                он же единственный путь к разделам на мобильной ширине */}
            <nav className="nav__links" aria-label="Основная навигация">
              {SECTIONS.filter((s) => HEADER_LINKS.includes(s.href)).map((s) => (
                <a key={s.href} href={s.href}>{s.label}</a>
              ))}
              <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            </nav>
          </div>
        </header>
        {/* tabIndex={-1} — иначе переход по skip-link только прокручивает страницу,
            а фокус остаётся на ссылке в шапке: следующий Tab возвращает пользователя
            обратно в навигацию, ради обхода которой ссылка и существует */}
        <div id="main-content" tabIndex={-1}>{children}</div>
        <ScrollReveal />
        <footer className="footer">
          <div className="footer__inner wrap">
            {/* на <= 760px шапочная навигация скрыта — без этого блока с мобильного
                нельзя было попасть ни в /documents/, ни в /faq/, ни в /promploshchadki/,
                а /blog/ не был связан вообще ни с одной страницы, кроме 404 */}
            <nav className="footer__nav" aria-label="Разделы сайта">
              {SECTIONS.map((s) => (
                <a key={s.href} href={s.href}>{s.label}</a>
              ))}
            </nav>
            <div className="footer__meta">
              <span>© 2026 {BRAND} · [SITE_07_DOMAIN]</span>
              <a href={PHONE_HREF}>{PHONE_DISPLAY}</a>
            </div>
          </div>
        </footer>
        <MobileCta />
      </body>
    </html>
  );
}
