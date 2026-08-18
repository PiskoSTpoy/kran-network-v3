// Волна 28: третья иллюстрация «Парка техники» — XCMG XGC130.
//
// ЗАЧЕМ ОТДЕЛЬНЫЙ КОМПОНЕНТ. ParkDrawing.tsx (волна 23) параметризован id класса из
// CRANE_CLASSES — но XGC130 туда намеренно не входит (см. комментарий в
// park/xgc130/page.tsx, волна 24): у него нет тарифной ставки калькулятора, и
// заводить константу ради одной иллюстрации значило бы либо тащить машину в
// CRANE_CLASSES без места в тарифах, либо чинить ParkDrawing под опциональные поля.
// Ни то ни другое не нужно: у страницы XGC130 уже есть все нужные цифры прямо в
// прозе, и этот компонент их просто перерисовывает, как TechDrawing.tsx (волна 19) и
// ParkDrawing.tsx (волна 23) делают для своих машин. TechDrawing.tsx при этом не
// трогается — он жёстко привязан к классу 63 т для главной страницы.
//
// ПОЧЕМУ ДВЕ ПАНЕЛИ, А НЕ ОДНА, КАК В ParkDrawing. У ДЭК-631 и МКГС-100 transportDims
// — это габариты СОБРАННОЙ машины на трале целиком (то, что рисует ParkDrawing). У
// XGC130 такой цифры нет: страница честно даёт габариты и массу только САМОЙ ТЯЖЁЛОЙ
// ТРАНСПОРТНОЙ ЧАСТИ (35,7 т; ~11,0×3,0–3,4×3,3 м) — рисовать это как «машина в сборе
// на трале» было бы нечестно, машина в таком виде не едет. Поэтому левая панель — не
// машина, а массивная плита (самая тяжёлая часть колонны) на трале. Правая панель —
// рабочее положение с гидравлическим телескопом стрелы: ключевое отличие XGC130 от
// болтовой сборки ДЭК-631/МКГС-100, разобранное в тексте страницы («Чем это
// отличается от МКГС-100»). Тот же словарь классов .tech-drawing__*, что у
// TechDrawing.tsx и ParkDrawing.tsx (см. globals.css).
//
// ЧЕСТНОСТЬ. Все подписи ниже — цифры из прозы park/xgc130/page.tsx (те же
// источники: SOURCES.xgc130 / SOURCES.xgc130b), а не выдумка под картинку: масса
// тяжелейшей части и её габариты, диапазон стрелы 16–76 м, диапазон гуська 13–31 м,
// грузоподъёмность 130 т. Единицы — метры, как в исходном тексте (не мм, в отличие
// от transportDims в lib/cranes.ts).
//
// Server Component: чистая статика, как TechDrawing.tsx и ParkDrawing.tsx.

const XGC_LEN = "11,0 м";
const XGC_WID = "3,0–3,4 м";
const XGC_HEI = "3,3 м";
const XGC_MASS = "35,7 т";
const XGC_BOOM = "16–76 м";
const XGC_JIB = "13–31 м";
const XGC_CAP = "130 т";

