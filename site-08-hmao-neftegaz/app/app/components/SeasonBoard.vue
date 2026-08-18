<script setup lang="ts">
/* =============================================================================
   SeasonBoard — приборная панель сезона.

   Заменила пошаговый визард калькулятора. Разница не в оформлении, а в том,
   какой вопрос инструмент задаёт первым. Визард спрашивал «какой кран нужен»
   и в конце показывал цену. Панель спрашивает ДАТУ и НАПРАВЛЕНИЕ — то есть
   ровно те две величины, от которых зависит, состоится ли работа вообще.
   Стоимость смены осталась (формула не менялась: ставка × 4 часа), но она
   теперь вторичный вывод, а не результат.

   ПОЧЕМУ ДАТА НЕ СТАВИТСЯ НА СЕРВЕРЕ. Страницы префрендерятся заранее, и дата
   сборки не равна дате просмотра. Если подставить «сегодня» в SSR, у читателя
   в январе будет висеть августовский статус до гидратации. Поэтому на сервере
   поле пустое (таблица при этом полностью читаема — статусы просто «нет данных»),
   а сегодняшняя дата подставляется в onMounted. Без JS панель остаётся
   работающей таблицей календаря, ничего не прячется.
   ============================================================================= */
import { computed, onMounted, ref } from 'vue'
import {
  CLOSE_LAST,
  CLOSE_WAVE,
  DIRECTIONS,
  ICE_SPEED,
  REF_SEASON,
  RIGS,
  SHIFT_HOURS,
  STAGES,
  fits,
  formatRu,
  nextStageFor,
  parseISODate,
  ru,
  seasonView,
  shiftCost,
} from '~/data/season'

const dateValue = ref('')
const dirSlug = ref('')

onMounted(() => {
  const now = new Date()
  const iso = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
    .toISOString()
    .slice(0, 10)
  dateValue.value = iso
})

const picked = computed(() => parseISODate(dateValue.value))
const view = computed(() => (picked.value ? seasonView(picked.value) : null))
const direction = computed(() => DIRECTIONS.find((d) => d.slug === dirSlug.value) ?? null)

/** Лимит, с которым реально сверяется масса машины. */
const effectiveLimit = computed(() => {
  const okrug = view.value?.limit ?? 0
  if (!okrug) return 0
  const cap = direction.value?.cap
  return cap ? Math.min(okrug, cap) : okrug
})

/** Направление занижает окружную ступень — это главный сюрприз для заказчика. */
const capBites = computed(
  () => !!direction.value && !!view.value && view.value.limit > 0 && direction.value.cap < view.value.limit,
)

function statusOf(key: 's20' | 's30' | 's60') {
  return view.value ? view.value.status[key] : 'нет данных'
}

function chipClass(status: string) {
  return {
    'chip--open': status === 'открыт',
    'chip--wait': status === 'ожидается',
    'chip--shut': status === 'закрыт',
    'chip--none': status === 'нет данных',
  }
}

/** Какие машины укладываются в лимит ступени — без учёта потолка направления. */
function passingAt(limit: number) {
  const list = RIGS.filter((r) => r.mass <= limit)
  return list.length ? list.map((r) => r.name.replace('Кран-вездеход ', '')).join(', ') : 'ни одна из наших машин'
}

const rigRows = computed(() =>
  RIGS.map((rig) => {
    const ok = fits(rig, effectiveLimit.value)
    return {
      rig,
      ok,
      cost: shiftCost(rig),
      // Ближайшая ступень считается ОТ ВЫБРАННОЙ ДАТЫ, а не от начала её сезона:
      // иначе в апреле панель предлагала бы «ближайшую» дату прошедшего января.
      next: ok || !picked.value ? null : nextStageFor(rig, picked.value),
    }
  }),
)
</script>

