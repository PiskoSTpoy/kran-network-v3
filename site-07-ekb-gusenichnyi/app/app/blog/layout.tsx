import ReadingProgress from "../components/ReadingProgress";
import TableOfContents from "../components/TableOfContents";

// Волна 11: общий layout для /blog/*. Оба клиентских компонента внутри —
// самогардирующиеся: если на конкретной странице нет <article> или < 3 h2,
// они просто ничего не рендерят. Поэтому этот же layout безопасно оборачивает
// и хаб /blog (только карточки, без статьи), и три статьи-страницы.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ReadingProgress />
      <TableOfContents />
      {children}
    </>
  );
}
