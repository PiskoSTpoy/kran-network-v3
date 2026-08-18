"use client";

import { useState } from "react";
import { LEAD_ENDPOINT, PHONE_DISPLAY } from "../site-config";

// Волна 12: результат отправки больше не уходит в alert(). Нативный alert блокирует
// вкладку, не стилизуется и на телефоне выглядит как системная ошибка; для скринридера
// это резкое прерывание. Вместо него — обычный блок с role="status" (вежливая live-region
// по WCAG 4.1.3): текст и объявляется, и остаётся на экране, и не мешает работать дальше.
//
// Волна 35: демо-режим (просто setSent(true) без сети) заменён на реальную отправку в
// lead-relay (см. корневой lead-relay/worker.js) — общий Cloudflare Worker для всех 9
// сайтов сети, который прячет токен Telegram-бота от клиентского JS и пересылает заявку
// в чат. Пока wrangler deploy не выполнен, LEAD_ENDPOINT (site-config.ts) указывает на
// плейсхолдер https://kran-network-leads.kran-network-leads.workers.dev/submit — запрос уйдёт, ответит ошибкой сети
// или 404, и форма честно покажет статус "не отправлена, позвоните" вместо того чтобы
// молча притвориться успехом (как было бы с прежним demo-alert).
type Status = "idle" | "sending" | "sent" | "error";

export default function OrderForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    // honeypot: боты обычно заполняют все поля формы, включая скрытые от человека.
    // Само поле не показываем и не блокируем здесь — это делает сервер (lead-relay),
    // чтобы не подсказывать боту логику проверки через клиентский JS.
    const website = (data.get("website") || "").toString();

    setStatus("sending");
    try {
      const res = await fetch(LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: "site-07",
          name: (data.get("name") || "").toString().trim(),
          phone: (data.get("phone") || "").toString().trim(),
          comment: (data.get("object") || "").toString().trim(),
          page: window.location.pathname,
          website,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json && json.ok) {
        setStatus("sent");
      } else {
        setStatus("error");
      }
    } catch {
      // сеть недоступна, воркер не задеплоен (плейсхолдер-домен) или упал —
      // в любом случае не притворяемся успехом, честно отправляем звонить.
      setStatus("error");
    }
  }

  return (
    <form className="order-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="order-name">Ваше имя / компания</label>
      <input
        id="order-name"
        type="text"
        name="name"
        placeholder="Ваше имя / компания"
        autoComplete="name"
        disabled={status === "sending"}
      />
      <label className="sr-only" htmlFor="order-phone">Телефон, обязательное поле</label>
      <input
        id="order-phone"
        type="tel"
        name="phone"
        placeholder="Телефон *"
        autoComplete="tel"
        required
        disabled={status === "sending"}
      />
      <label className="sr-only" htmlFor="order-object">Объект / комбинат</label>
      {/* объект — не персональные данные пользователя, autocomplete здесь был бы вредным
          (браузер подставлял бы адрес или организацию не по адресу) */}
      <input
        id="order-object"
        type="text"
        name="object"
        placeholder="Объект / комбинат"
        disabled={status === "sending"}
      />

      {/* honeypot: реальному посетителю не виден и не доступен фокусом/скринридером
          (в отличие от .sr-only выше — там нужна доступность, здесь наоборот), но
          остаётся в DOM и в FormData, чтобы боты, заполняющие все поля скриптом,
          в него попались. tabIndex=-1 — не поймать фокус табом; aria-hidden — не
          зачитать скринридером; autoComplete=off — не подставит браузер. */}
      <div className="order-form__hp" aria-hidden="true">
        <label htmlFor="order-website">Website</label>
        <input
          id="order-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <p className="order-form__hint">* — обязательное поле</p>
      <button className="btn" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Отправляем…" : "Отправить заявку →"}
      </button>
      <div className="order-form__status" role="status">
        {status === "sent" && "Заявка отправлена, мы перезвоним."}
        {status === "error" &&
          `Заявка не отправлена — позвоните нам по телефону: ${PHONE_DISPLAY}.`}
      </div>
      <style jsx>{`
        .order-form { display: grid; gap: 12px; max-width: 420px; }
        /* граница поля ввода — единственный признак контрола (заливка --surface почти
           неотличима от фона страницы), поэтому она обязана давать 3:1 по WCAG 1.4.11:
           на --line было 1.39:1, на --line-strong — 3.66:1 */
        .order-form input { background: var(--surface); border: 1px solid var(--line-strong); color: var(--ink); padding: 12px 14px; font-family: inherit; }
        .order-form input:hover { border-color: var(--muted); }
        .order-form input:disabled { opacity: .6; }
        .order-form__hint { color: var(--muted); font-size: .78rem; margin: -4px 0 0; }
        .order-form__hp { position: absolute; width: 1px; height: 1px; overflow: hidden; left: -9999px; top: -9999px; }
        .order-form button:disabled { opacity: .7; cursor: not-allowed; }
        .order-form__status:not(:empty) {
          font-size: .85rem;
          background: var(--surface);
          border-left: 3px solid var(--accent);
          padding: 12px 14px;
          color: var(--ink);
        }
      `}</style>
    </form>
  );
}
