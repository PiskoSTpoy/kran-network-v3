<script setup lang="ts">
// Грузовой конфигуратор — главный (и первый) экран сайта.
//
// Чем он отличается от прежнего калькулятора-визарда (Волны 1–15):
//   • визарда нет вовсе. Ни шагов, ни прогресса, ни переходов: все входы и вся
//     тарифная таблица видны одновременно, с первого кадра, без единого клика.
//     Прежний визард прятал цену за три экрана — ровно то, за что этот сайт ругает
//     конкурентов с ценой «от 7 500» без километража.
//   • вход — груз, а не «класс техники». Заказчик знает, что он везёт; какой
//     нужен класс — это ВЫВОД конфигуратора, а не вопрос к заказчику.
//   • адрес вводится как точка на шоссе (направление → город) либо километрами
//     напрямую. Обе формы правят одно и то же число.
//
// Математика не менялась с Волны 1 и совпадает с формулой на всех страницах:
//   итог = ставка за смену по классу + км от МКАД × 55 ₽ × 2 (туда и обратно).
import { computed, ref } from 'vue'

/** Ряды тарифной таблицы: плечо от МКАД в одну сторону, км.
 *  Источник вынесен в utils/fleet.ts (TARIFF_BANDS_KM) — это тот же массив,
 *  который читают logic-check.ts, render-check.mjs и честная плашка метрик
 *  на главной, чтобы число строк таблицы не могло разъехаться по файлам. */
const BANDS = TARIFF_BANDS_KM

const cargoSlug = ref(CARGO[1]!.slug) // ЖБИ и плиты — самый показательный груз
const km = ref(30)

const cargo = computed(() => cargoBySlug(cargoSlug.value) ?? CARGO[0]!)
const machine = computed(() => FLEET.find((f) => f.cls === cargo.value.startClass) ?? FLEET[0]!)
const rate = computed(() => SHIFT_RATE[machine.value.cls] ?? 0)