export default function XgcDrawing() {
  return (
    <svg
      className="tech-drawing"
      viewBox="0 0 720 300"
      role="img"
      aria-label={`Схема XCMG XGC130: слева — тяжелейшая часть транспортной колонны (${XGC_MASS}, габариты ${XGC_LEN} × ${XGC_WID} × ${XGC_HEI} на трале), справа — та же машина в рабочем положении с гидравлической телескопической стрелой ${XGC_BOOM} и гуськом ${XGC_JIB}, грузоподъёмность ${XGC_CAP}`}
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

      {/* --- левая половина: тяжелейшая транспортная часть на трале --- */}
      <g className="tech-drawing__ink">
        <line x1="14" y1="248" x2="330" y2="248" strokeWidth="2" />
        <path d="M20 248 V214 H62 L78 230 V248 Z" strokeWidth="2" fill="none" />
        <circle className="tech-drawing__wheel" cx="34" cy="252" r="10" />
        <circle className="tech-drawing__wheel" cx="66" cy="252" r="10" />
        <path d="M78 236 H300 L312 248 H86 Z" strokeWidth="2" fill="none" />
        {Array.from({ length: 5 }).map((_, i) => (
          <circle key={`t${i}`} className="tech-drawing__wheel" cx={110 + i * 38} cy="252" r="10" />
        ))}

        {/* массивная плита — не вся машина в сборе, а её самая тяжёлая транспортная часть */}
        <rect x="108" y="188" width="176" height="42" strokeWidth="3" fill="none" />
        <line x1="108" y1="209" x2="284" y2="209" strokeWidth="1.5" />
        <line x1="150" y1="188" x2="150" y2="230" strokeWidth="1.5" />
        <line x1="242" y1="188" x2="242" y2="230" strokeWidth="1.5" />
        <line x1="130" y1="230" x2="118" y2="240" className="tech-drawing__tie" strokeWidth="1.5" />
        <line x1="262" y1="230" x2="272" y2="240" className="tech-drawing__tie" strokeWidth="1.5" />

        <text x="196" y="52" textAnchor="middle" className="tech-drawing__tag">
          XGC130 — тяжелейшая часть, {XGC_MASS}
        </text>

        {/* выносная линия длины — сверху */}
        <g className="tech-drawing__dim">
          <line x1="108" y1="96" x2="108" y2="236" className="tech-drawing__ext" />
          <line x1="284" y1="96" x2="284" y2="236" className="tech-drawing__ext" />
          <line x1="108" y1="106" x2="284" y2="106" markerStart="url(#xgc-tick)" markerEnd="url(#xgc-tick)" />
          <text x="196" y="94" textAnchor="middle" className="tech-drawing__label">{XGC_LEN}</text>
        </g>

        {/* выносная линия высоты — справа от плиты */}
        <g className="tech-drawing__dim">
          <line x1="300" y1="188" x2="364" y2="188" className="tech-drawing__ext" />
          <line x1="300" y1="230" x2="364" y2="230" className="tech-drawing__ext" />
          <line x1="354" y1="188" x2="354" y2="230" markerStart="url(#xgc-tick)" markerEnd="url(#xgc-tick)" />
          <text x="362" y="213" className="tech-drawing__label">{XGC_HEI}</text>
        </g>

        {/* выносная линия ширины — под трейлером */}
        <g className="tech-drawing__dim">
          <line x1="108" y1="266" x2="108" y2="280" className="tech-drawing__ext" />
          <line x1="284" y1="266" x2="284" y2="280" className="tech-drawing__ext" />
          <line x1="108" y1="274" x2="284" y2="274" markerStart="url(#xgc-tick)" markerEnd="url(#xgc-tick)" />
          <text x="196" y="291" textAnchor="middle" className="tech-drawing__label">габарит по ходу {XGC_WID}</text>
        </g>
      </g>

      {/* разделитель листа */}
      <line x1="444" y1="20" x2="444" y2="280" className="tech-drawing__ext" strokeDasharray="2 6" />

      {/* --- правая половина: та же машина в рабочем положении, стрела на гидротелескопе --- */}
      <g className="tech-drawing__ink">
        <line x1="470" y1="248" x2="700" y2="248" strokeWidth="2" />
        <rect x="500" y="234" width="120" height="16" strokeWidth="2" fill="none" />
        <circle className="tech-drawing__wheel" cx="512" cy="250" r="9" />
        <circle className="tech-drawing__wheel" cx="608" cy="250" r="9" />
        <rect x="524" y="204" width="66" height="30" strokeWidth="2" fill="none" />
        <rect x="580" y="214" width="20" height="18" strokeWidth="2" fill="none" />
        <rect x="514" y="214" width="16" height="20" className="tech-drawing__accentfill" />

        {/* стрела — гидравлический телескоп: засечки поперёк линии стрелы вместо
            вставных секций болтовой сборки ДЭК-631/МКГС-100 */}
        <line x1="556" y1="212" x2="664" y2="78" strokeWidth="3.5" />
        <line x1="583.7" y1="168.0" x2="593.1" y2="175.6" className="tech-drawing__tickmark" strokeWidth="1.5" />
        <line x1="610.7" y1="134.5" x2="620.1" y2="142.1" className="tech-drawing__tickmark" strokeWidth="1.5" />
        <line x1="637.7" y1="101.0" x2="647.1" y2="108.6" className="tech-drawing__tickmark" strokeWidth="1.5" />

        {/* гусёк под фиксированным углом — не вставка, а короткое продолжение стрелы */}
        <line x1="664" y1="78" x2="696" y2="63" strokeWidth="2" />

        {/* грузовой канат и крюк с условным грузом */}
        <line x1="696" y1="63" x2="684" y2="138" strokeWidth="1.5" strokeDasharray="1 5" />
        <path d="M678 138 h12 l-4 10 h-4 z" strokeWidth="1.5" fill="none" />
        <rect x="668" y="152" width="30" height="20" strokeWidth="2" fill="none" />

        <text x="557" y="194" textAnchor="middle" className="tech-drawing__tag">XGC130 · {XGC_CAP}</text>

        {/* выноска стрелы */}
        <line x1="599" y1="158" x2="578" y2="128" className="tech-drawing__ext" />
        <text x="580" y="122" textAnchor="end" className="tech-drawing__label">стрела {XGC_BOOM}</text>

        {/* выноска гуська */}
        <line x1="680" y1="70" x2="650" y2="45" className="tech-drawing__ext" />
        <text x="648" y="40" textAnchor="end" className="tech-drawing__label">гусёк {XGC_JIB}</text>
      </g>

      <defs>
        <marker id="xgc-tick" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <path d="M5 0 V10" className="tech-drawing__tickmark" strokeWidth="1.5" />
        </marker>
      </defs>
    </svg>
  );
}
