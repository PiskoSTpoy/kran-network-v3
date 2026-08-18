import Link from "next/link";

// Волна 16: ссылки перенастроены на новые оси сайта. Прежние вели в /uslugi/,
// которого больше нет: страница 404, ведущая на 301, — это два лишних хопа для
// человека, который и так уже промахнулся.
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
          <Link className="btn" href="/konfiguracii/">Конфигурации сборки</Link>
          <Link className="btn" href="/perevozka/">Перевозка</Link>
          <Link className="btn" href="/promploshchadki/">Промплощадки</Link>
          <Link className="btn" href="/blog/">Блог</Link>
        </div>
      </section>
    </main>
  );
}
