<script setup lang="ts">
// Сравнительная таблица парка вместо четырёх карточек-страниц.
//
// Почему таблица: у манипулятора решение принимается сравнением, а не чтением
// четырёх отдельных описаний подряд. Главный вывод виден только рядом:
// самая мощная КМУ в таблице (22,4 т·м) имеет ПОЧТИ САМЫЙ КОРОТКИЙ вылет — 8 м,
// а вдвое более слабая по моменту (15 т·м) достаёт на 18,7 м. Сортировка по вылету
// показывает это одним кликом; четыре карточки не показывали никогда.
import { computed, ref } from 'vue'

type SortKey = 'reachM' | 'momentTm' | 'bodyLm' | 'gvwT' | 'priceFrom'

const props = withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

const sortKey = ref<SortKey>('reachM')
const desc = ref(true)

const COLS: Array<{ key: SortKey; label: string; hint: string }> = [
  { key: 'reachM', label: 'Вылет стрелы', hint: 'как далеко от машины кладём груз' },
  { key: 'momentTm', label: 'Грузовой момент', hint: 'масса × вылет, т·м' },
  { key: 'bodyLm', label: 'Длина борта', hint: 'что влезет в кузов целиком' },
  { key: 'gvwT', label: 'Полная масса', hint: 'выше 12 т — нужен пропуск на МКАД' },
  { key: 'priceFrom', label: 'Цена', hint: 'наша ставка, от, за смену' },
]

const rows = computed(() => {
  const copy = [...FLEET]
  copy.sort((a, b) => (desc.value ? b[sortKey.value] - a[sortKey.value] : a[sortKey.value] - b[sortKey.value]))
  return copy
})

function toggle(key: SortKey) {
  if (sortKey.value === key) desc.value = !desc.value
  else {
    sortKey.value = key
    desc.value = true
  }
}
function ariaSort(key: SortKey) {
  if (sortKey.value !== key) return 'none'
  return desc.value ? 'descending' : 'ascending'
}
</script>

<template>
  <div class="fleet">
    <div class="fleet__wrap">
      <table class="fleet__table">
        <caption>
          Характеристики — из паспортных таблиц по каждой машине, цена — наша собственная
          ставка (не из паспорта).
          <template v-if="!props.compact">Ссылка на источник — в последней колонке.</template>
          <template v-else>Полная версия с грузоподъёмностью на вылете и ссылками на паспорта — на странице парка.</template>
          Кнопки в шапке сортируют таблицу; по умолчанию — по вылету, от большего.
        </caption>
        <thead>
          <tr>
            <th scope="col">Машина</th>
            <th
              v-for="c in COLS"
              :key="c.key"
              scope="col"
              :aria-sort="ariaSort(c.key)"
            >
              <button type="button" class="fleet__sort" @click="toggle(c.key)">
                <span>{{ c.label }}</span>
                <span class="fleet__arrow" aria-hidden="true">{{ sortKey === c.key ? (desc ? '↓' : '↑') : '↕' }}</span>
              </button>
              <span class="fleet__hint">{{ c.hint }}</span>
            </th>
            <th v-if="!props.compact" scope="col">Грузоподъёмность на вылете</th>
            <th v-if="!props.compact" scope="col">Источник</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in rows" :key="f.id">
            <th scope="row">
              <b>{{ f.kmu }}</b>
              <span class="fleet__sub">{{ f.chassis }} · класс {{ f.cls }}</span>
            </th>
            <td>{{ f.reach }}</td>
            <td>{{ f.momentTm.toLocaleString('ru-RU') }} т·м</td>
            <td>
              {{ f.bodyL }} × {{ f.bodyW }}
              <span class="fleet__sub">на борт: {{ f.bodyLoad }}</span>
            </td>
            <td>
              {{ f.gvwT.toLocaleString('ru-RU') }} т
              <span class="fleet__sub">{{ f.gvwT > MKAD_PASS_GVW_T ? 'пропуск на МКАД нужен' : 'пропуск не нужен' }}</span>
            </td>
            <td>
              от {{ f.priceFrom.toLocaleString('ru-RU') }} ₽/смена
              <span class="fleet__sub">≈ {{ Math.round(f.priceFrom / 8).toLocaleString('ru-RU') }} ₽/ч, смена 8 ч</span>
            </td>
            <td v-if="!props.compact">
              {{ f.capMin }}
              <span class="fleet__sub">{{ f.capMax }}</span>
            </td>
            <td v-if="!props.compact" class="fleet__src">
              <a :href="f.src.href" target="_blank" rel="noopener">{{ f.src.label }}</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul v-if="!props.compact" class="fleet__notes">
      <li v-for="f in FLEET.filter((x) => x.note)" :key="`n-${f.id}`">
        <b>{{ f.kmu }}.</b> {{ f.note }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.fleet__wrap { overflow-x: auto; }
.fleet__table { border-collapse: collapse; width: 100%; min-width: 720px; font-size: .86rem; }
.fleet__table caption { caption-side: top; text-align: left; font-size: .8rem; color: var(--muted); padding-bottom: 12px; max-width: 78ch; }
.fleet__table th,
.fleet__table td { border-bottom: 1px solid var(--line); padding: 12px; text-align: left; vertical-align: top; }
.fleet__table thead th { background: var(--accent-soft); font-family: var(--sans); font-size: .78rem; font-weight: 700; vertical-align: bottom; }
.fleet__table thead th:first-child { border-top-left-radius: 12px; }
.fleet__table thead th:last-child { border-top-right-radius: 12px; }
.fleet__table th[scope='row'] { font-family: var(--sans); font-weight: 400; }
.fleet__table th[scope='row'] b { font-weight: 700; }
/* Волна 19: подсветка строки при наведении — та же bento-манера, что у .card:hover,
   перенесённая в табличный формат (park теперь таблица, а не карточки — см. Волна 16). */
.fleet__table tbody tr { transition: background-color .15s ease; }
.fleet__table tbody tr:hover { background: var(--accent-soft); }
.fleet__table tbody tr:hover th[scope='row'] b { color: var(--accent-ink); }
.fleet__sub { display: block; margin-top: 3px; color: var(--muted); font-size: .76rem; font-weight: 400; }
.fleet__sort {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 0;
  background: none;
  border: none;
  font: inherit;
  font-weight: 700;
  color: var(--accent-ink);
  cursor: pointer;
  text-align: left;
}
.fleet__sort:hover { text-decoration: underline; }
.fleet__arrow { font-size: .9em; }
.fleet__hint { display: block; margin-top: 3px; font-weight: 400; color: var(--muted); font-size: .72rem; max-width: 22ch; }
.fleet__src a { color: var(--accent-ink); font-size: .76rem; }
.fleet__notes { margin: 18px 0 0; padding-left: 20px; font-size: .84rem; color: var(--muted); max-width: 80ch; }
.fleet__notes li + li { margin-top: 8px; }
</style>
