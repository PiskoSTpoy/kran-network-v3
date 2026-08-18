import Link from "next/link";
import { BLOG_POSTS } from "../blog/blog-posts";

// Волна 11: блок «Читайте также» под статьёй. Server Component — статичный HTML,
// без клиентского JS. Логика простая и честная: берём все посты кроме текущего,
// сохраняем порядок из blog-posts.ts. С волны 22 статей 5, так что после исключения
// текущей остаются 4 карточки — грид auto-fit укладывает их без переполнения.

export default function RelatedPosts({ currentSlug }: { currentSlug: string }) {
  const others = BLOG_POSTS.filter((p) => p.slug !== currentSlug);
  if (others.length === 0) return null;

  return (
    <section className="related-posts wrap" aria-labelledby="related-heading">
      <h2 id="related-heading" className="related-posts__title">Читайте также</h2>
      <div className="related-posts__grid">
        {others.map((p) => (
          <Link key={p.slug} className="related-posts__card" href={p.href}>
            <span className="related-posts__eyebrow">{p.eyebrow}</span>
            <h3 className="related-posts__card-title">{p.title}</h3>
            <p className="related-posts__excerpt">{p.excerpt}</p>
            <span className="related-posts__cta">Читать →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
