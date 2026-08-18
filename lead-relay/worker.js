/**
 * lead-relay — общий обработчик заявок для всех 9 сайтов сети kran-network-v3.
 *
 * Зачем отдельный сервис, а не прямой вызов Telegram из браузера: токен бота
 * нельзя класть в клиентский JS — так его получит любой посетитель через
 * "Просмотр кода страницы" и сможет писать в чат от имени бота или читать
 * входящие. Секреты (TELEGRAM_TOKEN, TELEGRAM_CHAT_ID) живут только здесь,
 * как Worker Secrets (`wrangler secret put`), не в этом файле и не в git.
 *
 * Контракт: POST JSON { site: string, name?: string, phone: string,
 *   district?: string, comment?: string, page?: string }.
 * Ответ: { ok: true } или { ok: false, error: string }.
 *
 * Волна 37 (аудит form-strategy) нашла реальную дыру: honeypot защищает
 * только от бота, который РЕНДЕРИТ HTML-форму и слепо заполняет все поля.
 * Эндпоинт был публичным (CORS '*', без проверки site) — кто угодно, кто
 * просто увидел URL в исходнике страницы, мог слать голый JSON без поля
 * "website" вообще, и honeypot-проверка (`if (body.website)`) на нём даже
 * не срабатывала — `undefined` тривиально её проходит.
 *
 * ЧТО ИСПРАВЛЕНО здесь: (1) CORS сужен до реальных доменов сети + localhost —
 * это закрывает сценарий "чужой сайт встраивает у себя JS, шлющий заявки на
 * наш эндпоинт от лица своих посетителей"; (2) `site` валидируется по белому
 * списку SITE_NAMES, неизвестные значения отклоняются.
 *
 * ЧТО НЕ ИСПРАВЛЕНО (честно, чтобы не создавать ложное ощущение защиты):
 * CORS — браузерный механизм, он не мешает прямому POST curl'ом/скриптом
 * мимо браузера вообще — Origin можно просто не прислать или подделать,
 * сервер всё равно обработает запрос. Единственная реальная защита от ЭТОГО
 * сценария — Cloudflare Turnstile (invisible) или rate-limit по IP, оба
 * требуют отдельной настройки в Cloudflare-аккаунте и здесь НЕ сделаны —
 * см. запись в deploy-plan.md, отдельная задача.
 */

const SITE_NAMES = {
  'site-01': 'Москва — автокраны',
  'site-02': 'МО — манипуляторы',
  'site-03': 'СПб — корпоративный',
  'site-04': 'ЛО — порт',
  'site-05': 'Краснодар — башенные краны',
  'site-06': 'Татарстан — универсал',
  'site-07': 'Екатеринбург — гусеничные краны',
  'site-08': 'ХМАО — нефтегаз',
  'site-09': 'ЯНАО — Север',
};

// Реальные домены сети. Пока задеплоен и подключён только site-01 — остальные
// добавлять сюда по мере покупки/подключения домена, НЕ раньше (иначе это
// просто мёртвые записи, которые ничего не защищают и легко забыть обновить).
const ALLOWED_ORIGINS = new Set([
  'https://moskran-servis.ru',
  'https://www.moskran-servis.ru',
]);

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // localhost/127.0.0.1 на любом порту — для локальной разработки/агентов,
  // проверяющих задеплоенный воркер с dev-сервера во время работы над сетью.
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function corsHeaders(origin) {
  const allowed = isAllowedOrigin(origin);
  return {
    // Раньше: origin || '*' — принимал запрос с ЛЮБОГО источника. Теперь —
    // только из разрешённого списка; для остальных отдаём пустой заголовок,
    // из-за чего браузер сам заблокирует чтение ответа кросс-сайтовым кодом.
    'Access-Control-Allow-Origin': allowed ? origin : 'null',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(origin) },
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method !== 'POST') {
      return json({ ok: false, error: 'method_not_allowed' }, 405, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ ok: false, error: 'bad_json' }, 400, origin);
    }

    // honeypot: скрытое поле формы, которое человек не видит и не заполняет
    if (body.website) {
      return json({ ok: true }, 200, origin); // тихо "принимаем" — не подсказываем боту, что его поймали
    }

    const phone = (body.phone || '').toString().trim();
    if (!phone || phone.replace(/\D/g, '').length < 10) {
      return json({ ok: false, error: 'phone_required' }, 400, origin);
    }

    // Волна 37: site теперь обязан быть одним из реальных 9 сайтов сети —
    // раньше сюда принималась любая строка и шла прямиком в текст сообщения.
    const site = (body.site || '').toString().slice(0, 40);
    if (!SITE_NAMES[site]) {
      return json({ ok: false, error: 'unknown_site' }, 400, origin);
    }
    const siteName = SITE_NAMES[site];
    const name = (body.name || '').toString().trim().slice(0, 200);
    const district = (body.district || '').toString().trim().slice(0, 200);
    const comment = (body.comment || '').toString().trim().slice(0, 1000);
    const page = (body.page || '').toString().trim().slice(0, 300);

    const lines = [
      `🔔 Новая заявка — ${escapeHtml(siteName)} (${escapeHtml(site)})`,
      `Телефон: ${escapeHtml(phone)}`,
    ];
    if (name) lines.push(`Имя/компания: ${escapeHtml(name)}`);
    if (district) lines.push(`Округ/район: ${escapeHtml(district)}`);
    if (comment) lines.push(`Комментарий: ${escapeHtml(comment)}`);
    if (page) lines.push(`Страница: ${escapeHtml(page)}`);

    const tgResp = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: lines.join('\n'),
          parse_mode: 'HTML',
        }),
      }
    );

    if (!tgResp.ok) {
      return json({ ok: false, error: 'telegram_failed' }, 502, origin);
    }

    return json({ ok: true }, 200, origin);
  },
};
