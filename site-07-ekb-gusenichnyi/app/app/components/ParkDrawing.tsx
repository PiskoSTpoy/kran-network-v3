import { CRANE_CLASSES } from "../lib/cranes";

// Волна 23. Тот же визуальный словарь, что TechDrawing.tsx (волна 19) — инженерный
// чертёж транспортного положения, а не иллюстрация-настроение. TechDrawing.tsx
// намеренно не трогается: он жёстко привязан к классу 63 т для главной страницы,
// и его переиспользование "как есть" на странице МКГС-100 показывало бы чужие
// габариты под чужим именем. Этот компонент — тот же набор классов
// .tech-drawing__* (см. globals.css, волна 19), но параметризован id класса из
// CRANE_CLASSES, поэтому карточки парка честно показывают СВОЮ машину.
//
// ЧЕСТНОСТЬ. Цифры на выносках читаются из transportDims конкретного класса —
// ничего не подгоняется на глаз под картинку. Для класса без сборной транспортной
// схемы (250 т — "машина не перевозится в сборе") компонент рендерит null: рисовать
// нечего, и притворяться, что есть, не будем.
//
// Server Component: чистая статика, как и TechDrawing.tsx.

export default function ParkDrawing({ classId }: { classId: string }) {
  const cls = CRANE_CLASSES.find((c) => c.id === classId);
  if (!cls || cls.transportWidthM === 0) return null;

  const [lenRaw, widRaw, heiRaw] = cls.transportDims.split("×").map((s) => s.trim());
  const LEN_LABEL = `${lenRaw} мм`;
  const WID_LABEL = widRaw.includes("мм") ? widRaw : `${widRaw} мм`;
  const HEI_LABEL = heiRaw.includes("мм") ? heiRaw : `${heiRaw} мм`;

  return (
    <svg
      className="tech-drawing"
      viewBox="0 0 420 300"
      role="img"
      aria-label={`Транспортное положение справочной машины ${cls.machine}: длина ${LEN_LABEL}, ширина ${WID_LABEL}, высота ${HEI_LABEL}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="tech-drawing__grid" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 60} y1="0" x2={i * 60} y2="300" />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 60} x2="420" y2={i * 60} />
        ))}
      </g>

      <g className="tech-drawing__ink">
        {/* дорожное полотно и тягач */}
        <line x1="14" y1="248" x2="330" y2="248" strokeWidth="2" />
        <path d="M20 248 V214 H62 L78 230 V248 Z" strokeWidth="2" fill="none" />
        <circle className="tech-drawing__wheel" cx="34" cy="252" r="10" />
        <circle className="tech-drawing__wheel" cx="66" cy="252" r="10" />
        {/* низкорамная платформа трала */}
        <path d="M78 236 H300 L312 248 H86 Z" strokeWidth="2" fill="none" />
        {Array.from({ length: 5 }).map((_, i) => (
          <circle key={`t${i}`} className="tech-drawing__wheel" cx={110 + i * 38} cy="252" r="10" />
        ))}
        {/* корпус машины: гусеничная база + противовес, стрела сложена вдоль платформы */}
        <rect x="96" y="190" width="150" height="34" strokeWidth="2" fill="none" />
        <rect x="234" y="176" width="30" height="26" strokeWidth="2" fill="none" />
        <line x1="128" y1="190" x2="300" y2="140" strokeWidth="3" />
        <line x1="128" y1="190" x2="118" y2="182" strokeWidth="2" />
        <line x1="140" y1="224" x2="118" y2="236" className="tech-drawing__tie" strokeWidth="1.5" />
        <line x1="220" y1="224" x2="240" y2="236" className="tech-drawing__tie" strokeWidth="1.5" />

        <g className="tech-drawing__dim">
          <line x1="20" y1="96" x2="20" y2="236" className="tech-drawing__ext" />
          <line x1="312" y1="96" x2="312" y2="236" className="tech-drawing__ext" />
          <line x1="20" y1="106" x2="312" y2="106" markerStart="url(#park-tick)" markerEnd="url(#park-tick)" />
          <text x="166" y="94" textAnchor="middle" className="tech-drawing__label">{LEN_LABEL}</text>
        </g>

        <g className="tech-drawing__dim">
          <line x1="332" y1="140" x2="394" y2="140" className="tech-drawing__ext" />
          <line x1="332" y1="248" x2="394" y2="248" className="tech-drawing__ext" />
          <line x1="384" y1="140" x2="384" y2="248" markerStart="url(#park-tick)" markerEnd="url(#park-tick)" />
          <text x="389" y="197" className="tech-drawing__label" transform="rotate(90 389 197)" textAnchor="middle">{HEI_LABEL}</text>
        </g>

        <g className="tech-drawing__dim">
          <line x1="86" y1="266" x2="86" y2="280" className="tech-drawing__ext" />
          <line x1="312" y1="266" x2="312" y2="280" className="tech-drawing__ext" />
          <line x1="86" y1="274" x2="312" y2="274" markerStart="url(#park-tick)" markerEnd="url(#park-tick)" />
          <text x="199" y="291" textAnchor="middle" className="tech-drawing__label">габарит по ходу {WID_LABEL}</text>
        </g>

        <text x="186" y="180" textAnchor="middle" className="tech-drawing__tag">{cls.machine} — на трале</text>
      </g>

      <defs>
        <marker id="park-tick" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M5 0 V10" className="tech-drawing__tickmark" strokeWidth="1.5" />
        </marker>
      </defs>
    </svg>
  );
}
