<script setup lang="ts">
/* Маршрутная таблица направления: участок → тип дороги → переправа → лимит → время.
   Один компонент на все направления, потому что вопрос к маршруту везде один и тот же,
   а различаются только строки. Пустых обещаний в колонке времени не бывает: там либо
   расчёт от опубликованной протяжённости, либо честное «протяжённость не публиковалась».
   Таблица прокручивается внутри своего контейнера — страница по горизонтали не едет. */
import type { RouteRow } from '~/data/season'
import { PLANNING_SPEED } from '~/data/season'

defineProps<{
  rows: RouteRow[]
  caption: string
}>()
</script>

<template>
  <div class="rt-scroll">
    <table class="rt">
      <caption class="rt__caption">
        {{ caption }}. Время — оценка по нашему темпу планирования {{ PLANNING_SPEED }} км/ч; официального
        скоростного режима для зимних автодорог округа не установлено, на ледовой переправе действует
        отдельное ограничение — не более 10 км/ч.
      </caption>
      <thead>
        <tr>
          <th scope="col">Участок</th>
          <th scope="col">Тип дороги</th>
          <th scope="col">Переправа</th>
          <th scope="col">Лимит массы</th>
          <th scope="col">Ориентировочное время</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="r in rows" :key="r.leg">
          <th scope="row">{{ r.leg }}</th>
          <td>{{ r.kind }}</td>
          <td>{{ r.crossing }}</td>
          <td class="rt__num">{{ r.limit }}</td>
          <td>{{ r.time }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.rt-scroll { overflow-x: auto; }
.rt { border-collapse: collapse; width: 100%; min-width: 760px; background: var(--surface); }
.rt__caption { caption-side: top; text-align: left; font-size: .8rem; color: var(--muted); padding-bottom: 10px;
  /* Подпись таблицы живёт ВНУТРИ горизонтального скроллера, поэтому по умолчанию
     наследует min-width таблицы и на телефоне уезжает за экран: чтобы её дочитать,
     пришлось бы листать вбок. sticky+left:0 прижимает подпись к левому краю
     скроллпорта, а ширина ограничена вьюпортом минус поля .wrap — текст переносится
     по видимой ширине и остаётся на месте при горизонтальной прокрутке таблицы. */
  display: block; position: sticky; left: 0;
  width: min(100%, calc(100vw - 2 * var(--pad)));
  box-sizing: border-box; }
.rt th, .rt td { border: 1px solid var(--line); padding: 11px 14px; text-align: left; font-size: .87rem; vertical-align: top; }
.rt thead th { background: #E4EEF3; font-family: var(--sans); font-weight: 700; font-size: .8rem; }
.rt tbody th { font-weight: 700; font-family: var(--sans); }
.rt__num { font-family: var(--display); font-weight: 700; white-space: nowrap; }
</style>
