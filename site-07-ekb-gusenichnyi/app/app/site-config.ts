// Единый источник правды по контактам сайта (Волна 12).
// До этого телефон был продублирован строкой в трёх местах layout.tsx (шапка, футер,
// JSON-LD LocalBusiness). Добавление мобильной CTA-панели дало бы четвёртую копию —
// и первый же реальный номер вместо плейсхолдера гарантированно разъехался бы между
// tel:-ссылками. Значения ниже взяты 1:1 из существующей разметки сайта, не выдуманы.
export const PHONE_E164 = "+79686568435";
export const PHONE_DISPLAY = "+7 (968) 656-84-35";
export const PHONE_HREF = `tel:${PHONE_E164}`;

// Волна 35. Общий Cloudflare Worker lead-relay (см. корневой lead-relay/worker.js)
// принимает заявки со всех 9 сайтов сети и пересылает их в Telegram. Домен ниже —
// плейсхолдер до реального `wrangler deploy`; после деплоя заменить одной строкой.
export const LEAD_ENDPOINT = "https://kran-network-leads.kran-network-leads.workers.dev/submit"; // TODO: заменить после wrangler deploy, см. lead-relay/README.md
