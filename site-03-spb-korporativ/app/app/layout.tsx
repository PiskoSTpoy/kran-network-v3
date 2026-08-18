import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import MobileMenu from "./components/MobileMenu";
import { SITE, BRAND, PHONE_HREF, PHONE_TEXT } from "./site-data";
import "./globals.css";

/*
  Волна 16. Навигация перестроена под тендерно-закупочную структуру:
  «Калькулятор» → «Прайс» (визард заменён открытой таблицей), «Услуги» →
  «Объекты», «Примеры задач» и «Блог» свёрнуты в «Объекты» (301 в next.config.ts),
  добавлен раздел «Для закупок» — второй по важности после главной.
  Декоративный CardTilt удалён вместе с карточками-плитками: у документа
  наклоняться нечему.
*/

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: BRAND, template: `%s` },
};

const businessLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE}/#business`,
  name: BRAND,
  telephone: "+70000000030",
  email: "info@site-03-spb-korporativ.example",
  url: SITE,
  priceRange: "₽₽",
  address: { "@type": "PostalAddress", addressLocality: "Санкт-Петербург", addressCountry: "RU" },
  geo: { "@type": "GeoCoordinates", latitude: 59.9311, longitude: 30.3609 },
  areaServed: "Санкт-Петербург",
  openingHours: "Mo-Su 00:00-24:00",
};
const websiteLd = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#website`, name: BRAND, url: SITE, inLanguage: "ru-RU" };
const orgLd = { "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE}/#organization`, name: BRAND, url: SITE };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={inter.variable}>
      <body>
        <a href="#main-content" className="skip-link">Перейти к основному содержимому</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(businessLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <header className="nav">
          <div className="nav__row wrap">
            <Link className="brand" href="/">{BRAND}</Link>
            {/* Якоря пишем как /#… — на внутренних страницах «#price» никуда не вёл бы */}
            <nav className="nav__links" aria-label="Основное меню">
              <Link href="/dlya-zakupok/">Для закупок</Link>
              <a href="/#price">Прайс</a>
              <Link href="/obekty/">Объекты</Link>
              <Link href="/park/">Парк техники</Link>
              <Link href="/geo/">География</Link>
              <Link href="/documents/">Допуски</Link>
              <Link href="/faq/">Вопросы</Link>
              <a href={PHONE_HREF}>{PHONE_TEXT}</a>
            </nav>
            <MobileMenu phoneHref={PHONE_HREF} phoneText={PHONE_TEXT} />
          </div>
        </header>
        {/* tabIndex=-1 — чтобы skip-link реально переносил фокус, а не только прокрутку */}
        <div id="main-content" tabIndex={-1}>{children}</div>
        <footer className="footer wrap">
          <span>© 2026 {BRAND} · [SITE_03_DOMAIN]</span>
          <a href={PHONE_HREF}>{PHONE_TEXT}</a>
        </footer>

        {/*
          Волна 12: закреплённая снизу CTA-панель для мобильных (≤760px).
          Статичный Server Component — две обычные ссылки, работает без JS.
          В DOM стоит после <footer>, чтобы порядок табуляции совпадал с
          визуальным порядком (панель прижата к низу экрана).
          Волна 16: первая кнопка ведёт на форму запроса КП, а не на «заказать».
        */}
        <nav className="mcta" aria-label="Быстрые действия">
          <a className="mcta__btn mcta__btn--primary" href="/#kp">Запросить КП</a>
          <a
            className="mcta__btn mcta__btn--call"
            href={PHONE_HREF}
            aria-label={`Позвонить по телефону ${PHONE_TEXT}`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M6.5 3.5h3l1.4 3.6-2 1.4a12 12 0 0 0 5.6 5.6l1.4-2 3.6 1.4v3a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 5 5.1 1.5 1.5 0 0 1 6.5 3.5z" />
            </svg>
            <span>Позвонить</span>
          </a>
        </nav>
      </body>
    </html>
  );
}
