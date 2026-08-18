import { CRANE_CLASSES, CHECKED_AT, PROMPLOSHCHADKI_TYPES, ROUTES_MAPPED } from "../lib/cranes";

// Волна 19. Честная плашка метрик — регрессия удалила прежний .stat-bar вместе со
// всей hero-секцией (Волна 16). Восстанавливаем в языке технического листа, но с тем
// же правилом, что было записано у .stat-bar изначально: только счёт того, что на
// сайте РЕАЛЬНО есть, ноль выдуманного бизнес-масштаба («1000+ клиентов», «с 2005
// года» и т.п. здесь нет и не будет).
//
// Все четыре числа читаются из общего источника (lib/cranes.ts), а не переписаны
// вручную: диапазон классов — по факту массива CRANE_CLASSES, дата проверки —
// CHECKED_AT (тот же токен, что печатает <Sources /> на каждой странице с нормативом,
// в том числе после исправления приказа №418 → постановления №2060).
//
// Server Component: карточки без состояния, hover — чистый CSS (см. .metrics-plate
// в globals.css), JS сюда не нужен.

const minCapacity = CRANE_CLASSES[0].capacity.match(/\d+/)?.[0] ?? "?";
const maxCapacity = CRANE_CLASSES[CRANE_CLASSES.length - 1].capacity.match(/\d+/)?.[0] ?? "?";

const ITEMS = [
  {
    value: `${minCapacity}–${maxCapacity} т`,
    label: "диапазон грузоподъёмности справочных машин класса",
  },
  {
    value: String(PROMPLOSHCHADKI_TYPES),
    label: "типов промплощадок разобрано в разделе «Промплощадки»",
  },
  {
    value: String(ROUTES_MAPPED),
    label: "маршрута разобраны и показаны схемой в расчёте перевозки",
  },
  {
    value: CHECKED_AT,
    label: "дата проверки норматива перевозки (постановление №2060)",
  },
];

export default function MetricsPlate() {
  return (
    <dl className="metrics-plate" aria-label="Ключевые цифры сайта">
      {ITEMS.map((item) => (
        <div className="metrics-plate__item" key={item.label}>
          <dt className="metrics-plate__value">{item.value}</dt>
          <dd className="metrics-plate__label">{item.label}</dd>
        </div>
      ))}
    </dl>
  );
}
