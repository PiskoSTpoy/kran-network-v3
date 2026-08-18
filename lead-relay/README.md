# lead-relay

Общий обработчик заявок для всех 9 сайтов kran-network-v3 → Telegram-бот `@priemzayavokkran_bot`.

## Почему так устроено

Токен бота не может лежать в клиентском JS сайтов (любой посетитель увидит его в
исходном коде и сможет писать в чат от имени бота). Поэтому между формой на сайте
и Telegram стоит этот маленький серверный обработчик (Cloudflare Worker) — токен
хранится только в нём, как secret, а не как обычная переменная в коде.

## Деплой (сделать один раз; я не могу выполнить это за вас — нужен ваш аккаунт)

```bash
npm install -g wrangler
wrangler login
```

В открывшемся браузере — вход/регистрация в Cloudflare (бесплатно, without карты для этого уровня).

```bash
cd lead-relay
wrangler secret put TELEGRAM_TOKEN
# вставить: REDACTED_TG_BOT_TOKEN
wrangler secret put TELEGRAM_CHAT_ID
# вставить: 6171573474
wrangler deploy
```

После `deploy` в терминале появится реальный URL вида
`https://kran-network-leads.<ваш-поддомен>.workers.dev` — его нужно вставить в
константу `LEAD_ENDPOINT` в каждом из 9 сайтов (см. ниже, где искать).

## Где в каждом сайте искать константу для вставки реального URL

| Сайт | Файл |
|---|---|
| site-01 | `app/src/pages/index.astro` — константа `LEAD_ENDPOINT` в `<script>` формы |
| site-02 | `app/app/utils/contacts.ts` — `LEAD_ENDPOINT` |
| site-03 | `app/app/site-data.ts` — `LEAD_ENDPOINT` |
| site-04 | `app/src/_data/*.js` или форма — см. `LEAD_ENDPOINT` |
| site-05 | `app/src/layouts/BaseLayout.astro` или форма — `LEAD_ENDPOINT` |
| site-06 | `app/src/lib/` — `LEAD_ENDPOINT` |
| site-07 | `app/app/site-config.ts` — `LEAD_ENDPOINT` |
| site-08 | `app/app/utils/` — `LEAD_ENDPOINT` |
| site-09 | `app/src/lib/` — `LEAD_ENDPOINT` |

(Точные пути уточнят агенты Волны 35 в своих логах — таблица выше ориентировочная,
до фактической реализации.)

## Пока URL не вставлен

Все формы отправляют на плейсхолдер `https://REPLACE-ME.workers.dev/submit` и при
ошибке сети показывают тот же честный фоллбэк, что был в демо-режиме: «заявка не
отправлена, позвоните напрямую» — то есть ничего не сломается и не будет молча
теряться, пока воркер не задеплоен.
