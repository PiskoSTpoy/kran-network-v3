import type { NextConfig } from "next";

// ── Волна 14 (дедупликация) ─────────────────────────────────────────────────────
// Три страницы раздела /documents/ были типовым каркасом без собственного содержания:
// общефедеральные темы «договор аренды», «акт выполненных работ» и «комплект документов
// на технику и оператора». Спецразрешение на тяжеловесную перевозку — другая тема,
// она живёт в разделе /perevozka/ и в блоге. Страницы удалены.
//
// ── Волна 17 (топология) ────────────────────────────────────────────────────────
// Прежде эти три URL уходили постоянным редиректом на чужой домен. Убрано: 301 с
// домена A на домен B — это техническое заявление «один владелец», и восемь доменов,
// заявляющих это в адрес одного, описывают себя как единый проект. Переносить было
// нечего (домены не опубликованы, веса на старых URL нет), поэтому адресатом стал
// собственный раздел /documents/ — он переписан под то, чем сайт реально отличается:
// дороги, статусы и согласования при заезде гусеничной машины на Урале.
//
// ── Волна 16 (структурное расхождение) ──────────────────────────────────────────
// Сайт перестроен с оси «услуги + города» на ось «конфигурация машины + перевозка +
// тип промплощадки». Удалённые URL отданы своим смысловым преемникам:
//   /uslugi/gusenichnyy-kran-100-tonn/ → /konfiguracii/   (сборка машины)
//   /uslugi/dostavka-na-trale/         → /perevozka/      (раздел вместо подстраницы)
//   /geo/nizhniy-tagil/                → /promploshchadki/domennyy-peredel/
//   /geo/pervouralsk/                  → /promploshchadki/trubnyy-zavod/
//   /geo/kamensk-uralskiy/             → /promploshchadki/prokatnoe-proizvodstvo/
//   /geo/ekaterinburg-promzona/        → /promploshchadki/stesnennyy-podezd/
//   /keysy/ и четыре разбора           → соответствующие страницы /promploshchadki/
// Внутренние редиректы даны БЕЗ абсолютного домена: так они переживут смену домена
// и не превратятся в кросс-доменный хоп.
//
// Указан именно statusCode: 301, а не permanent: true — permanent отдаёт 308,
// а для «страница переехала навсегда» каноничным и однозначно понимаемым остаётся 301.
//
// Каждый URL заведён в двух формах, со слешем и без, намеренно. С включённым
// trailingSlash: true (см. ниже) рабочей становится форма СО слешем — та самая,
// которой пользуются старые ссылки и карта сайта, и склейка проходит за один хоп.
// Форма без слеша оставлена как страховка: по ней тоже приходят, и нормализация
// Next доводит её до правила без потери адресата.

/** Пара правил на один источник: со слешем и без. */
function pair(source: string, destination: string) {
  return [
    { source, destination, statusCode: 301 as const },
    { source: `${source}/`, destination, statusCode: 301 as const },
  ];
}

const nextConfig: NextConfig = {
  // Волна 16. Раньше сайт жил на значении по умолчанию (false), и это стоило
  // редиректа на КАЖДОМ внутреннем переходе: все ссылки, карта сайта и хлебные
  // крошки написаны со слешем, а Next нормализовал их в вариант без слеша через
  // 308. То есть любой клик по меню — лишний хоп, и любой URL сайта существовал
  // в индексе в двух формах. Со значением true канонической становится та форма,
  // которая реально стоит в ссылках и в sitemap.xml, а 301-редиректы на новые
  // разделы отрабатывают за один хоп: правило со слешем совпадает сразу.
  trailingSlash: true,
  async redirects() {
    return [
      // Волна 14 + 17 — удалённые документные страницы уходят в свой раздел документов
      ...pair("/documents/dogovor-arendy-krana", "/documents/"),
      ...pair("/documents/akt-vypolnennyh-rabot", "/documents/"),
      ...pair("/documents/dokumenty-na-tehniku-i-operatora", "/documents/"),

      // Волна 16 — ось «услуги» заменена осью «конфигурация» и разделом «перевозка»
      ...pair("/uslugi/gusenichnyy-kran-100-tonn", "/konfiguracii/"),
      ...pair("/uslugi/dostavka-na-trale", "/perevozka/"),

      // Волна 16 — география по административным единицам заменена типами площадок
      ...pair("/geo/nizhniy-tagil", "/promploshchadki/domennyy-peredel/"),
      ...pair("/geo/pervouralsk", "/promploshchadki/trubnyy-zavod/"),
      ...pair("/geo/kamensk-uralskiy", "/promploshchadki/prokatnoe-proizvodstvo/"),
      ...pair("/geo/ekaterinburg-promzona", "/promploshchadki/stesnennyy-podezd/"),

      // Волна 16 — разборы задач слиты с типами площадок, чтобы не конкурировать
      // с самими собой: «пример задачи на трубном заводе» и «трубный завод как тип
      // площадки» отвечали на один и тот же запрос двумя страницами.
      ...pair("/keysy", "/promploshchadki/"),
      ...pair("/keysy/remont-domennogo-oborudovaniya", "/promploshchadki/domennyy-peredel/"),
      ...pair("/keysy/montazh-na-trubnom-zavode", "/promploshchadki/trubnyy-zavod/"),
      ...pair("/keysy/pogruzka-aviacionnogo-alyuminiya", "/promploshchadki/prokatnoe-proizvodstvo/"),
      ...pair("/keysy/perevozka-so-specrazresheniem", "/perevozka/"),
    ];
  },
};

export default nextConfig;
