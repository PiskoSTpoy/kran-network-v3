import { SOURCES, CHECKED_AT, type SourceKey } from "../lib/cranes";

// Волна 16. Блок «Источники, проверено …» одним компонентом.
//
// До этой волны сноска стояла на четырёх страницах из восемнадцати и была свёрстана
// каждый раз заново — то есть при следующей проверке фактуры дату пришлось бы править
// в четырёх местах и в четырёх же вспоминать, где она вообще есть. Теперь дата живёт
// в lib/cranes.ts (CHECKED_AT), а страница перечисляет только ключи источников.
//
// Server Component: это статический текст, клиентского JS ему не нужно.

export default function Sources({ keys, extra }: { keys: SourceKey[]; extra?: React.ReactNode }) {
  return (
    <p className="sources" role="note">
      <span className="sources__label">Источники, проверено {CHECKED_AT}:</span>{" "}
      {keys.map((k, i) => (
        <span key={k}>
          {i > 0 ? "; " : ""}
          <a href={SOURCES[k].url} target="_blank" rel="noopener">
            {SOURCES[k].label}
          </a>
        </span>
      ))}
      {extra ? <>; {extra}</> : null}.
    </p>
  );
}
