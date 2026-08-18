import type { Metadata } from "next";
import Link from "next/link";

const title = "Страница не найдена — КРАН-СПБ";
const description = "Такой страницы на сайте нет. Разделы: для закупок, объекты и спецификации, парк техники, география работ в Санкт-Петербурге.";

export const metadata: Metadata = { title, description, robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main>
      <section className="section wrap" style={{ textAlign: "center" }}>
        <span className="eyebrow">404</span>
        <h1 style={{ fontSize: "clamp(1.8rem,4vw,2.6rem)", marginTop: 14 }}>Такой страницы нет</h1>
        <p style={{ color: "var(--muted)", marginTop: 14, maxWidth: "60ch", marginInline: "auto" }}>
          Возможно, ссылка устарела или в адресе опечатка. Вот что точно есть на сайте:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center", marginTop: 30 }}>
          <Link className="btn" href="/">На главную</Link>
          <Link className="btn" href="/dlya-zakupok/">Для закупок</Link>
          <Link className="btn" href="/obekty/">Объекты и спецификации</Link>
          <Link className="btn" href="/park/">Парк техники</Link>
          <Link className="btn" href="/geo/">География</Link>
        </div>
      </section>
    </main>
  );
}
