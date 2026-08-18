// Волна 35. Общий Cloudflare Worker lead-relay (см. корневой lead-relay/worker.js)
// принимает заявки со всех 9 сайтов сети и пересылает их в Telegram. Домен ниже —
// плейсхолдер до реального `wrangler deploy`; после деплоя заменить одной строкой.
export const LEAD_ENDPOINT = 'https://kran-network-leads.kran-network-leads.workers.dev/submit' // TODO: заменить после wrangler deploy, см. lead-relay/README.md
