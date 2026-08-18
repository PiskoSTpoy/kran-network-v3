// Единственный источник телефона сайта. Раньше он был константой внутри
// layouts/default.vue, и любому другому компоненту (форма заявки, CTA-панель)
// пришлось бы дублировать строку с риском разъехаться.
// Значение НЕ выдумано — это тот же номер, что уже стоял в шапке, футере и в
// schema.org LocalBusiness этого сайта.
export const SITE_BRAND = 'МАНИП-МО'
export const SITE_PHONE = '+7 (907) 031-17-37'
export const SITE_TEL_HREF = `tel:${SITE_PHONE.replace(/[^\d+]/g, '')}`

// Волна 35. Общий Cloudflare Worker lead-relay (см. корневой lead-relay/worker.js)
// принимает заявки со всех 9 сайтов сети и пересылает их в Telegram. Домен ниже —
// плейсхолдер до реального `wrangler deploy`; после деплоя заменить одной строкой.
export const LEAD_ENDPOINT = 'https://kran-network-leads.kran-network-leads.workers.dev/submit' // TODO: заменить после wrangler deploy, см. lead-relay/README.md
