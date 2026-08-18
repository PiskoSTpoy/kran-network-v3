"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CRANE_CLASSES,
  SOURCES,
  LIMITS,
  SHEET_CONFIGS,
  SHEET_ROUTES,
  escortFor,
  limitFlags,
  rigFor,
  shiftPrice,
} from "../lib/cranes";

// Волна 16. На месте ценового визарда — конфигуратор ПЕРЕВОЗКИ.
//
// Что изменилось по существу, а не по вёрстке. Прежний калькулятор был воронкой из трёх
// шагов, которая на выходе давала одну цифру — стоимость смены. Для тяжёлого гусеничного
// крана это неверный главный вопрос: цену часа заказчик узнаёт за минуту, а сорванной
// оказывается дата — потому что кран едет разобранным на нескольких тралах, часть мест
// выходит за пороги, и срок разрешения складывается из чужих согласований. Поэтому
// инструмент отвечает на вопрос «когда машина физически может быть на площадке и что для
// этого нужно», а деньги показывает последней строкой листа.
//
// Устройство тоже другое, намеренно. Ни шагов, ни прогресс-бара: все три переключателя
// видны сразу, лист пересчитывается на месте — это справочная панель, а не воронка.
// Классы .calc__progress / .calc__step / .calc__options из прежнего визарда не
// переиспользуются: у компонента свой словарь .spec__*.
//
// ЧЕСТНОСТЬ. Все паспортные значения приходят из lib/cranes.ts со ссылками на каталоги.
// Ничего не досчитывается «по формуле»: там, где опубликованных данных нет (класс
// 250–280 т), лист прямо пишет, что цифра берётся из паспорта машины.


