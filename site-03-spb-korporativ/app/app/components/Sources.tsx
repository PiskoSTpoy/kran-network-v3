/*
  Волна 16. Блок «Источники, проверено …» стоял только на трёх страницах сайта
  и в разной вёрстке. Здесь он один на всю сеть страниц site-03: нумерованный
  список первоисточников с датой сверки и, при необходимости, честная строка
  «чего мы НЕ утверждаем». Это защита от протухания фактуры: читатель видит,
  на какую дату сверены сроки и реквизиты актов, а не «когда-то было так».
*/

export interface SourceItem {
  href: string;
  label: string;
}

interface Props {
  date: string;
  items: SourceItem[];
  /** Что сознательно не написано, потому что не подтверждено источником. */
  note?: string;
}

export default function Sources({ date, items, note }: Props) {
  return (
    <section className="sources wrap" aria-labelledby="sources-heading">
      <h2 className="sources__title" id="sources-heading">Источники, проверено {date}</h2>
      <ol className="sources__list">
        {items.map((s) => (
          <li key={s.href}>
            <a href={s.href} target="_blank" rel="noopener">{s.label}</a>
          </li>
        ))}
      </ol>
      {note ? <p className="sources__note">{note}</p> : null}
    </section>
  );
}
