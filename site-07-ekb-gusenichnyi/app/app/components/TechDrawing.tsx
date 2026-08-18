import { CRANE_CLASSES } from "../lib/cranes";

// Волна 19: визуальный якорь первого экрана — line-art в языке инженерного чертежа
// (спецификационного листа перевозки), а не иллюстрация-настроение. Wave 16 сняла
// прежний hero (иллюстрация трала + работающего крана) вместе со всей hero-секцией;
// эта замена решает другую задачу — не «показать кран», а показать РАЗМЕРЫ, которые
// и есть тема раздела #list ниже: почему собранная машина не едет в сборе.
//
// ЧЕСТНОСТЬ. Числа на выносках — не decorative "26 500 мм из воздуха": они читаются
// из CRANE_CLASSES (справочная машина класса 63 т, ДЭК-631 — тот же ряд данных, что
// в таблице «Масса и габариты» ниже на странице). Если паспортные данные в
// lib/cranes.ts когда-нибудь поправят, чертёж поправится вместе с ними.
//
// Server Component: чистая статика, ни состояния, ни обработчиков. "use client" был
// бы balласт — интерактивность (параллакс/hover) в этой волне живёт в RouteMap.tsx.

const REF = CRANE_CLASSES.find((c) => c.id === "63")!;
const [lenRaw, widRaw, heiRaw] = REF.transportDims.split("×").map((s) => s.trim());
const LEN_LABEL = `${lenRaw} мм`;
const WID_LABEL = widRaw.includes("мм") ? widRaw : `${widRaw} мм`;
const HEI_LABEL = heiRaw.includes("мм") ? heiRaw : `${heiRaw} мм`;

export default function TechDrawing() {
  return (
    <svg
      className="tech-drawing"
      viewBox="0 0 720 300"
      role="img"
      aria-label={`Схема перевозки гусеничного крана на трале: транспортное положение справочной машины ${REF.machine} — длина ${LEN_LABEL}, ширина ${WID_LABEL}, высота ${HEI_LABEL}; рядом — та же машина в рабочем положении`}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* координатная сетка — фон чертежа, не несёт данных */}
      <g className="tech-drawing__grid" aria-hidden="true">
        {Array.from({ length: 13 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="300" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 60} x2="720" y2={i * 60} />
        ))}
      </g>

      {/* --- левая половина: трал в транспортном положении, вид сбоку --- */}
      <g className="tech-drawing__ink">
        {/* дорожное полотно */}
        <line x1="14" y1="248" x2="330" y2="248" strokeWidth="2" />
        {/* тягач */}
        <path d="M20 248 V214 H62 L78 230 V248 Z" strokeWidth="2" fill="none" />
        <circle className="tech-drawing__wheel" cx="34" cy="252" r="10" />
        <circle className="tech-drawing__wheel" cx="66" cy="252" r="10" />
        {/* низкорамная платформа трала */}
        <path d="M78 236 H300 L312 248 H86 Z" strokeWidth="2" fill="none" />
        {Array.from({ length: 5 }).map((_, i) => (
          <circle key={`t${i}`} className="tech-drawing__wheel" cx={110 + i * 38} cy="252" r="10" />
        ))}
        {/* корпус машины на платформе: гусеничная база + противовес, стрела сложена вдоль */}
        <rect x="96" y="190" width="150" height="34" strokeWidth="2" fill="none" />
        <rect x="234" y="176" width="30" height="26" strokeWidth="2" fill="none" />
        <line x1="128" y1="190" x2="300" y2="140" strokeWidth="3" />
        <line x1="128" y1="190" x2="118" y2="182" strokeWidth="2" />
        {/* растяжки крепления груза */}
        <line x1="140" y1="224" x2="118" y2="236" className="tech-drawing__tie" strokeWidth="1.5" />
        <line x1="220" y1="224" x2="240" y2="236" className="tech-drawing__tie" strokeWidth="1.5" />

        {/* выносная линия длины — сверху */}
        <g className="tech-drawing__dim">
          <line x1="20" y1="96" x2="20" y2="236" className="tech-drawing__ext" />
          <line x1="312" y1="96" x2="312" y2="236" className="tech-drawing__ext" />
          <line x1="20" y1="106" x2="312" y2="106" markerStart="url(#tick)" markerEnd="url(#tick)" />
          <text x="166" y="94" textAnchor="middle" className="tech-drawing__label">{LEN_LABEL}</text>
        </g>

        {/* выносная линия высоты — справа от машины */}
        <g className="tech-drawing__dim">
          <line x1="332" y1="140" x2="404" y2="140" className="tech-drawing__ext" />
          <line x1="332" y1="248" x2="404" y2="248" className="tech-drawing__ext" />
          <line x1="394" y1="140" x2="394" y2="248" markerStart="url(#tick)" markerEnd="url(#tick)" />
          <text x="399" y="197" className="tech-drawing__label" transform="rotate(90 399 197)" textAnchor="middle">{HEI_LABEL}</text>
        </g>

        {/* выносная линия ширины — под платформой, вид «в план» условно */}
        <g className="tech-drawing__dim">
          <line x1="86" y1="266" x2="86" y2="280" className="tech-drawing__ext" />
          <line x1="312" y1="266" x2="312" y2="280" className="tech-drawing__ext" />
          <line x1="86" y1="274" x2="312" y2="274" markerStart="url(#tick)" markerEnd="url(#tick)" />
          <text x="199" y="291" textAnchor="middle" className="tech-drawing__label">габарит по ходу {WID_LABEL}</text>
        </g>
      </g>

      {/* разделитель листа */}
      <line x1="444" y1="20" x2="444" y2="280" className="tech-drawing__ext" strokeDasharray="2 6" />

      {/* --- правая половина: та же машина в рабочем положении --- */}
      <g className="tech-drawing__ink">
        <line x1="470" y1="248" x2="700" y2="248" strokeWidth="2" />
        {/* гусеничный ход */}
        <rect x="500" y="234" width="120" height="16" strokeWidth="2" fill="none" />
        <circle className="tech-drawing__wheel" cx="512" cy="250" r="9" />
        <circle className="tech-drawing__wheel" cx="608" cy="250" r="9" />
        {/* поворотная платформа и кабина */}
        <rect x="524" y="204" width="66" height="30" strokeWidth="2" fill="none" />
        <rect x="580" y="214" width="20" height="18" strokeWidth="2" fill="none" />
        {/* противовес */}
        <rect x="514" y="214" width="16" height="20" className="tech-drawing__accentfill" />
        {/* стрела поднята под углом, гусёк условно на конце */}
        <line x1="556" y1="212" x2="676" y2="76" strokeWidth="3" />
        <line x1="676" y1="76" x2="668" y2="112" strokeWidth="2" />
        {/* грузовой канат и крюк с условным грузом */}
        <line x1="668" y1="112" x2="652" y2="182" strokeWidth="1.5" strokeDasharray="1 5" />
        <path d="M646 182 h12 l-4 10 h-4 z" strokeWidth="1.5" fill="none" />
        <rect x="636" y="196" width="30" height="20" strokeWidth="2" fill="none" />

        <text x="585" y="188" textAnchor="middle" className="tech-drawing__tag">{REF.machine}</text>
      </g>

      <defs>
        <marker id="tick" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M5 0 V10" className="tech-drawing__tickmark" strokeWidth="1.5" />
        </marker>
      </defs>
    </svg>
  );
}