<template>
  <section id="tablo" class="board" aria-labelledby="board-h">
    <div class="board__head">
      <h1 id="board-h" class="board__title">
        Зимники Югры: с какой даты и какая масса проходит
      </h1>
      <p class="board__lead">
        Подставьте плановую дату выезда и направление — панель покажет, какой лимит массы действует
        на эту дату и какая техника в него укладывается. Календарь-ориентир — сезон {{ REF_SEASON }};
        точные даты каждый сезон объявляют заново.
      </p>
    </div>

    <div class="board__controls">
      <div class="board__field">
        <label for="board-date">Плановая дата выезда</label>
        <input
          id="board-date"
          v-model="dateValue"
          type="date"
          min="2025-07-01"
          max="2030-06-30"
          aria-describedby="board-date-hint"
        />
        <span id="board-date-hint" class="board__hint">
          По умолчанию — сегодняшняя дата вашего устройства.
        </span>
      </div>
      <div class="board__field">
        <label for="board-dir">Направление</label>
        <select id="board-dir" v-model="dirSlug" aria-describedby="board-dir-hint">
          <option value="">По округу в целом</option>
          <option v-for="d in DIRECTIONS" :key="d.slug" :value="d.slug">{{ d.name }} — до {{ d.cap }} т</option>
        </select>
        <span id="board-dir-hint" class="board__hint">
          Потолок района — срез Управления автодорог Югры на 2 января 2026 года.
        </span>
      </div>
    </div>

    <!-- Живая область: статус меняется без перезагрузки, и скринридер обязан
         сообщить об этом сам. Контейнер существует в DOM всегда. -->
    <div class="board__status" :class="`board__status--${view ? view.phase : 'none'}`" role="status" aria-live="polite">
      <template v-if="view && picked">
        <p class="board__status-h">{{ view.headline }}</p>
        <p class="board__status-p">
          На {{ formatRu(picked) }}<template v-if="direction">, направление «{{ direction.name }}»</template>:
          {{ view.detail }}
        </p>
        <p v-if="capBites" class="board__status-p board__status-p--warn">
          По окружному календарю на эту дату открыто до {{ view.limit }} т, но по последнему опубликованному
          срезу в этом районе стояло ограничение <b>до {{ direction!.cap }} т</b>. Считаем по меньшей цифре:
          в расчёте ниже действует {{ effectiveLimit }} т.
        </p>
      </template>
      <p v-else class="board__status-p">
        Дата не выбрана — статусы в таблице появятся, как только вы укажете день выезда.
        Сам календарь ступеней ниже читается и без этого.
      </p>
    </div>

    <div class="board__scroll">
      <table class="sched">
        <caption class="sched__caption">
          Календарь ступеней сезона {{ REF_SEASON }}: дата → допустимая масса → какая техника проходит
        </caption>
        <thead>
          <tr>
            <th scope="col">С какой даты</th>
            <th scope="col">Допустимая масса</th>
            <th scope="col">Какие краны проходят</th>
            <th scope="col">Статус на выбранную дату</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="s in STAGES" :key="s.key">
            <th scope="row">
              <NuxtLink :to="s.href">{{ s.dateLabel }}</NuxtLink>
            </th>
            <td class="sched__num">до {{ s.limit }} т</td>
            <td>{{ passingAt(s.limit) }}</td>
            <td><span class="chip" :class="chipClass(statusOf(s.key))">{{ statusOf(s.key) }}</span></td>
          </tr>
          <tr class="sched__row--close">
            <th scope="row">
              <NuxtLink to="/zimniki/zakrytie-i-vyvoz-tehniki/">{{ CLOSE_WAVE.label }} — {{ CLOSE_LAST.label }}</NuxtLink>
            </th>
            <td class="sched__num">снимается</td>
            <td>окно на вывоз техники закрывается волной по районам</td>
            <td><span class="chip chip--none">по участку</span></td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2 class="board__sub">Что проходит на выбранную дату</h2>
    <ul class="rigs">
      <li v-for="row in rigRows" :key="row.rig.id" class="rig" :class="{ 'rig--no': !row.ok }">
        <p class="rig__name">
          {{ row.rig.name }}
          <span class="rig__verdict">{{ row.ok ? 'проходит' : 'не проходит' }}</span>
        </p>
        <p class="rig__mass">
          Масса машины <b>{{ ru(row.rig.mass) }} т</b> ({{ row.rig.massBasis }}).
          <template v-if="effectiveLimit">Действующий лимит — {{ effectiveLimit }} т.</template>
          <template v-else>На выбранную дату проезда по сезонным участкам нет вообще.</template>
          {{ row.rig.model }}, {{ row.rig.chassis }}, стрела {{ ru(row.rig.boom) }} м.
        </p>
        <p v-if="!row.ok && row.next" class="rig__next">
          Ближайшая ступень окружного календаря, в которую машина укладывается, —
          «{{ row.next.stage.dateLabel }}» (до {{ row.next.stage.limit }} т), это
          {{ formatRu(row.next.date) }}. Если лимит вашего участка ниже окружного, дата сдвигается ещё.
        </p>
        <p class="rig__cost">
          Смена: {{ row.rig.rate.toLocaleString('ru-RU') }} ₽/час × {{ SHIFT_HOURS }} часа =
          <b>от {{ row.cost.toLocaleString('ru-RU') }} ₽</b>
          <span class="rig__cost-note">минимальная смена в регионе — 3 часа работы плюс 1 час подачи</span>
        </p>
      </li>
    </ul>

    <p class="board__foot">
      Массы взяты из паспортов серийных моделей этого класса, а не из карточки конкретной машины:
      у вашей заявки масса сверяется по паспорту той единицы, которая реально поедет, вместе с гуськом,
      противовесом и топливом. На самой ледовой переправе действует отдельное ограничение — не более
      {{ ICE_SPEED }} км/ч, без остановок, обгонов и разворотов.
    </p>
    <p class="board__cta">
      <a class="btn" href="#order">Проверить мою дату и маршрут →</a>
    </p>
  </section>
</template>

<style scoped>
.board { padding-block: clamp(26px, 4vw, 44px) 0; }
.board__head { max-width: 62ch; }
.board__title { font-size: clamp(1.7rem, 4vw, 2.7rem); }
.board__lead { margin-top: 16px; color: var(--muted); }