export default function SpecSheet() {
  const [clsId, setClsId] = useState("100");
  const [cfgId, setCfgId] = useState<string>("boom");
  const [routeId, setRouteId] = useState<string>("regional");

  // Вся арифметика листа живёт в lib/cranes.ts и покрыта прогоном по всем
  // 27 сочетаниям переключателей — компонент только раскладывает результат.
  const cls = CRANE_CLASSES.find((c) => c.id === clsId)!;
  const cfg = SHEET_CONFIGS.find((c) => c.id === cfgId)!;
  const route = SHEET_ROUTES.find((r) => r.id === routeId)!;
  const rig = rigFor(cls, cfgId);
  const flags = limitFlags(cls);
  const shift = shiftPrice(cls);

  return (
    <section className="spec" id="raschet" aria-labelledby="spec-title">
      <h2 className="spec__title" id="spec-title">
        Лист перевозки
      </h2>
      <p className="spec__lead">
        Три переключателя — и лист пересчитывается. Стоимость смены стоит последней строкой
        намеренно: у тяжёлого гусеничного крана дату выезда определяет не она.
      </p>

      <div className="spec__controls">
        <fieldset className="spec__group">
          <legend className="spec__legend">Класс машины</legend>
          {CRANE_CLASSES.map((c) => (
            <label key={c.id} className={"spec__pill" + (clsId === c.id ? " is-on" : "")}>
              <input
                type="radio"
                name="spec-class"
                value={c.id}
                checked={clsId === c.id}
                onChange={() => setClsId(c.id)}
              />
              <span className="spec__pill-main">{c.priceLabel}</span>
              <span className="spec__pill-sub">{c.machine}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="spec__group">
          <legend className="spec__legend">Конфигурация сборки</legend>
          {SHEET_CONFIGS.map((c) => (
            <label key={c.id} className={"spec__pill" + (cfgId === c.id ? " is-on" : "")}>
              <input
                type="radio"
                name="spec-config"
                value={c.id}
                checked={cfgId === c.id}
                onChange={() => setCfgId(c.id)}
              />
              <span className="spec__pill-main">{c.label}</span>
              <span className="spec__pill-sub">{c.hint}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="spec__group">
          <legend className="spec__legend">Чьи дороги на маршруте</legend>
          {SHEET_ROUTES.map((r) => (
            <label key={r.id} className={"spec__pill" + (routeId === r.id ? " is-on" : "")}>
              <input
                type="radio"
                name="spec-route"
                value={r.id}
                checked={routeId === r.id}
                onChange={() => setRouteId(r.id)}
              />
              <span className="spec__pill-main">{r.label}</span>
            </label>
          ))}
        </fieldset>
      </div>

      {/* aria-live: пользователь клавиатуры меняет переключатель и слышит, что
          изменилось в листе, а не молча остаётся в группе радиокнопок */}
      <dl className="spec__sheet" aria-live="polite">
        <div className="spec__row">
          <dt>Справочная машина класса</dt>
          <dd>
            <a href={SOURCES[cls.machineSource].url} target="_blank" rel="noopener">
              {cls.machine}
            </a>{" "}
            — грузоподъёмность {cls.capacity}
          </dd>
        </div>
        <div className="spec__row">
          <dt>Стреловое оборудование в этой сборке</dt>
          <dd>{rig}</dd>
        </div>
        <div className="spec__row">
          <dt>Вылет и высота подъёма</dt>
          <dd>
            {cls.reach}; крюк — {cls.hookHeight}. Промежуточные значения берутся из паспортной
            грузовысотной характеристики машины, а не из грузового момента {cls.moment}: он задаёт
            только предельную точку.
          </dd>
        </div>
        <div className="spec__row">
          <dt>Габариты собранной машины</dt>
          <dd>
            {cls.transportDims}
            {flags.length > 0 ? (
              <>
                {" — "}
                <span className="spec__flag">за порогами: {flags.join("; ")}</span>
              </>
            ) : null}
          </dd>
        </div>
        <div className="spec__row">
          <dt>Транспортных мест при разборке</dt>
          <dd>
            {cls.places}. {cfg.extraPlaces} Самое тяжёлое место — {cls.heaviest}.
          </dd>
        </div>
        <div className="spec__row">
          <dt>Спецразрешение</dt>
          <dd>
            {flags.length > 0
              ? "Требуется. Каждое место колонны проверяется отдельно, но собранная машина выходит за пороги сразу по нескольким признакам — поэтому её и не возят в сборе."
              : "Определяется после раскладки на места: пороги проверяются по каждому месту колонны, а не по машине целиком."}{" "}
            Пороги — масса от {(LIMITS.massKg / 1000).toLocaleString("ru-RU")} т с транспортом, длина{" "}
            {LIMITS.lengthM}, высота свыше {LIMITS.heightM} м (постановление Правительства РФ №2060 —
            приказ Минтранса №418, ранее задававший эти пороги, утратил силу с 01.03.2024).
          </dd>
        </div>
        <div className="spec__row">
          <dt>Автомобили прикрытия</dt>
          <dd>
            {escortFor(cls.transportWidthM)} — по пункту 11 Требований приказа Минтранса №361,
            действующих с 1 сентября 2024 года.
          </dd>
        </div>
        <div className="spec__row">
          <dt>Срок оформления разрешения</dt>
          <dd>
            {route.term}. {route.note}
          </dd>
        </div>
        <div className="spec__row">
          <dt>Сборка на объекте</dt>
          <dd>
            {cls.assembly}. {cls.helperCrane}.
          </dd>
        </div>
        {cls.unknown ? (
          <div className="spec__row">
            <dt>Чего мы не знаем</dt>
            <dd className="spec__honest">{cls.unknown}.</dd>
          </div>
        ) : null}
        <div className="spec__row spec__row--money">
          <dt>Работа крана, ориентир</dt>
          <dd>
            <b>от {shift.toLocaleString("ru-RU")} ₽ за смену</b>
            <span className="spec__money-note">
              ставка от {cls.rate.toLocaleString("ru-RU")} ₽/час × 8 часов смены. Это цена работы
              машины на площадке. Перевозка, разрешение и сборка в неё не входят и считаются
              отдельно — по строкам выше.
            </span>
          </dd>
        </div>
      </dl>

      <div className="spec__actions">
        {/* next/link, а не голый <a>: цели — реальные страницы приложения, и правило
            @next/next/no-html-link-for-pages требует клиентского перехода */}
        <Link className="btn" href="/#zayavka">
          Проверить мою перевозку →
        </Link>
        <Link className="spec__link" href="/perevozka/">
          Как считается колонна целиком
        </Link>
      </div>

      <style jsx>{`
        .spec { background: var(--surface); border: 1px solid var(--line); border-top: 4px solid var(--accent); padding: clamp(20px, 3vw, 32px); }
        .spec__title { font-family: var(--display); font-size: clamp(1.2rem, 2.4vw, 1.5rem); margin: 0; }
        .spec__lead { margin-top: 10px; color: var(--muted); font-size: .88rem; max-width: 68ch; }
        .spec__controls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 22px; }
        .spec__group { border: 0; padding: 0; margin: 0; min-width: 0; display: grid; gap: 8px; align-content: start; }
        .spec__legend { padding: 0; font-size: .72rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--accent); margin-bottom: 4px; }
        /* карточка-переключатель и есть радиокнопка: нативный input скрыт, поэтому
           граница обязана давать 3:1 по WCAG 1.4.11 — отсюда --line-strong */
        .spec__pill { position: relative; display: grid; gap: 3px; padding: 10px 12px; background: var(--bg); border: 1px solid var(--line-strong); border-left-width: 3px; cursor: pointer; transition: border-color .16s ease; }
        .spec__pill:hover { border-left-color: var(--accent); }
        .spec__pill.is-on { border-left-color: var(--accent); border-color: var(--accent); }
        .spec__pill input { position: absolute; opacity: 0; width: 1px; height: 1px; }
        .spec__pill:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
        .spec__pill-main { font-weight: 700; font-size: .88rem; }
        .spec__pill-sub { color: var(--muted); font-size: .74rem; line-height: 1.35; }
        .spec__sheet { margin: 24px 0 0; display: grid; border-top: 1px solid var(--line); }
        .spec__row { display: grid; grid-template-columns: 210px 1fr; gap: 8px 20px; padding: 12px 0; border-bottom: 1px solid var(--line); }
        .spec__row dt { font-size: .76rem; letter-spacing: .04em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
        .spec__row dd { margin: 0; font-size: .9rem; color: #D9D6CF; }
        .spec__row dd a { color: var(--accent); }
        .spec__flag { color: var(--accent); font-weight: 700; }
        .spec__honest { color: var(--muted); }
        .spec__row--money { border-bottom: 0; padding-top: 16px; }
        .spec__row--money b { display: block; font-family: var(--display); font-size: 1.35rem; color: var(--accent); }
        .spec__money-note { display: block; margin-top: 6px; color: var(--muted); font-size: .8rem; }
        .spec__actions { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; margin-top: 22px; }
        .spec__link { color: var(--accent); font-weight: 700; font-size: .85rem; }
        @media (max-width: 900px) { .spec__controls { grid-template-columns: 1fr; } }
        @media (max-width: 620px) { .spec__row { grid-template-columns: 1fr; gap: 4px; } }
      `}</style>
    </section>
  );
}