const kmClean = computed(() => {
  const n = Number(km.value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.min(300, Math.round(n))
})
const surcharge = computed(() => kmSurcharge(kmClean.value))
const total = computed(() => rate.value + surcharge.value)
const needsPass = computed(() => machine.value.gvwT > MKAD_PASS_GVW_T)

/** Ряд таблицы, ближайший к введённому плечу, — он и подсвечивается. */
const activeBand = computed(() => {
  let best = BANDS[0]!
  for (const b of BANDS) {
    if (Math.abs(b - kmClean.value) < Math.abs(best - kmClean.value)) best = b
  }
  return best
})

function cell(cls: string, band: number): number {
  return (SHIFT_RATE[cls] ?? 0) + kmSurcharge(band)
}
function money(n: number): string {
  return n.toLocaleString('ru-RU')
}

/** Выбор города из списка направлений подставляет плечо в километрах. */
const townKey = ref('')
function onTownPick(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  townKey.value = value
  if (!value) return
  const parsed = Number(value.split('|')[1])
  if (Number.isFinite(parsed)) km.value = parsed
}
/** Ручная правка километров означает, что город больше не выбран. */
function onKmInput() {
  townKey.value = ''
}
</script>

<template>
  <section id="konfigurator" class="cfg" aria-labelledby="cfg-title">
    <h1 id="cfg-title" class="cfg__title">
      Манипулятор по Московской области: подбор машины по грузу и открытый прайс за километр
    </h1>

    <div class="cfg__grid">
      <!-- ── ВХОД ─────────────────────────────────────────────── -->
      <div class="cfg__inputs">
        <div class="cfg__field">
          <label for="cfg-cargo">Что везём</label>
          <select id="cfg-cargo" v-model="cargoSlug">
            <option v-for="c in CARGO" :key="c.slug" :value="c.slug">{{ c.name }} — {{ c.tagline }}</option>
          </select>
        </div>

        <div class="cfg__field">
          <label for="cfg-town">Куда везём</label>
          <select id="cfg-town" :value="townKey" @change="onTownPick">
            <option value="">— выберите точку или введите километры —</option>
            <optgroup v-for="d in DIRECTIONS" :key="d.slug" :label="`${d.name} шоссе (${d.road})`">
              <option v-for="t in d.towns" :key="`${d.slug}-${t.name}`" :value="`${d.slug}|${t.km}`">
                {{ t.name }} — {{ t.km }} км от МКАД
              </option>
            </optgroup>
          </select>
        </div>

        <div class="cfg__field">
          <label for="cfg-km">Плечо от МКАД в одну сторону, км</label>
          <input
            id="cfg-km"
            v-model.number="km"
            type="number"
            inputmode="numeric"
            min="0"
            max="300"
            step="1"
            aria-describedby="cfg-km-hint"
            @input="onKmInput"
          />
          <span id="cfg-km-hint" class="cfg__hint">
            Внутри МКАД — 0. Свыше 300 км за пределы области рейс не считаем.
          </span>
        </div>
      </div>

      <!-- ── ВЫВОД ────────────────────────────────────────────── -->
      <div class="cfg__out" role="status">
        <p class="cfg__out-line">
          <span class="cfg__out-key">Груз</span>
          <span class="cfg__out-val">{{ cargo.name }} · {{ cargo.unitMass }}</span>
        </p>
        <p class="cfg__out-line">
          <span class="cfg__out-key">Отсекает</span>
          <span class="cfg__out-val">{{ cargo.limiter }}</span>
        </p>
        <p class="cfg__out-line">
          <span class="cfg__out-key">Машина</span>
          <span class="cfg__out-val">
            <b>{{ machine.kmu }}</b> на {{ machine.chassis }} · класс {{ machine.cls }} ·
            борт {{ machine.bodyL }} × {{ machine.bodyW }} · вылет {{ machine.reach }}
          </span>
        </p>
        <p class="cfg__out-line">
          <span class="cfg__out-key">Пропуск</span>
          <span class="cfg__out-val">
            <template v-if="needsPass">
              нужен: полная масса {{ machine.gvwT.toLocaleString('ru-RU') }} т выше порога 12 т для въезда на МКАД
              с 06:00 до 22:00. Оформляем сами, бесплатно —
              <NuxtLink to="/blog/propusk-mkad-ttk-gruzovik/">как это устроено</NuxtLink>.
            </template>
            <template v-else>
              не нужен: полная масса {{ machine.gvwT.toLocaleString('ru-RU') }} т ниже порога 12 т.
            </template>
          </span>
        </p>
        <p class="cfg__sum">
          <span class="cfg__sum-formula">
            {{ money(rate) }} ₽ за смену + {{ kmClean }} км × 55 ₽ × 2 = {{ money(surcharge) }} ₽
          </span>
          <b class="cfg__sum-total">от {{ money(total) }} ₽</b>
        </p>
        <div class="cfg__actions">
          <NuxtLink class="btn" :to="`/gruzy/${cargo.slug}/`">Что важно по этому грузу →</NuxtLink>
          <a class="cfg__link" href="/#order">Отправить заявку с этим расчётом</a>
        </div>
      </div>
    </div>

    <!-- ── ОТКРЫТАЯ ТАРИФНАЯ ТАБЛИЦА ────────────────────────── -->
    <div class="cfg__tablewrap">
      <table class="cfg__table">
        <caption>
          Смена 8 часов, ₽. Подсвечена строка ближайшего плеча ({{ activeBand }} км) и колонка подобранного класса
          ({{ machine.cls }}). Ничего не скрыто: это вся цена рейса без пропуска и без «уточним по телефону».
        </caption>
        <thead>
          <tr>
            <th scope="col">Плечо от МКАД</th>
            <th
              v-for="f in FLEET"
              :key="f.id"
              scope="col"
              :class="{ 'is-col': f.cls === machine.cls }"
            >
              {{ f.cls }}<br /><span class="cfg__th-sub">{{ f.kmu }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in BANDS" :key="b" :class="{ 'is-row': b === activeBand }">
            <th scope="row">{{ b }} км</th>
            <td
              v-for="f in FLEET"
              :key="f.id"
              :class="{ 'is-col': f.cls === machine.cls, 'is-hit': f.cls === machine.cls && b === activeBand }"
            >
              {{ money(cell(f.cls, b)) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="cfg__tablenote">
      В таблице нет ни одной цифры, которой нет в формуле: ставка смены по классу плюс километр от МКАД в обе
      стороны. Пропуск МКАД/ТТК в цену не заложен — он бесплатный, и брать за него деньги не за что.
      Что в смену не входит — <a href="#ne-vhodit">отдельным списком ниже</a>.
    </p>
  </section>
</template>

<style scoped>
.cfg {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: var(--shadow);
  padding: clamp(20px, 3vw, 34px);
  margin-block: clamp(20px, 3vw, 34px) 0;
}
.cfg__title {
  font-size: clamp(1.15rem, 2.1vw, 1.5rem);
  font-family: var(--sans);
  font-weight: 700;
  line-height: 1.3;
  max-width: 46ch;
}
.cfg__grid {
  display: grid;
  grid-template-columns: minmax(0, 320px) minmax(0, 1fr);
  gap: clamp(18px, 3vw, 32px);
  margin-top: 22px;
  align-items: start;
}
.cfg__inputs { display: grid; gap: 14px; min-width: 0; }
.cfg__field { display: grid; gap: 6px; min-width: 0; }
.cfg__field label { font-size: .8rem; font-weight: 700; color: var(--muted); }
/* border: --field-line = 3.41:1 к белому (WCAG 1.4.11); min-height 44px — палец (2.5.8) */
.cfg__field select,
.cfg__field input {
  width: 100%;
  min-width: 0;
  background: #fff;
  border: 1px solid var(--field-line);
  border-radius: 12px;
  color: var(--ink);
  padding: 11px 14px;
  min-height: 44px;
  font-family: inherit;
  font-size: .92rem;
}
.cfg__hint { font-size: .76rem; color: var(--muted); }

.cfg__out {
  min-width: 0;
  background: var(--accent-soft);
  border-radius: 16px;
  padding: clamp(16px, 2vw, 22px);
  display: grid;
  gap: 10px;
  align-content: start;
}
.cfg__out-line { display: grid; grid-template-columns: 90px minmax(0, 1fr); gap: 12px; font-size: .88rem; }
.cfg__out-key { font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--accent-ink); padding-top: 2px; }
.cfg__out-val { color: var(--ink); }
/* --accent-ink на --accent-soft = 6.09:1 (WCAG 1.4.3 требует 4.5:1) */
.cfg__out-val a { color: var(--accent-ink); font-weight: 700; }
.cfg__sum { border-top: 1px dashed var(--accent); padding-top: 12px; margin-top: 4px; }
.cfg__sum-formula { display: block; font-size: .78rem; color: var(--accent-ink); }
.cfg__sum-total { display: block; font-family: var(--display); font-size: clamp(1.5rem, 3vw, 2rem); color: var(--accent-ink); margin-top: 4px; }
.cfg__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 4px; }
.cfg__link { color: var(--accent-ink); font-weight: 700; font-size: .86rem; }

.cfg__tablewrap { margin-top: clamp(22px, 3vw, 32px); overflow-x: auto; }
.cfg__table { border-collapse: collapse; width: 100%; min-width: 560px; font-size: .86rem; }
.cfg__table caption { caption-side: top; text-align: left; font-size: .8rem; color: var(--muted); padding-bottom: 12px; max-width: 78ch; }
.cfg__table th,
.cfg__table td { border-bottom: 1px solid var(--line); padding: 9px 12px; text-align: right; }
.cfg__table thead th { text-align: right; font-family: var(--sans); font-size: .78rem; font-weight: 700; vertical-align: bottom; }
.cfg__table th[scope='row'],
.cfg__table thead th:first-child { text-align: left; }
.cfg__th-sub { font-weight: 500; color: var(--muted); font-size: .72rem; }
/* Подсветка — цвет ПЛЮС рамка и жирность: одним цветом состояние передавать нельзя (WCAG 1.4.1) */
.cfg__table tbody tr.is-row > * { background: var(--accent-soft); font-weight: 700; }
.cfg__table .is-col { background: rgba(227, 240, 231, .45); }
.cfg__table tbody tr.is-row .is-col { background: var(--accent-soft); }
.cfg__table .is-hit { outline: 2px solid var(--accent); outline-offset: -2px; color: var(--accent-ink); }
.cfg__tablenote { margin-top: 14px; font-size: .82rem; color: var(--muted); max-width: 78ch; }
.cfg__tablenote a { color: var(--accent-ink); font-weight: 600; }

@media (max-width: 900px) {
  .cfg__grid { grid-template-columns: 1fr; }
  .cfg__out-line { grid-template-columns: 1fr; gap: 2px; }
}
</style>
