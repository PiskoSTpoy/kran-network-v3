<script setup lang="ts">
/* =============================================================================
   SeasonProgressBar — прогресс-полоса сезона с двумя датами.

   Раздел «Две даты» держится на одном факте: заезд считают все, а вывоз —
   почти никто, и закрытие идёт не одним днём, а волной длиной почти месяц
   (CLOSE_WAVE → CLOSE_LAST, те же значения, что и в тексте абзаца рядом).
   Полоса — не декоративный градиент: позиции всех меток посчитаны в днях
   от даты первой ступени, как и в StupeniLadder, и используют те же
   экспортированные функции data/season.ts, а не отдельно вбитые числа.

   Decorative: даты и смысл уже даны текстом рядом (тот же принцип, что
   и в StupeniLadder) — полоса aria-hidden.
   ============================================================================= */
import { CLOSE_LAST, CLOSE_WAVE, REF_SEASON, STAGES, stageDate } from '~/data/season'

const startYear = Number(REF_SEASON.split('-')[0])
const openDate = stageDate(STAGES[0]!, startYear)
const s30Date = stageDate(STAGES[1]!, startYear)
const s60Date = stageDate(STAGES[2]!, startYear)
const waveDate = new Date(Date.UTC(startYear + 1, CLOSE_WAVE.month, CLOSE_WAVE.day))
const lastDate = new Date(Date.UTC(startYear + 1, CLOSE_LAST.month, CLOSE_LAST.day))

const openMs = openDate.getTime()
const spanMs = lastDate.getTime() - openMs

function pct(d: Date): number {
  return ((d.getTime() - openMs) / spanMs) * 100
}

const s30Pct = pct(s30Date)
const s60Pct = pct(s60Date)
const wavePct = pct(waveDate)
</script>

<template>
  <div class="szbar" aria-hidden="true">
    <div class="szbar__track">
      <div class="szbar__zone" :style="{ left: `${wavePct}%`, width: `${100 - wavePct}%` }" />
      <span class="szbar__tick" :style="{ left: `${s30Pct}%` }" title="Ступень 30 т" />
      <span class="szbar__tick" :style="{ left: `${s60Pct}%` }" title="Ступень 60 т" />
      <div class="szbar__pin szbar__pin--start">
        <span class="szbar__dot" />
        <span class="szbar__pin-label">
          <b>Заезд</b>
          {{ STAGES[0]!.dateLabel }}
        </span>
      </div>
      <div class="szbar__pin szbar__pin--end">
        <span class="szbar__dot szbar__dot--warn" />
        <span class="szbar__pin-label szbar__pin-label--end">
          <b>Крайний вывоз</b>
          {{ CLOSE_LAST.label }}
        </span>
      </div>
    </div>
    <p class="szbar__zone-caption">
      Волна закрытия — участки снимают по одному с {{ CLOSE_WAVE.label }}, последний закрыли {{ CLOSE_LAST.label }}
    </p>
  </div>
</template>

<style scoped>
.szbar { margin-bottom: 26px; max-width: 74ch; }
.szbar__track {
  position: relative;
  height: 8px;
  border-radius: 99px;
  margin: 34px 4px 22px;
  background: linear-gradient(90deg, #3C6E8F 0%, #7E92A2 45%, #E8961E 78%, #C97A16 100%);
}
.szbar__zone {
  position: absolute;
  top: -3px;
  height: 14px;
  border-radius: 99px;
  background: repeating-linear-gradient(135deg, rgba(16,32,43,.18) 0 6px, rgba(16,32,43,.32) 6px 12px);
  border: 1px solid rgba(16,32,43,.35);
}
.szbar__tick {
  position: absolute;
  top: -3px;
  width: 2px;
  height: 14px;
  background: rgba(255,255,255,.85);
  border-left: 1px solid var(--muted);
  transform: translateX(-1px);
}
.szbar__pin { position: absolute; top: -20px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.szbar__pin--start { left: 0; align-items: flex-start; }
.szbar__pin--end { left: 100%; align-items: flex-end; transform: translateX(-100%); }
.szbar__dot {
  width: 14px; height: 14px; border-radius: 50%;
  background: var(--accent-2); border: 2px solid #fff; box-shadow: 0 0 0 1.5px var(--accent-2);
  order: 2; margin-top: 40px;
}
.szbar__dot--warn { background: var(--ink); box-shadow: 0 0 0 1.5px var(--ink); }
.szbar__pin-label {
  font-size: .8rem; line-height: 1.35; color: var(--muted); white-space: nowrap;
}
.szbar__pin-label--end { text-align: right; }
.szbar__pin-label b { display: block; font-family: var(--display); font-size: .96rem; color: var(--ink); }

.szbar__zone-caption { margin-top: 4px; font-size: .82rem; color: var(--muted); }

@media (max-width: 560px) {
  .szbar__pin-label { white-space: normal; max-width: 34vw; }
}
</style>