.board__controls {
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
  max-width: 760px;
}
.board__field { display: grid; gap: 6px; }
.board__field label { font-size: .82rem; font-weight: 700; }
/* Границу поля ввода WCAG 1.4.11 требует не ниже 3:1 — var(--line) даёт 1,37:1,
   var(--muted) на белом 5,05:1. Тот же выбор, что и в форме заявки. */
.board__field input,
.board__field select {
  background: #fff;
  border: 1px solid var(--muted);
  border-radius: 4px;
  color: var(--ink);
  padding: 13px 14px;
  font-family: inherit;
  font-size: 1rem;
  width: 100%;
  min-height: 48px;
}
.board__field input:focus, .board__field select:focus { border-color: var(--accent-2); }
.board__hint { font-size: .76rem; color: var(--muted); }

.board__status {
  margin-top: 22px;
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent-2);
  border-radius: 4px;
  background: var(--surface);
  padding: 18px 20px;
  max-width: 900px;
}
.board__status--open { border-left-color: var(--accent-2); background: #F4F9FC; }
.board__status--build, .board__status--closing { border-left-color: var(--accent); background: #FBF0DC; }
.board__status--over, .board__status--off { border-left-color: var(--ink); background: #F1F4F6; }
.board__status-h { font-family: var(--display); font-weight: 700; font-size: 1.25rem; }
.board__status-p { margin-top: 8px; font-size: .92rem; color: var(--muted); }
.board__status-p--warn { color: var(--ink); font-weight: 600; }

/* Широкая таблица не имеет права растягивать страницу по горизонтали:
   прокручивается она сама, внутри своего контейнера. */
.board__scroll { margin-top: 26px; overflow-x: auto; }
.sched { border-collapse: collapse; width: 100%; min-width: 620px; background: var(--surface); }
.sched__caption { caption-side: top; text-align: left; font-size: .8rem; color: var(--muted); padding-bottom: 10px;
  /* Подпись таблицы живёт ВНУТРИ горизонтального скроллера, поэтому по умолчанию
     наследует min-width таблицы и на телефоне уезжает за экран: чтобы её дочитать,
     пришлось бы листать вбок. sticky+left:0 прижимает подпись к левому краю
     скроллпорта, а ширина ограничена вьюпортом минус поля .wrap — текст переносится
     по видимой ширине и остаётся на месте при горизонтальной прокрутке таблицы. */
  display: block; position: sticky; left: 0;
  width: min(100%, calc(100vw - 2 * var(--pad)));
  box-sizing: border-box; }
.sched th, .sched td { border: 1px solid var(--line); padding: 12px 14px; text-align: left; font-size: .9rem; vertical-align: top; }
.sched thead th { background: #E4EEF3; font-family: var(--sans); font-weight: 700; font-size: .82rem; }
.sched tbody th { font-family: var(--display); font-size: 1.02rem; font-weight: 700; white-space: nowrap; }
.sched tbody th a { color: var(--accent-2); text-decoration: underline; text-underline-offset: 3px; }
.sched tbody th a:hover { color: var(--ink); }
.sched__num { font-family: var(--display); font-size: 1.02rem; font-weight: 700; white-space: nowrap; }
.sched__row--close td, .sched__row--close th { background: #F7FAFC; }

/* Статус читается словом, а не только цветом (WCAG 1.4.1). Пары подобраны по контрасту:
   белый на --accent-2 = 5,50:1; --ink на --accent = 6,97:1; белый на --ink = 14,86:1. */
.chip {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 99px;
  font-size: .78rem;
  font-weight: 700;
  white-space: nowrap;
}
.chip--open { background: var(--accent-2); color: #fff; }
.chip--wait { background: var(--accent); color: var(--ink); }
.chip--shut { background: var(--ink); color: #fff; }
.chip--none { background: #fff; color: var(--muted); border: 1px solid var(--muted); }

.board__sub { margin-top: 34px; font-size: clamp(1.2rem, 2.4vw, 1.5rem); }
.rigs { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 14px; }
.rig {
  background: var(--surface);
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent-2);
  border-radius: 4px;
  padding: 18px 20px;
}
.rig--no { border-left-color: var(--accent); }
.rig__name { font-family: var(--display); font-size: 1.15rem; font-weight: 700; display: flex; flex-wrap: wrap; gap: 10px; align-items: baseline; }
.rig__verdict { font-family: var(--sans); font-size: .8rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; color: var(--accent-2); }
.rig--no .rig__verdict { color: #8A4B00; }
.rig__mass, .rig__next, .rig__cost { margin-top: 8px; font-size: .9rem; color: var(--muted); }
.rig__next { color: var(--ink); }
.rig__cost-note { display: block; font-size: .76rem; margin-top: 4px; }

.board__foot { margin-top: 22px; font-size: .84rem; color: var(--muted); max-width: 78ch; }
.board__cta { margin-top: 22px; }

@media (max-width: 620px) {
  .rig__name { flex-direction: column; gap: 2px; }
}
</style>
