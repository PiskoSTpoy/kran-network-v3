<script setup lang="ts">
/* =============================================================================
   StupeniLadder — SVG-лестница ступеней допуска по массе.

   Не иконка «для оживления блока», а геометрия, посчитанная из тех же данных,
   что и карточки под ней: высота ступени пропорциональна лимиту массы
   (20/30/60 т), а расстояние между ступенями по горизонтали — реальному числу
   дней между датами (16 и 21 день, ровно те же цифры, что упомянуты в тексте
   раздела словами). Меняются STAGES в data/season.ts — картинка пересчитается
   сама, потому что ничего из этого не зашито пикселями.

   Один горизонтальный градиент «лёд → пламя» проходит СКВОЗЬ всю лестницу
   одной заливкой в системе координат самого чертежа (gradientUnits="userSpaceOnUse"),
   поэтому каждая ступень получает свой кусок общего перехода по своей реальной
   позиции на оси дат, а не берёт цвет из палитры по порядковому номеру.

   Доступность: под этим SVG на странице уже стоят карточки с той же датой,
   лимитом и сутью ступени в обычном тексте (см. #stupeni в pages/index.vue) —
   скринридеру здесь нечего добавить, поэтому вся картинка decorative.
   ============================================================================= */
import { REF_SEASON, STAGES, stageDate } from '~/data/season'

const VB_W = 600
const AXIS_Y = 190
const LEFT = 46
const RIGHT = 554
const PX_PER_TON = 2.6

const startYear = Number(REF_SEASON.split('-')[0])
const stageMs = STAGES.map((s) => stageDate(s, startYear).getTime())
const t0 = stageMs[0]!
const dayOffsets = stageMs.map((t) => Math.round((t - t0) / 86400000))
const maxDay = dayOffsets[dayOffsets.length - 1] || 1

const bars = STAGES.map((s, i) => {
  const x = LEFT + (dayOffsets[i]! / maxDay) * (RIGHT - LEFT)
  const h = s.limit * PX_PER_TON
  return { stage: s, x, top: AXIS_Y - h, h }
})
</script>

<template>
  <div class="ladder-wrap">
    <svg
      class="ladder"
      :viewBox="`0 0 ${VB_W} 224`"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ladder-ice-flame" :x1="LEFT" y1="0" :x2="RIGHT" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#3C6E8F" />
          <stop offset=".55" stop-color="#7E92A2" />
          <stop offset="1" stop-color="#E8961E" />
        </linearGradient>
        <linearGradient id="ladder-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#3C6E8F" stop-opacity=".22" />
          <stop offset="1" stop-color="#3C6E8F" stop-opacity="0" />
        </linearGradient>
      </defs>

      <!-- лёд под осью: холодная подложка, тает к оси -->
      <rect x="0" :y="AXIS_Y" :width="VB_W" height="28" fill="url(#ladder-floor)" />
      <line :x1="20" :y1="AXIS_Y" :x2="VB_W - 20" :y2="AXIS_Y" stroke="#B9C7CE" stroke-width="1.5" />

      <!-- снежинка слева / солнце справа — читаемая метафора «лёд → пламя», не факт -->
      <g stroke="#3C6E8F" stroke-width="1.6" stroke-linecap="round" opacity=".75">
        <path d="M22 20v16M14 28h16M16.7 22.7l10.6 10.6M27.3 22.7L16.7 33.3" />
      </g>
      <g opacity=".85">
        <circle :cx="VB_W - 24" cy="26" r="8.5" fill="none" stroke="#E8961E" stroke-width="1.6" />
        <g stroke="#E8961E" stroke-width="1.6" stroke-linecap="round">
          <path :d="`M${VB_W - 24} 11v-5M${VB_W - 24} 41v5M${VB_W - 9} 26h5M${VB_W - 39} 26h-5`" />
          <path :d="`M${VB_W - 13.4} 15.4l3.5-3.5M${VB_W - 38.1} 40.1l3.5-3.5M${VB_W - 13.4} 36.6l3.5 3.5M${VB_W - 38.1} 11.9l3.5 3.5`" />
        </g>
      </g>

      <!-- ступени: высота = лимит массы, положение по X = день от первой ступени -->
      <g v-for="b in bars" :key="b.stage.key">
        <line :x1="b.x" :y1="AXIS_Y" :x2="b.x" :y2="AXIS_Y + 7" stroke="#8A99A3" stroke-width="1.5" />
        <rect
          :x="b.x - 34"
          :y="b.top"
          width="68"
          :height="b.h"
          rx="3"
          fill="url(#ladder-ice-flame)"
        />
        <text :x="b.x" :y="b.top - 14" text-anchor="middle" class="ladder__num">до {{ b.stage.limit }} т</text>
        <text :x="b.x" :y="AXIS_Y + 26" text-anchor="middle" class="ladder__date">с {{ b.stage.dateLabel }}</text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.ladder-wrap { margin-bottom: 22px; }
.ladder { width: 100%; height: auto; display: block; overflow: visible; }
.ladder__num { font-family: var(--display); font-weight: 700; font-size: 21px; fill: var(--ink); }
.ladder__date {
  font-family: var(--sans); font-weight: 700; font-size: 11px; letter-spacing: .03em;
  text-transform: uppercase; fill: var(--muted);
}
</style>
