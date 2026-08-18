<script setup lang="ts">
/* =============================================================================
   RegionStats — честная плашка метрик округа.

   Это НЕ бизнес-показатели компании (заявок, лет на рынке, машин в парке) —
   это метрики самого явления зимников: сколько дорог, переправ и километров
   сезонной сети существует в округе на опубликованный срез. Источник —
   OKRUG в data/season.ts (ura.news, 2 января 2026 года), тот же, что уже
   используется в таблице направлений: цифры не дублируются вручную.
   ============================================================================= */
import { OKRUG, ru } from '~/data/season'

const stats = [
  {
    key: 'roads',
    value: String(OKRUG.roads),
    label: 'зимних автодорог',
    icon: 'road',
  },
  {
    key: 'crossings',
    value: String(OKRUG.crossings),
    label: 'ледовых переправ',
    icon: 'crossing',
  },
  {
    key: 'km',
    value: `≈${ru(OKRUG.km / 1000)}`,
    label: 'тыс. км сезонной сети',
    icon: 'route',
  },
] as const
</script>

<template>
  <div class="rstats card" role="group" aria-label="Сеть зимников округа: срез Управления автодорог Югры на 2 января 2026 года">
    <div v-for="s in stats" :key="s.key" class="rstats__item">
      <span class="card-icon" aria-hidden="true">
        <svg v-if="s.icon === 'road'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 3L4 21M15 3l5 18" />
          <path d="M12 5.5v3M12 11v3M12 16.5v3" />
        </svg>
        <svg v-else-if="s.icon === 'crossing'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 16.5c2.5-3 5 3 9 0s6.5-3 9 0" />
          <path d="M5 10h14M7.5 10V6.5M16.5 10V6.5" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 19c4.5-9 9 7 13-3 1.3-3.2 2-4.5 3-6.5" stroke-dasharray="1.6 3.4" />
          <circle cx="4" cy="19" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="20" cy="9.5" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span class="rstats__num">{{ s.value }}</span>
      <span class="rstats__label">{{ s.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.rstats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 22px 8px;
  margin-bottom: 24px;
}
.rstats__item {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 8px 12px;
  text-align: center;
  border-left: 1px solid var(--line);
}
.rstats__item:first-child { border-left: none; }
.rstats__num { font-family: var(--display); font-weight: 700; font-size: clamp(1.5rem, 3.4vw, 2rem); color: var(--accent-2); }
.rstats__label { font-size: .8rem; color: var(--muted); max-width: 16ch; }

@media (max-width: 620px) {
  .rstats { grid-template-columns: 1fr; gap: 14px; }
  .rstats__item { border-left: none; border-top: 1px solid var(--line); padding-top: 14px; }
  .rstats__item:first-child { border-top: none; padding-top: 8px; }
}
</style>
